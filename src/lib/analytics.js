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
