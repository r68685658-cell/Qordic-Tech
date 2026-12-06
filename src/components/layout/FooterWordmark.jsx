const LETTERS = Array.from("QORDIC");

// Oversized outlined brand wordmark at the bottom of the footer. A gradient fill follows
// the pointer through the letters, and each letter lifts in 3D on hover. Decorative only.
export function FooterWordmark() {
  // The spotlight is one circle across the whole word, so each letter gets the pointer
  // position in its own coordinates.
  function track(event) {
    for (const letter of event.currentTarget.children) {
      const bounds = letter.getBoundingClientRect();
      letter.style.setProperty("--fx", `${event.clientX - bounds.left}px`);
      letter.style.setProperty("--fy", `${event.clientY - bounds.top}px`);
    }
  }

  return (
    <div className="footer-wordmark" aria-hidden="true" onPointerMove={track}>
      {LETTERS.map((letter, index) => (
        <span className="footer-wordmark-letter" key={index} style={{ "--l": index }}>
          <span className="footer-wordmark-stroke">{letter}</span>
          <span className="footer-wordmark-fill">{letter}</span>
        </span>
      ))}
    </div>
  );
}
