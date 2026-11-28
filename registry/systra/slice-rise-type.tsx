"use client";

import { motion, useReducedMotion } from "framer-motion";

/* Every letter drives out of its own slot, and not in order.
 *
 * The order is shuffled, not left to right. Left to right reads as a
 * typewriter, and that already exists. Shuffled, you see a word forming out of
 * its parts instead.
 *
 * The shuffle comes from a calculation and not from Math.random: the server
 * renders the same page as the browser, and two different random numbers in
 * the same place would be a mismatch React reports on hydration.
 *
 * The trigger sits on the paragraph. The letters wait under their slots and
 * are out of frame for the browser there; with their own trigger not one of
 * them would ever come out.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/* Spreads the indices evenly across the run time without neighbours arriving
   one after another. The factor is coprime to the usual lengths, so the
   sequence hits every position exactly once. */
function offset(i: number, length: number): number {
  return ((i * 7) % Math.max(1, length)) / Math.max(1, length);
}

export function SliceRiseType({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const chars = Array.from(text);
  /* Grouped by words, and every word holds its lines together. Each letter is
     its own element and the browser is allowed to break between them: without
     this bracket a narrow column left "ign" at the end of one line and "ore."
     below it. */
  const words: { ch: string; i: number }[][] = [[]];
  chars.forEach((ch, i) => {
    if (ch === " ") words.push([]);
    else words[words.length - 1].push({ ch, i });
  });

  return (
    <motion.p
      className={className}
      aria-label={text}
      initial={reduce ? false : "closed"}
      whileInView="open"
      viewport={{ once: true, margin: "-15%" }}
    >
      {words.map((word, w) => (
        <span key={w} aria-hidden className="inline-block whitespace-nowrap">
          {w > 0 && <span>&nbsp;</span>}
          {word.map(({ ch, i }) => (
            <span
              key={i}
              className="inline-flex overflow-hidden pb-[0.12em] align-bottom"
              style={{ marginBottom: "-0.12em" }}
            >
              <motion.span
                className="inline-block"
                variants={{ closed: { y: "115%" }, open: { y: "0%" } }}
                transition={{
                  duration: 0.8,
                  delay: offset(i, chars.length) * 0.55,
                  ease: EASE,
                }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.p>
  );
}

export default SliceRiseType;