import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// Dedicated module-scope v1beta client for Gemini Live API (BidiGenerateContent)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface ClientMessage {
  type: "start" | "audio" | "stop";
  targetLanguageCode?: string;
  voiceName?: string;
  echoTargetLanguage?: boolean;
  data?: string;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      liveTranslateReady: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post("/api/contact", (req, res) => {
    const body = req.body as {
      name?: unknown;
      phone?: unknown;
      focus?: unknown;
      message?: unknown;
    };
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const focus = typeof body?.focus === "string" ? body.focus.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || phone.length < 7 || message.length < 8) {
      res.status(400).json({ ok: false, error: "Please provide valid name, phone, and message." });
      return;
    }

    res.json({
      ok: true,
      recipient: "mdmejanurrhaman369@gmail.com",
      receivedAt: new Date().toISOString(),
      summary: { name, phone, focus },
    });
  });

  app.get("/api/translate/voices", async (_req, res) => {
    const fallbackVoices = [
      { id: "mirror", display_name: "Mirror Speaker (Natural)", gender: "auto" },
      { id: "Zephyr", display_name: "Zephyr", gender: "female" },
      { id: "Kore", display_name: "Kore", gender: "female" },
      { id: "Puck", display_name: "Puck", gender: "male" },
      { id: "Charon", display_name: "Charon", gender: "male" },
      { id: "Fenrir", display_name: "Fenrir", gender: "male" },
      { id: "Aoede", display_name: "Aoede", gender: "female" },
    ];

    if (!process.env.GEMINI_API_KEY) {
      res.json({ voices: fallbackVoices });
      return;
    }

    try {
      const result = await liveAi.voices.list({
        type: ["prebuilt"],
        page_size: 40,
      });
      const preferredNames = new Set([
        "Zephyr",
        "Kore",
        "Puck",
        "Charon",
        "Fenrir",
        "Aoede",
        "Leda",
        "Orus",
      ]);
      const listed = (result.voices ?? [])
        .filter((v) => v.id && preferredNames.has(v.id))
        .map((v) => ({
          id: v.id!,
          display_name: v.display_name || v.id!,
          gender: v.gender || "neutral",
        }));
      res.json({
        voices: [
          { id: "mirror", display_name: "Mirror Speaker (Natural)", gender: "auto" },
          ...(listed.length > 0 ? listed : fallbackVoices.slice(1)),
        ],
      });
    } catch {
      res.json({ voices: fallbackVoices });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url || "/", `http://${request.headers.host}`);
    if (url.pathname === "/ws/translate") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
    // Let Vite or other upgrade handlers ignore unrelated paths cleanly
  });

  wss.on("connection", (clientWs: WebSocket) => {
    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const sendJson = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const closeSession = () => {
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // ignore close errors on already-terminated sessions
        }
        liveSession = null;
      }
    };

    clientWs.on("message", async (rawData) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(rawData.toString()) as ClientMessage;
      } catch {
        sendJson({ type: "error", message: "Invalid WebSocket payload format." });
        return;
      }

      if (msg.type === "start") {
        closeSession();

        if (!process.env.GEMINI_API_KEY) {
          sendJson({
            type: "error",
            message:
              "GEMINI_API_KEY is not configured. Please select or add an API key in Settings > Secrets.",
          });
          return;
        }

        const targetLanguageCode = msg.targetLanguageCode || "bn";
        const echoTargetLanguage = Boolean(msg.echoTargetLanguage);
        const voiceName = msg.voiceName;

        try {
          const config: Record<string, unknown> = {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            translationConfig: {
              targetLanguageCode,
              echoTargetLanguage,
            },
          };

          if (voiceName && voiceName !== "mirror") {
            config.speechConfig = {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            };
          }

          liveSession = await liveAi.live.connect({
            model: "gemini-4-live-translate",
            config,
            callbacks: {
              onopen: () => {
                sendJson({ type: "ready", targetLanguageCode });
              },
              onmessage: (message: LiveServerMessage) => {
                const content = message.serverContent;
                if (content?.inputTranscription?.text) {
                  sendJson({
                    type: "inputTranscript",
                    text: content.inputTranscription.text,
                  });
                }
                if (content?.outputTranscription?.text) {
                  sendJson({
                    type: "outputTranscript",
                    text: content.outputTranscription.text,
                  });
                }
                for (const part of content?.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    sendJson({
                      type: "audio",
                      data: part.inlineData.data,
                    });
                  }
                }
                if (content?.interrupted) {
                  sendJson({ type: "interrupted" });
                }
                if (content?.turnComplete) {
                  sendJson({ type: "turnComplete" });
                }
              },
              onerror: (err: unknown) => {
                const detail =
                  err instanceof Error ? err.message : "Live translation connection error.";
                sendJson({ type: "error", message: detail });
              },
              onclose: () => {
                if (!isClosing) {
                  sendJson({ type: "closed" });
                }
              },
            },
          });
        } catch (err: unknown) {
          const detail =
            err instanceof Error ? err.message : "Failed to initialize Gemini Live Translate.";
          sendJson({ type: "error", message: detail });
        }
        return;
      }

      if (msg.type === "audio" && msg.data && liveSession) {
        try {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } catch (err: unknown) {
          const detail =
            err instanceof Error ? err.message : "Failed to stream audio to Live Translate.";
          sendJson({ type: "error", message: detail });
        }
        return;
      }

      if (msg.type === "stop") {
        closeSession();
        sendJson({ type: "stopped" });
      }
    });

    clientWs.on("close", () => {
      isClosing = true;
      closeSession();
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
