import { useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface IntroProps {
  onDone: () => void;
}

/**
 * Brief cinematic opening: the EMPIRE wordmark rises in, a champagne-gold line
 * draws across the screen, then the curtain lifts to reveal the homepage.
 * Auto-completes in ~2.2s, and can be skipped instantly with a click or key press.
 */
export default function Intro({ onDone }: IntroProps) {
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const finishNow = finish;
    const timer = window.setTimeout(finishNow, 2300);
    const skip = () => finishNow();
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [finish]);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[200] bg-[#080909] flex flex-col items-center justify-center px-6"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.9, delay: 1.4, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={finish}
    >
      {/* Subtle vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#080909_100%)]" />

      <div className="relative flex flex-col items-center">
        {/* Wordmark */}
        <motion.p
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          className="font-display text-ivory text-[clamp(3.5rem,14vw,8rem)] leading-none font-light tracking-[0.18em] pl-[0.18em]"
        >
          EMPIRE
        </motion.p>

        {/* Champagne-gold line drawing across the screen */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, delay: 0.45, ease: [0.76, 0, 0.24, 1] }}
          className="mt-6 h-px w-[min(78vw,640px)] origin-center bg-gradient-to-r from-transparent via-[#D6AE62] to-transparent"
        />

        {/* Caption */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="mt-6 text-[11px] sm:text-xs tracking-[0.45em] uppercase text-warm-gray/50 pl-[0.45em]"
        >
          Barber Studio · Yonkers
        </motion.p>
      </div>
    </motion.div>
  );
}
