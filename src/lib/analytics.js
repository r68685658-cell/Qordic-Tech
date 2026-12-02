import { apiUrl } from "./api.js";

export async function recordSuccessfulLead(formType) {
  const response = await fetch(apiUrl("/api/lead-events"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ form_type: formType }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.detail || "Unable to record the inquiry event.");
  }
}

export function trackSuccessfulLead(formType) {
  // Both conditions stay false until an owner-approved consent and GA4 setup exists.
  if (
    typeof window === "undefined" ||
    document.documentElement.dataset.analyticsConsent !== "granted" ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  try {
    window.gtag("event", "generate_lead", { form_type: formType });
  } catch (error) {
    console.warn("Unable to record the successful inquiry conversion.", error);
  }
}
