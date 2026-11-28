"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/* A button shaped like a ticket: a stub sits on the right, with a perforation
   between them. On hover the stub comes loose by a few pixels and the holes get
   bigger, as if it had already been torn. The button stays exactly the same
   size, only the joint opens. */

const ease = [0.22, 1, 0.36, 1] as const;

const INK = "#15181a";
const HOLES = 7;

export function TearOffButton({
  children = "Claim your seat",
  stub = "01",
}: {
  children?: React.ReactNode;
  stub?: string;
}) {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const open = on && !reduce;

  return (
    <button
      type="button"
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      className="group inline-flex items-stretch outline-none"
    >
      <motion.span
        animate={{ x: open ? -3 : 0 }}
        transition={{ duration: 0.4, ease }}
        className="inline-flex items-center gap-2 rounded-l-lg rounded-r-[3px] px-5 py-3 font-sans text-[14px] font-medium text-white"
        style={{ background: INK }}
      >
        {children}
        <ArrowRight
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
          strokeWidth={1.9}
        />
      </motion.span>

      {/* The perforation. Not a rule but real holes that widen on hover. */}
      <motion.span
        aria-hidden
        animate={{ width: open ? 10 : 6 }}
        transition={{ duration: 0.4, ease }}
        className="flex shrink-0 flex-col items-center justify-evenly py-[5px]"
        style={{ background: INK }}
      >
        {Array.from({ length: HOLES }).map((_, i) => (
          <motion.span
            key={i}
            animate={{ scale: open ? 1 : 0.55, opacity: open ? 1 : 0.7 }}
            transition={{ duration: 0.35, delay: open ? i * 0.02 : 0, ease }}
            className="block h-[3px] w-[3px] rounded-full bg-white"
          />
        ))}
      </motion.span>

      <motion.span
        animate={{ x: open ? 3 : 0 }}
        transition={{ duration: 0.4, ease }}
        className="inline-flex items-center rounded-l-[3px] rounded-r-lg px-3 py-3 font-mono text-[12px] tracking-[0.1em] text-white/70"
        style={{ background: INK }}
      >
        {stub}
      </motion.span>
    </button>
  );
}