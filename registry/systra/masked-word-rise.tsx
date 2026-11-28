"use client";

import { motion, useReducedMotion } from "framer-motion";

/* Word by word out of an edge.
 *
 * Every word sits in its own window that cuts off at the bottom, and drives
 * out of it. The difference from a fade is the edge: there is a moment where a
 * word is half there, and that is exactly what makes the sentence look built
 * rather than switched on.
 *
 * The mask is per word and not per line. With a line mask the whole line
 * arrives as a block, and a sentence of seven words then has exactly one
 * moment. This way it has seven, and the eye travels along.
 *
 * The paragraph is observed, not the individual word. That is a requirement
 * here and not a matter of style: a word waiting under its mask lies outside
 * the visible area of its window. Tie the entrance to the word itself and the
 * browser reports "out of frame", the entrance never starts, and the line
 * stays empty forever.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

export function MaskedWordRise({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  return (
    <motion.p
      className={className}
      aria-label={text}
      initial={reduce ? false : "closed"}
      whileInView="open"
      viewport={{ once: true, margin: "-15%" }}
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          /* The window needs some slack at the bottom, otherwise it cuts off
             descenders while the movement runs. The negative margin pulls the
             line back together afterwards. */
          className="mr-[0.25em] inline-flex overflow-hidden pb-[0.12em] align-bottom"
          style={{ marginBottom: "-0.12em" }}
        >
          <motion.span
            className="inline-block"
            variants={{ closed: { y: "115%" }, open: { y: "0%" } }}
            transition={{ duration: 0.9, delay: i * 0.055, ease: EASE }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
}

export default MaskedWordRise;