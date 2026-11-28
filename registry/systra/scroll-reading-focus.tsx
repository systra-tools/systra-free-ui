"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/* A paragraph that reads along while scrolling: one line stands dark, the
   others step back. The focus travels from the first to the last line while the
   paragraph passes through the window.

   Only the position of the paragraph itself is measured, not that of single
   lines. That is the difference to a fixed reading line in the middle of the
   window: there the effect hangs off the line height, and in a small, scaled
   down preview it is over after a few pixels. This way the pass always takes
   exactly as long as the paragraph is visible, whether in the window, in a card
   or in a frame.

   Scrolling also happens in frames and boxes, so the effect listens in the
   capture phase: scroll events do not bubble. */

const INK = [16, 26, 38] as const;
const FADED = [163, 174, 187] as const;

const LINES = [
  "The soil changed first.",
  "Two years without a plough, then the worms came back.",
  "After them the beetles, then the birds that eat them.",
  "We sowed nothing that had not been there before.",
  "The rest arrived on its own.",
];

const mix = (t: number) =>
  `rgb(${INK.map((v, i) => Math.round(FADED[i] + (v - FADED[i]) * t)).join(",")})`;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/* The pass uses the middle half of the distance. Before it the first line is
   in focus, after it the last, instead of the paragraph being fully read at the
   edge of the window. */
const START = 0.24;
const SPAN = 0.52;
// How far the light reaches over the neighbouring lines, in lines.
const REACH = 1.25;

export function ScrollReadingFocus({ lines = LINES }: { lines?: string[] }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLParagraphElement>(null);
  // Position of the focus as a decimal between 0 and the last line.
  const [focus, setFocus] = useState(0);
  /* Without a scroll distance there is nothing to show: the whole paragraph then
     stands there readable instead of fading out to a single line. */
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;

    const measure = () => {
      raf = 0;
      const el = box.current;
      if (!el) return;
      const doc = document.documentElement;
      const room = Math.max(doc.scrollHeight - window.innerHeight, 0);
      const r = el.getBoundingClientRect();
      /* A box with its own scrollbar counts as a distance too: the paragraph then
         moves relative to the window in the same way. */
      const scrollable = room > 24;
      setLive(scrollable);
      if (!scrollable) return;
      /* 0 when the top edge is just coming in at the bottom, 1 when the bottom edge
         disappears at the top. */
      const travel = window.innerHeight + r.height;
      const p = clamp((window.innerHeight - r.top) / travel);
      const t = clamp((p - START) / SPAN);
      setFocus(t * (lines.length - 1));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    // capture: otherwise we miss frames and boxes with their own scrollbar.
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduce, lines]);

  return (
    <p
      ref={box}
      className="max-w-2xl font-display text-[24px] font-medium leading-[1.45] tracking-tight md:text-[34px] md:leading-[1.4]"
    >
      {lines.map((line, i) => (
        <span
          key={line}
          className="block transition-colors duration-500 ease-out"
          style={{
            color: reduce || !live ? mix(1) : mix(clamp(1 - Math.abs(i - focus) / REACH)),
          }}
        >
          {line}
        </span>
      ))}
    </p>
  );
}