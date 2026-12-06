import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

// Branded wipe that plays on client-side page changes (never on the first page load,
// which is prerendered and should paint immediately). Two gradient panels sweep off
// the screen in a skewed 3D motion while the Q mark flashes in the middle.
export function RouteCurtain() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const previousPath = useRef(pathname);
  const [wipe, setWipe] = useState(null);

  useEffect(() => {
    if (previousPath.current === pathname) return undefined;
    previousPath.current = pathname;
    if (reduceMotion) return undefined;

    setWipe(Date.now());
    const timer = window.setTimeout(() => setWipe(null), 950);
    return () => window.clearTimeout(timer);
  }, [pathname, reduceMotion]);

  return (
    <AnimatePresence>
      {wipe && (
        <motion.div
          key={wipe}
          className="route-curtain"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.span
            className="route-curtain-panel route-curtain-panel-back"
            initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.span
            className="route-curtain-panel route-curtain-panel-front"
            initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.span
            className="route-curtain-mark"
            initial={{ opacity: 1, scale: 1, rotateY: 0 }}
            animate={{ opacity: 0, scale: 0.6, rotateY: 180 }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            Q
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
