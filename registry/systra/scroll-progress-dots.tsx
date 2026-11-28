"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { type RefObject } from "react";

function Dot({ progress, range }: { progress: MotionValue<number>; range: [number, number] }) {
  const scale = useTransform(progress, range, [1, 1.6]);
  const opacity = useTransform(progress, range, [0.3, 1]);
  return <motion.span style={{ scale, opacity }} className="h-2 w-2 rounded-full bg-neutral-900" />;
}

export function ScrollProgressDots({
  count = 4,
  containerRef,
}: {
  count?: number;
  containerRef?: RefObject<HTMLElement | null>;
}) {
  /* Without a container use the window scroll (a target ref that was never bound
     delivered no usable progress before). */
  const { scrollYProgress } = useScroll(containerRef ? { container: containerRef } : undefined);
  return (
    <div className="flex items-center gap-3">
      {Array.from({ length: count }).map((_, i) => {
        const start = i / count;
        const end = (i + 1) / count;
        return <Dot key={i} progress={scrollYProgress} range={[start, end]} />;
      })}
    </div>
  );
}