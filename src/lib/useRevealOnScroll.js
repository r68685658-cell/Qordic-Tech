import { useEffect, useRef, useState } from "react";

// Shared "animate once when it scrolls into view" hook.
//
// State machine: "static" -> "ready" -> "in".
// - The server (prerender) and the first client render are always "static", so text is
//   fully visible in the HTML for search engines and for visitors without JavaScript.
// - Only elements that start below the fold switch to "ready" (hidden), and then to "in"
//   when they enter the viewport. Elements already on screen are never hidden, so there
//   is no flicker on load.
// - Reduced-motion users always stay "static".
export function useRevealOnScroll({ threshold = 0.2, rootMargin = "0px 0px -8% 0px" } = {}) {
  const ref = useRef(null);
  const [state, setState] = useState("static");

  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const bounds = element.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) return undefined;

    setState("ready");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("in");
        observer.disconnect();
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, state];
}
