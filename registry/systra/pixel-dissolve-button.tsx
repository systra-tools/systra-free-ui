"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* The text does not switch, it is overwritten. On hover a grid of small tiles
   in the button colour lays itself over the label, tile by tile in an irregular
   order. Once everything is covered the label swaps, after that the same tiles
   clear away again in the same order. So you never see a change, you see a
   dissolve.

   The order is fixed in the code. Randomness at runtime would produce different
   values during server rendering than in the browser, and React then reports
   differing output. */

const COLS = 14;
const ROWS = 4;
const COUNT = COLS * ROWS;

/* A scatter value per tile between 0 and 1: a sine with an odd frequency. It
   looks random but is the same every time. */
const ORDER = Array.from({ length: COUNT }, (_, i) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
});

const STAGGER = 0.28;
const TILE_MS = 130;

export function PixelDissolveButton({
  children = "Download the kit",
  hoverLabel = "12.4 MB, zip",
}: {
  children?: string;
  hoverLabel?: string;
}) {
  const reduce = useReducedMotion();
  const [covered, setCovered] = useState(false);
  const [alt, setAlt] = useState(false);
  const swap = useRef(0);

  useEffect(() => () => window.clearTimeout(swap.current), []);

  const run = (next: boolean) => {
    if (reduce) {
      setAlt(next);
      return;
    }
    setCovered(true);
    window.clearTimeout(swap.current);
    // Wait until the last tile is closed, only then swap.
    swap.current = window.setTimeout(
      () => {
        setAlt(next);
        setCovered(false);
      },
      STAGGER * 1000 + TILE_MS,
    );
  };

  return (
    <button
      type="button"
      onMouseEnter={() => run(true)}
      onMouseLeave={() => run(false)}
      onFocus={() => run(true)}
      onBlur={() => run(false)}
      className="relative isolate overflow-hidden rounded-[8px] bg-neutral-950 px-7 py-3.5 font-sans text-[13.5px] font-medium text-white outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-neutral-950"
    >
      {/* Both labels sit on top of each other, so the width does not jump as soon as
          the shorter one is shown. */}
      <span className="invisible block whitespace-nowrap" aria-hidden>
        {children.length >= hoverLabel.length ? children : hoverLabel}
      </span>
      <span className="absolute inset-0 grid place-items-center whitespace-nowrap px-7">
        {alt ? hoverLabel : children}
      </span>

      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {ORDER.map((o, i) => (
          <motion.span
            key={i}
            className="block bg-neutral-950"
            initial={false}
            animate={{ opacity: covered ? 1 : 0 }}
            transition={{
              duration: TILE_MS / 1000,
              delay: (covered ? o : 1 - o) * STAGGER,
              ease: "linear",
            }}
          />
        ))}
      </span>
    </button>
  );
}

export default PixelDissolveButton;