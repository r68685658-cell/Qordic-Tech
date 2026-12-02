import assert from "node:assert/strict";
import test from "node:test";
import { trackSuccessfulLead } from "../src/lib/analytics.js";

test("does not send lead conversions without explicit consent", () => {
  const events = [];
  globalThis.window = {
    gtag: (...args) => events.push(args),
  };
  globalThis.document = { documentElement: { dataset: {} } };

  try {
    trackSuccessfulLead("Project Inquiry");
    assert.deepEqual(events, []);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});

test("sends a conversion only when GA4 and analytics consent are present", () => {
  const events = [];
  globalThis.window = {
    gtag: (...args) => events.push(args),
  };
  globalThis.document = {
    documentElement: { dataset: { analyticsConsent: "granted" } },
  };

  try {
    trackSuccessfulLead("Contact Message");
    assert.deepEqual(events, [
      ["event", "generate_lead", { form_type: "Contact Message" }],
    ]);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});
