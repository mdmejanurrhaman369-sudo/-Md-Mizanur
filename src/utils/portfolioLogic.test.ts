import test from "node:test";
import assert from "node:assert/strict";
import { PORTFOLIO_PROJECTS } from "../data/portfolioData";
import {
  buildContactWhatsAppMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  calculateTiltAngles,
  filterProjects,
  getNextTestimonialIndex,
  lerp,
  validateContactForm,
} from "./portfolioLogic";

test("filterProjects returns all projects for 'all' and narrows by category", () => {
  const all = filterProjects(PORTFOLIO_PROJECTS, "all");
  assert.equal(all.length, 6);

  const saas = filterProjects(PORTFOLIO_PROJECTS, "saas");
  assert.equal(saas.length, 2);
  assert.ok(saas.every((p) => p.category === "saas"));

  const billing = filterProjects(PORTFOLIO_PROJECTS, "billing");
  assert.equal(billing.length, 1);
  assert.equal(billing[0].id, "ledgerflow-billing");
});

test("validateContactForm validates name, phone, focus, and message cleanly", () => {
  const emptyValues = {
    name: "",
    phone: "123",
    focus: "",
    message: "hi",
  };

  const invalid = validateContactForm(emptyValues);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name?.includes("name"));
  assert.ok(invalid.errors.phone?.includes("phone"));

  const valid = validateContactForm({
    name: "MD Mejan",
    phone: "9046878184",
    focus: "AI Web Application",
    message: "Building a new AI-powered SaaS venture.",
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test("buildWhatsAppUrl and buildMailtoUrl encode business inquiry messages cleanly", () => {
  const values = {
    name: "Amina",
    phone: "9046878184",
    focus: "Business Venture",
    message: "Looking to build a new AI platform together.",
  };
  const waMsg = buildContactWhatsAppMessage(values);
  const waUrl = buildWhatsAppUrl("+91 9046878184", waMsg);
  assert.ok(waUrl.startsWith("https://wa.me/919046878184?text="));
  assert.ok(waUrl.includes(encodeURIComponent("Amina")));

  const mailUrl = buildMailtoUrl("mdmejanurrhaman369@gmail.com", values);
  assert.ok(mailUrl.startsWith("mailto:mdmejanurrhaman369@gmail.com?subject="));
  assert.ok(mailUrl.includes(encodeURIComponent("9046878184")));
});

test("calculateTiltAngles clamps head tilt within ±12 degrees and lerp interpolates", () => {
  const rect = { left: 100, top: 100, width: 200, height: 200 };
  const center = calculateTiltAngles(200, 200, rect, 12);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);

  const farCorner = calculateTiltAngles(500, -100, rect, 12);
  assert.equal(farCorner.rotateY, 12);
  assert.equal(farCorner.rotateX, 12);

  assert.equal(lerp(0, 10, 0.25), 2.5);
});

test("getNextTestimonialIndex wraps cleanly forward and backward", () => {
  assert.equal(getNextTestimonialIndex(0, -1, 3), 2);
  assert.equal(getNextTestimonialIndex(2, 1, 3), 0);
  assert.equal(getNextTestimonialIndex(1, 1, 3), 2);
});
