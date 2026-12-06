import { Fragment } from "react";
import { useRevealOnScroll } from "../../../lib/useRevealOnScroll.js";

// Heading text whose words flip up in 3D, one after another, when scrolled into view.
// The real words stay in the DOM (only wrapped in spans), so SEO and screen readers
// read the heading normally. Non-string titles are rendered unchanged.
export function SplitWords({ text }) {
  const [ref, state] = useRevealOnScroll();

  if (typeof text !== "string") return text ?? null;

  const words = text.split(" ");
  return (
    <span className="split-words" data-split={state} ref={ref}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="split-word">
            <span className="split-word-inner" style={{ "--w": index }}>{word}</span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
