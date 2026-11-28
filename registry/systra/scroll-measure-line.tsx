"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/* A measuring stick that grows with the scroll. The scale stands still, the
   pointer travels, and the marks it has passed turn dark. Instead of a
   decorative bar there is a reading: you see where you are and what applies at
   that point. */

const INK = "#15181a";
const ACCENT = "#7cb342";

const MARKS = [
  { at: 0, label: "Brief" },
  { at: 0.34, label: "Draft" },
  { at: 0.67, label: "Build" },
  { at: 1, label: "Live" },
];

const TICKS = 25;

export function ScrollMeasureLine() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.35"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const fill = useTransform(p, [0, 1], ["0%", "100%"]);
  const knob = useTransform(p, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="w-full max-w-[520px] py-10">
      <div className="relative h-[76px]">
        {/* The scale: fine ticks, evenly spaced, unchanging. */}
        <div className="absolute inset-x-0 top-[38px] flex justify-between">
          {Array.from({ length: TICKS }).map((_, i) => (
            <span
              key={i}
              className="w-px rounded-full bg-[#d8dde3]"
              style={{ height: i % 6 === 0 ? 14 : 8 }}
            />
          ))}
        </div>

        {/* The reading: a line that reaches up to the pointer. */}
        <div className="absolute inset-x-0 top-[36px] h-[2px] rounded-full bg-[#eceff2]">
          <motion.span
            className="block h-full rounded-full"
            style={{ width: reduce ? "100%" : fill, background: ACCENT }}
          />
        </div>

        {/* The pointer. */}
        <motion.span
          className="absolute top-[26px] -ml-[7px] flex flex-col items-center"
          style={{ left: reduce ? "100%" : knob }}
        >
          <span
            className="block h-[14px] w-[14px] rounded-full ring-4 ring-white"
            style={{ background: ACCENT }}
          />
        </motion.span>

        {/* Marks with labels. They turn dark as soon as the pointer has passed them. */}
        {MARKS.map((m) => (
          <Mark key={m.label} at={m.at} label={m.label} p={p} reduce={!!reduce} />
        ))}
      </div>
    </div>
  );
}

function Mark({
  at,
  label,
  p,
  reduce,
}: {
  at: number;
  label: string;
  p: ReturnType<typeof useSpring>;
  reduce: boolean;
}) {
  const color = useTransform(p, [at - 0.04, at + 0.02], ["#9aa2ab", INK]);
  const opacity = useTransform(p, [at - 0.08, at + 0.02], [0.5, 1]);
  return (
    <motion.span
      style={{
        left: `${at * 100}%`,
        color: reduce ? INK : color,
        opacity: reduce ? 1 : opacity,
        transform: at === 0 ? undefined : at === 1 ? "translateX(-100%)" : "translateX(-50%)",
      }}
      className="absolute top-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em]"
    >
      {label}
    </motion.span>
  );
}