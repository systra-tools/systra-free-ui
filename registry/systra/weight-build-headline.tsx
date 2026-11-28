"use client";

import { motion, useReducedMotion } from "framer-motion";

/* The type gains weight as it arrives.
 *
 * The sentence starts hairline thin and then takes on weight until it is the
 * heading it is meant to be. That only works with a variable font: with a
 * family of fixed cuts the browser would find nothing in between and simply
 * jump from one to the next.
 *
 * Which is why the font family sits on the element here rather than in the
 * class, as an exception: the effect depends on it. Anyone taking this over
 * has to use a variable font, otherwise nothing happens in this spot.
 */

const VARIABLE = '"Figtree", "Google Sans Flex", ui-sans-serif, system-ui, sans-serif';

export function WeightBuildHeadline({
  text,
  className,
  from = 300,
  to = 800,
}: {
  text: string;
  className?: string;
  /** Start and end weight. Both have to lie within the font's range. */
  from?: number;
  to?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.p
      className={className}
      style={{ fontFamily: VARIABLE }}
      initial={reduce ? false : { opacity: 0, fontWeight: from, letterSpacing: "0.01em" }}
      whileInView={{ opacity: 1, fontWeight: to, letterSpacing: "-0.025em" }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.p>
  );
}

export default WeightBuildHeadline;