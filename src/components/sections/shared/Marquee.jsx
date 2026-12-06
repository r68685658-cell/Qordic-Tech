import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

// Two marquee rows running in opposite directions. The loop itself is a CSS animation
// (so it can pause on hover); the whole band skews with scroll speed for a sense of
// momentum. Reduced-motion users get a static, wrapped list.
export function Marquee({ items, label }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 40, stiffness: 300 });
  const skew = useTransform(smoothVelocity, [-2500, 0, 2500], [7, 0, -7], { clamp: true });

  return (
    <motion.div
      className="marquee-band"
      aria-label={label}
      style={reduceMotion ? undefined : { skewY: skew }}
    >
      <MarqueeRow items={items} />
      <MarqueeRow items={items} reverse />
    </motion.div>
  );
}

function MarqueeRow({ items, reverse = false }) {
  return (
    <div className={`marquee-row${reverse ? " marquee-row-reverse" : ""}`} aria-hidden={reverse || undefined}>
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="marquee-group" key={copy} aria-hidden={copy === 1 || undefined}>
            {items.map((item, index) => (
              <span className="marquee-chip" key={`${copy}-${item}-${index}`}>
                <span className="marquee-chip-dot" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
