import { useEffect, useRef, useState } from "react";
import { Languages, Mic, Square, Volume2, AlertCircle } from "lucide-react";
import { CustomSelect } from "./CustomSelect";
import {
  DICTIONARY,
  TRANSLATE_LANGUAGES,
  VOICE_LABELS_BN,
  type Language,
} from "../data/portfolioData";
import {
  base64ToFloat32,
  downsampleFloat32,
  float32ToInt16Base64,
} from "../utils/audioPcm";

interface LiveTranslatorSectionProps {
  lang: Language;
}

interface VoiceOption {
  id: string;
  display_name: string;
  gender?: string;
}

type SessionStatus = "idle" | "connecting" | "active" | "error";

export function LiveTranslatorSection({ lang }: LiveTranslatorSectionProps) {
  const t = DICTIONARY[lang].translator;
  const headingFont = lang === "bn" ? "font-bn font-bold" : "font-sub font-bold tracking-tight";

  const [targetLang, setTargetLang] = useState("bn");
  const [voiceName, setVoiceName] = useState("mirror");
  const [echoTarget, setEchoTarget] = useState(false);
  const [voices, setVoices] = useState<VoiceOption[]>([
    { id: "mirror", display_name: "Mirror Speaker (Natural)" },
    { id: "Zephyr", display_name: "Zephyr" },
    { id: "Kore", display_name: "Kore" },
    { id: "Puck", display_name: "Puck" },
    { id: "Charon", display_name: "Charon" },
    { id: "Fenrir", display_name: "Fenrir" },
  ]);

  const [status, setStatus] = useState<SessionStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inputTranscript, setInputTranscript] = useState("");
  const [outputTranscript, setOutputTranscript] = useState("");
  const [micLevel, setMicLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const statusRef = useRef<SessionStatus>("idle");

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/translate/voices")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.voices?.length) {
          setVoices(data.voices);
        }
      })
      .catch(() => {
        // Keep default fallback list if offline
      });
    return () => {
      mounted = false;
    };
  }, []);

  const stopPlaybackQueue = () => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  };

  const play24kHzPcmChunk = (base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const samples = base64ToFloat32(base64Pcm);
    if (samples.length === 0) return;

    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    if (nextStartTimeRef.current < now) {
      nextStartTimeRef.current = now + 0.02;
    }

    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  };

  const stopSession = () => {
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    stopPlaybackQueue();
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "stop" }));
      }
      wsRef.current.close();
      wsRef.current = null;
    }
    setMicLevel(0);
    if (statusRef.current !== "error") {
      setStatus("idle");
    }
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = async () => {
    setErrorMsg(null);
    setInputTranscript("");
    setOutputTranscript("");
    setStatus("connecting");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          lang === "bn"
            ? "এই ব্রাউজারে মাইক্রোফোন ব্যবহারের সুবিধা নেই।"
            : "Microphone capture is not supported in this browser."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/translate`);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: "start",
            targetLanguageCode: targetLang,
            voiceName,
            echoTargetLanguage: echoTarget,
          })
        );
      };

      ws.onmessage = (event) => {
        let msg: {
          type?: string;
          text?: string;
          data?: string;
          message?: string;
        };
        try {
          msg = JSON.parse(event.data as string);
        } catch {
          return;
        }

        if (msg.type === "ready") {
          setStatus("active");
          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;

          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const raw = e.inputBuffer.getChannelData(0);
            let sum = 0;
            for (let i = 0; i < raw.length; i++) {
              sum += raw[i] * raw[i];
            }
            const rms = Math.sqrt(sum / raw.length);
            setMicLevel(Math.min(100, Math.round(rms * 420)));

            const resampled = downsampleFloat32(raw, inputCtx.sampleRate, 16000);
            const pcmBase64 = float32ToInt16Base64(resampled);
            ws.send(JSON.stringify({ type: "audio", data: pcmBase64 }));
          };

          source.connect(processor);
          processor.connect(inputCtx.destination);
        } else if (msg.type === "inputTranscript" && msg.text) {
          setInputTranscript((prev) => `${prev}${prev ? " " : ""}${msg.text}`);
        } else if (msg.type === "outputTranscript" && msg.text) {
          setOutputTranscript((prev) => `${prev}${prev ? " " : ""}${msg.text}`);
        } else if (msg.type === "audio" && msg.data) {
          play24kHzPcmChunk(msg.data);
        } else if (msg.type === "interrupted") {
          stopPlaybackQueue();
        } else if (msg.type === "error") {
          setErrorMsg(
            msg.message ||
              (lang === "bn"
                ? "লাইভ অনুবাদে একটি সমস্যা হয়েছে।"
                : "Live translation encountered an error.")
          );
          setStatus("error");
          stopSession();
        } else if (msg.type === "closed") {
          if (statusRef.current === "active") {
            setStatus("idle");
          }
        }
      };

      ws.onerror = () => {
        setErrorMsg(
          lang === "bn"
            ? "লাইভ অনুবাদ সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
            : "Unable to connect to the Live Translation WebSocket server."
        );
        setStatus("error");
        stopSession();
      };
    } catch (err: unknown) {
      const detail =
        err instanceof Error
          ? err.message
          : lang === "bn"
            ? "মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি।"
            : "Could not access microphone for live translation.";
      setErrorMsg(detail);
      setStatus("error");
      stopSession();
    }
  };

  const isRunning = status === "connecting" || status === "active";

  const getVoiceLabel = (v: VoiceOption) => {
    if (lang === "bn") {
      return VOICE_LABELS_BN[v.id] || VOICE_LABELS_BN.mirror;
    }
    return v.display_name;
  };

  return (
    <section id="translator" className="pt-4 pb-6 sm:pt-5 sm:pb-7 lg:pt-5 lg:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-5 sm:p-8">
          <div className="flex flex-col min-[900px]:flex-row min-[900px]:items-end justify-between gap-5 mb-6">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--accent)] mb-1.5">
                {t.kicker}
              </p>
              <h2
                className={`${headingFont} text-[clamp(1.22rem,5.2vw,1.9rem)] sm:text-2xl lg:text-[1.85rem] leading-tight text-[var(--text)] flex items-center gap-2.5 whitespace-nowrap`}
              >
                <Languages className="w-6 h-6 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>{t.heading}</span>
              </h2>
              <p className="mt-2.5 text-[13px] sm:text-sm text-[var(--muted)] max-w-[440px] leading-relaxed text-pretty">
                {t.subtitle}
              </p>
            </div>

            <div className="shrink-0">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={startSession}
                  className="btn-mint min-h-[46px] px-6 py-3 inline-flex items-center gap-2 text-sm sm:text-base cursor-pointer whitespace-nowrap"
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>{t.startBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopSession}
                  className="min-h-[46px] px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold inline-flex items-center gap-2 text-sm sm:text-base cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                  <span>{t.stopBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Controls Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 min-[900px]:grid-cols-3 gap-4 mb-6">
            <div>
              <span
                id="translate-target-lang-label"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2"
              >
                {t.targetLangLabel}
              </span>
              <CustomSelect
                id="translate-target-lang"
                labelId="translate-target-lang-label"
                value={targetLang}
                disabled={isRunning}
                onChange={setTargetLang}
                options={TRANSLATE_LANGUAGES.map((item) => ({
                  value: item.code,
                  label: item.label[lang],
                }))}
              />
            </div>

            <div>
              <span
                id="translate-voice-label"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2"
              >
                {t.voiceLabel}
              </span>
              <CustomSelect
                id="translate-voice"
                labelId="translate-voice-label"
                value={voiceName}
                disabled={isRunning}
                onChange={setVoiceName}
                options={voices.map((v) => ({
                  value: v.id,
                  label: getVoiceLabel(v),
                }))}
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2.5 text-sm text-[var(--text)] cursor-pointer select-none min-h-[44px]">
                <input
                  type="checkbox"
                  checked={echoTarget}
                  disabled={isRunning}
                  onChange={(e) => setEchoTarget(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)] rounded"
                />
                <span>{t.echoLabel}</span>
              </label>
            </div>
          </div>

          {/* Status & Audio Meter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 px-4 rounded-xl bg-[var(--bg)]/60 border border-[var(--border)] mb-6">
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <Volume2 className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>
                {status === "connecting"
                  ? t.connecting
                  : status === "active"
                    ? t.listening
                    : t.idle}
              </span>
            </div>

            <div
              aria-label={t.micMeterAria}
              className="w-full sm:w-56 h-2 rounded-full bg-[var(--surface)] overflow-hidden"
            >
              <div
                className="h-full bg-[var(--accent)] transition-all duration-75"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-xl border border-red-500/40 bg-red-500/10 flex items-start gap-3 text-sm"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-[var(--text)]">{errorMsg}</span>
            </div>
          )}

          {/* Split Transcript Panels */}
          <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[var(--bg)]/55 border border-[var(--border)] min-h-[130px]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                {t.inputTitle}
              </p>
              <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
                {inputTranscript || (
                  <span className="text-[var(--muted)]">{t.emptyTranscript}</span>
                )}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[var(--bg)]/55 border border-[var(--border)] min-h-[130px]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-2">
                {t.outputTitle}
              </p>
              <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
                {outputTranscript || (
                  <span className="text-[var(--muted)]">—</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
