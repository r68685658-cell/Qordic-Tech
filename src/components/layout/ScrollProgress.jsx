import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

// Thin glowing gradient bar under the top of the viewport that fills as the page scrolls.
export function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });

  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX: reduceMotion ? scrollYProgress : smooth }}
      aria-hidden="true"
    />
  );
}
