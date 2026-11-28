"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* A button with a dog eared corner. Pointing at it folds the top right corner
   back and what lies underneath comes into view.

   The fold is two shapes, not a picture of one. The face has the corner cut
   out of it with a clip path, and a second triangle lies over the face where
   the folded sheet would land, mirrored across the crease. That is why the cut
   and the flap always agree: they are driven by the same number.

   The cut is animated with a CSS transition rather than a spring, because the
   value lives inside a clip path and browsers interpolate those between
   polygons with the same number of points. Five points on both sides, and the
   corner opens instead of popping.

   What shows through is a mark, not a word. Folding a corner back uncovers a
   triangle the size of the fold and no more, and a triangle holds a glyph;
   a word in there either runs off the edge or forces a fold so big the button
   stops being a button.

   The button keeps its size. Nothing grows under the cursor, which is the fast
   way to make a solid object feel like a sticker. */

const INK = "#16181b";
const BOTTOM = "#1f5136";
const FOLD = 44; // px, how far the corner folds open

export function FoldCornerButton({ children = "Take the tour" }: { children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const reduced = !!reduce;
  const [open, setOpen] = useState(false);
  const x = open && !reduced ? FOLD : 0;

  const smooth = reduced ? "none" : "clip-path 420ms cubic-bezier(0.22,1,0.36,1)";

  return (
    <button
      type="button"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="relative inline-block overflow-hidden rounded-[8px] outline-none"
    >
      {/* The underside. It always lies there, the front only uncovers it. */}
      <span className="absolute inset-0" style={{ background: BOTTOM }} />
      {/* The symbol sits at the centroid of the uncovered triangle, so at a third of the
          fold size from the corner. */}
      <ArrowUpRight
        aria-hidden
        className="absolute text-white"
        strokeWidth={2}
        style={{ right: FOLD / 3 - 7, top: FOLD / 3 - 7, width: 14, height: 14 }}
      />

      {/* The front with the corner cut out. */}
      <span
        className="absolute inset-0"
        style={{
          background: INK,
          transition: smooth,
          clipPath: `polygon(0% 0%, calc(100% - ${x}px) 0%, 100% ${x}px, 100% 100%, 0% 100%)`,
        }}
      />

      {/* The folded-back sheet. It lies in the square of the fold size at the corner and
          is mirrored along the diagonal, so it is the lower left half of it. The gradient
          runs lighter towards the crease, otherwise it looks like a second triangle
          rather than a back side. */}
      <motion.span
        aria-hidden
        className="absolute right-0 top-0"
        animate={{ opacity: x ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.28 }}
        style={{
          width: FOLD,
          height: FOLD,
          transformOrigin: "100% 0%",
          transform: `scale(${x ? 1 : 0.4})`,
          transition: reduced ? "none" : "transform 420ms cubic-bezier(0.22,1,0.36,1)",
          clipPath: "polygon(0% 0%, 100% 100%, 0% 100%)",
          background: "linear-gradient(225deg, #3c4046 0%, #23262a 58%, #16181b 100%)",
        }}
      />

      <span className="relative z-[1] flex items-center px-6 py-3.5 font-sans text-[14px] font-medium text-white">
        {children}
      </span>
    </button>
  );
}

export default FoldCornerButton;