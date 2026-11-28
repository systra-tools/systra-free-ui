"use client";

import { motion, useScroll } from "framer-motion";
import type { RefObject } from "react";

type Props = {
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
};

export function ReadingProgressLine({ containerRef, className = "" }: Props) {
  const { scrollYProgress } = useScroll(containerRef ? { container: containerRef } : undefined);
  /* Sticky in container mode, so the line stays at the top while scrolling
     (absolute would scroll away with the content). */
  const positionClass = containerRef ? "sticky" : "fixed";
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress }}
      className={
        positionClass + " left-0 top-0 z-50 h-[2px] w-full origin-left bg-neutral-900 " + className
      }
    />
  );
}