import type { ProjectCategory, ProjectItem } from "../data/portfolioData";

export interface ContactFormValues {
  name: string;
  phone: string;
  focus: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === "all") return projects;
  return projects.filter((p) => p.category === category);
}

export function validateContactForm(
  values: ContactFormValues
): { valid: boolean; errors: ContactFormErrors } {
  const errors: ContactFormErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }

  const phoneTrimmed = values.phone.trim();
  const phoneRegex = /^[+\d\s()-]{7,18}$/;
  if (!phoneTrimmed) {
    errors.phone = "Please provide your mobile / WhatsApp number.";
  } else if (!phoneRegex.test(phoneTrimmed)) {
    errors.phone = "Enter a valid 7+ digit phone number.";
  }

  if (!values.focus.trim()) {
    errors.focus = "Please select a focus area.";
  }

  if (!values.message.trim() || values.message.trim().length < 8) {
    errors.message = "Please add a short note about your app or business idea (at least 8 characters).";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const sanitized = rawPhone.replace(/[^\dA-Za-z]/g, "");
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, values: ContactFormValues): string {
  const subject = `Business / App Inquiry from ${values.name.trim()}`;
  const body = [
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    `Focus: ${values.focus.trim()}`,
    ``,
    `Details:`,
    values.message.trim(),
  ].join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildContactWhatsAppMessage(values: ContactFormValues): string {
  return [
    `Hello MD Mejan, I would like to discuss a business / app build:`,
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    `Focus: ${values.focus.trim()}`,
    `Details: ${values.message.trim()}`,
  ].join("\n");
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export function calculateTiltAngles(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 12
): { rotateX: number; rotateY: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0 };
  }
  const normX = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
  const normY = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  return {
    rotateX: Number((-normY * maxDeg).toFixed(3)),
    rotateY: Number((normX * maxDeg).toFixed(3)),
  };
}

export function getNextTestimonialIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (current + delta + total) % total;
}
