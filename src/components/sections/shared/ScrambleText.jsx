import { useEffect, useRef, useState } from "react";

const GLYPHS = "QORDIC01<>/{}[]#*+=";
const DURATION_MS = 850;

// Eyebrow label that "decodes" from random glyphs into the real text when it first
// scrolls into view. Screen readers get the real text from a visually hidden copy; the
// animated copy is aria-hidden. The prerendered HTML always contains the real text.
export function ScrambleText({ text }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);
    const element = ref.current;
    if (
      typeof text !== "string" ||
      !element ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          const revealed = Math.floor(progress * text.length);
          let next = "";
          for (let index = 0; index < text.length; index += 1) {
            const character = text[index];
            next += index < revealed || character === " "
              ? character
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          setDisplay(next);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [text]);

  if (typeof text !== "string") return text ?? null;

  return (
    <span className="scramble-text" ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
