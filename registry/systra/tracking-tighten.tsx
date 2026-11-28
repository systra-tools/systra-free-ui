"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* The sentence draws itself together.
 *
 * It starts widely tracked and blurred and then travels into its own tracking.
 * That is a purely typographic entrance: nothing moves from A to B, the type
 * simply becomes what it is.
 *
 * Which is why it sits on the whole paragraph and not on the individual
 * letters. Animated letter by letter it would be the same effect with thirty
 * elements instead of one, and on a phone you notice that.
 *
 * Tracking does change the width of the text, though, so it rewraps during the
 * animation: a word starts on the third line and jumps up mid-run. That is why
 * an invisible measuring layer at the final tracking sits behind the sentence.
 * It says where the sentence breaks in the end, and exactly those lines then
 * run through the animation as separate blocks without further wrapping.
 */

// useLayoutEffect measures before the first frame but warns when rendering on
// the server. There is nothing to measure there, so the plain effect will do.
const useMessEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TrackingTighten({
  text,
  className,
  /** Tracking at the start and at the end. */
  from = "0.12em",
  to = "-0.02em",
}: {
  text: string;
  className?: string;
  from?: string;
  to?: string;
}) {
  const reduce = useReducedMotion();
  const field = useRef<HTMLParagraphElement>(null);
  const [rows, setRows] = useState<string[] | null>(null);

  const words = text.split(" ").filter(Boolean);

  useMessEffect(() => {
    if (rows) return;
    const node = field.current;
    if (!node) return;
    const brands = Array.from(node.querySelectorAll<HTMLElement>("[data-word]"));
    if (!brands.length) return;

    const measured: string[] = [];
    let top: number | null = null;
    brands.forEach((brand) => {
      const word = brand.textContent ?? "";
      // More than one pixel of difference means: new line. The value also
      // covers fonts whose baseline wobbles by fractions.
      if (top === null || Math.abs(brand.offsetTop - top) > 1) {
        measured.push(word);
        top = brand.offsetTop;
      } else {
        measured[measured.length - 1] += ` ${word}`;
      }
    });
    setRows(measured);
  }, [rows, text]);

  /* If it gets narrower, the remembered lines no longer hold. The sentence
     then falls back to free wrapping and measures again.
     What is observed for that is the space around it, not the sentence
     itself: standing in a centred area, its own width follows its longest
     line, and that changes with every tenth of a second of tracking. It would
     therefore keep re-measuring itself for the whole animation. */
  useEffect(() => {
    const surroundings = field.current?.parentElement;
    if (!surroundings || typeof ResizeObserver === "undefined") return;
    let width = surroundings.clientWidth;
    const observer = new ResizeObserver(() => {
      if (Math.abs(surroundings.clientWidth - width) < 1) return;
      width = surroundings.clientWidth;
      setRows(null);
    });
    observer.observe(surroundings);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.p
      ref={field}
      className={`relative ${className ?? ""}`}
      initial={reduce ? false : { opacity: 0, letterSpacing: from, filter: "blur(5px)" }}
      whileInView={{ opacity: 1, letterSpacing: to, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <span
        aria-hidden
        className="pointer-events-none invisible absolute inset-x-0 top-0"
        style={{ letterSpacing: to }}
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span data-word>{word}</span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
      {rows
        ? rows.map((row, i) => (
            <span key={`${row}-${i}`} className="block whitespace-nowrap">
              {row}
            </span>
          ))
        : text}
    </motion.p>
  );
}

export default TrackingTighten;