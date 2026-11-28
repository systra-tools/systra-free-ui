"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/* A hero for an AI site: light ground, a cloud of particles in the middle,
   glass pills with the site's terms floating around it.

   The cloud is deliberately not a sphere. An exact ball looks like a diagram,
   and diagrams explain nothing. So the radius is warped at every point by
   three slow waves running at different speeds. The silhouette is therefore
   never twice the same: it stretches, contracts and tilts slightly, like
   something breathing. The particles additionally drift across the surface
   individually, so there is movement even at rest. */

const ease = [0.22, 1, 0.36, 1] as const;

const INK = "#12161d";
const MUTED = "#666f7d";
const ACCENT = "#2f6bff";

const HEADLINE = ["Everything your", "models know,", "in one place."];

/* The terms around the cloud. Each brings its own icon at stroke width 1: at
   this size the stroke just about carries, and the pill stays a glass chip
   rather than a label. `pos` is a finished class in the array, because
   Tailwind does not see composed names. `small` means: stays on a phone too.
   All others disappear there, or six pills lie on a small cloud. */
const PILLS: {
  text: string;
  icon: "eye" | "chat" | "doc" | "spark" | "flow" | "chart";
  pos: string;
  dur: number;
  span: number;
  small: boolean;
}[] = [
  {
    text: "AI visibility",
    icon: "eye",
    pos: "left-[7%] top-[11%]",
    dur: 15,
    span: 12,
    small: true,
  },
  {
    text: "AI answers",
    icon: "chat",
    pos: "right-[8%] top-[4%]",
    dur: 19,
    span: 8,
    small: false,
  },
  {
    text: "Document AI",
    icon: "doc",
    pos: "right-[3%] top-[42%]",
    dur: 13,
    span: 14,
    small: false,
  },
  {
    text: "AI overviews",
    icon: "spark",
    pos: "left-[3%] top-[58%]",
    dur: 22,
    span: 9,
    small: false,
  },
  {
    text: "Automation",
    icon: "flow",
    pos: "right-[14%] bottom-[6%]",
    dur: 16,
    span: 11,
    small: true,
  },
  {
    text: "Lead scoring",
    icon: "chart",
    pos: "left-[15%] bottom-[13%]",
    dur: 25,
    span: 7,
    small: false,
  },
];

/** The six icons, in the Hugeicons idiom: 24 grid, stroke width 1. */
function Glyph({ name }: { name: (typeof PILLS)[number]["icon"] }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "eye")
    return (
      <svg {...common}>
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    );
  if (name === "chat")
    return (
      <svg {...common}>
        <path d="M4 5.5h16v10H9.5L5 19.5V15.5H4z" />
        <path d="M8.5 10.5h7" />
      </svg>
    );
  if (name === "doc")
    return (
      <svg {...common}>
        <path d="M6 3h7l5 5v13H6z" />
        <path d="M13 3v5h5M9 13h6M9 16.5h4" />
      </svg>
    );
  if (name === "spark")
    return (
      <svg {...common}>
        <path d="M12 3.5c0 4 1.6 6.5 5.5 7-3.9.5-5.5 3-5.5 7-0-4-1.6-6.5-5.5-7 3.9-.5 5.5-3 5.5-7Z" />
        <path d="M18.5 15.5c0 1.7.7 2.7 2.3 3-1.6.3-2.3 1.3-2.3 3 0-1.7-.7-2.7-2.3-3 1.6-.3 2.3-1.3 2.3-3Z" />
      </svg>
    );
  if (name === "flow")
    return (
      <svg {...common}>
        <rect x="3" y="4" width="6" height="5" rx="1.4" />
        <rect x="15" y="15" width="6" height="5" rx="1.4" />
        <path d="M9 6.5h4.5a2 2 0 0 1 2 2v9" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3.5 20.5V4M3.5 20.5H21" />
      <path d="M7 16.5c2.5 0 3.2-6 5.5-6s3 3.5 5.5 3.5" />
      <circle cx="18" cy="14" r="1.4" />
    </svg>
  );
}

/**
 * The cloud. It draws itself onto a canvas, because with a few thousand
 * points every DOM element would be too much.
 *
 * The build: spread points evenly on a sphere (golden angle), then warp the
 * radius per point and frame with three sine waves. Because the waves run at
 * different speeds the shape practically never repeats. Then rotate, shrink in
 * perspective and draw back to front, so the near points cover the far ones.
 */
function ParticleCloud({ reduced }: { reduced: boolean }) {
  const host = useRef<HTMLCanvasElement>(null);
  // The pointer, in screen coordinates of the surface. -1 means: not there.
  const pointer = useRef({ x: -1, y: -1 });

  useEffect(() => {
    const canvas = host.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COUNT = 4200;
    /* Fixed scatter instead of Math.random: server and browser should draw the
       same cloud, and every screenshot should look the same. */
    const jitter = (n: number) => {
      const x = Math.sin(n * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    // The points on the unit sphere, computed once.
    const base = new Float32Array(COUNT * 3);
    const seedOf = new Float32Array(COUNT);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = golden * i;
      base[i * 3] = Math.cos(th) * r;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = Math.sin(th) * r;
      seedOf[i] = jitter(i + 1);
    }

    const order = new Int32Array(COUNT);
    const depth = new Float32Array(COUNT);
    /* Screen position and perspective per point, allocated once instead of per
       frame. */
    const proj = new Float32Array(COUNT * 3);

    let raf = 0;
    let stop = false;
    const start = performance.now();

    const draw = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Under reduce time stands still: the shape stays that of the first frame.
      const t = reduced ? 0 : (now - start) / 1000;
      const spin = t * 0.11;
      const cy = Math.cos(spin);
      const sy = Math.sin(spin);
      const tilt = 0.34 + (reduced ? 0 : Math.sin(t * 0.21) * 0.06);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);

      /* On a wide stage the cloud may grow along, but the height stays the
         limit: otherwise it runs out of frame at the top and bottom. */
      const size = Math.min(w * 0.62, h);
      const scale = size * 0.4;
      const camera = 3.1;

      /* The pointer pushes nearby points aside. Computed in screen
         coordinates, so the dent is always the same size regardless of how
         deep the point currently lies. */
      const px0 = pointer.current.x;
      const py0 = pointer.current.y;
      const REACH = size * 0.19;
      const PUSH = size * 0.055;

      for (let i = 0; i < COUNT; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];

        /* Three waves warp the radius. The frequencies are chosen coprime, or
           they would find each other and the shape would pulse in time. */
        const warp =
          1 +
          0.17 * Math.sin(bx * 2.1 + t * 0.5) +
          0.13 * Math.sin(by * 2.9 - t * 0.37) +
          0.1 * Math.sin(bz * 3.7 + t * 0.61);

        // Every point additionally drifts a little across the surface.
        const s = seedOf[i];
        const drift = reduced ? 0 : Math.sin(t * (0.18 + s * 0.22) + s * 9.4) * 0.05;
        const r = warp * (0.94 + s * 0.1) + drift;

        let x = bx * r;
        let y = by * r;
        let z = bz * r;

        // Rotation around the vertical axis, then tilted slightly forward.
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y1 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        x = x1;
        y = y1;
        z = z2;

        const persp = camera / (camera - z);
        depth[i] = z;
        order[i] = i;

        let sx = w / 2 + x * scale * persp;
        let sy2 = h / 2 + y * scale * persp;

        if (px0 >= 0) {
          const dx = sx - px0;
          const dy = sy2 - py0;
          const d = Math.hypot(dx, dy);
          if (d < REACH && d > 0.001) {
            // Softly tapering: full strength in the middle, nothing at the edge.
            const k = (1 - d / REACH) * (1 - d / REACH);
            sx += (dx / d) * PUSH * k;
            sy2 += (dy / d) * PUSH * k;
          }
        }

        proj[i * 3] = sx;
        proj[i * 3 + 1] = sy2;
        proj[i * 3 + 2] = persp;
      }

      // Back to front: otherwise the points of the far side lie on top.
      const idx = Array.from(order).sort((a, b) => depth[a] - depth[b]);

      for (const i of idx) {
        const px = proj[i * 3];
        const py = proj[i * 3 + 1];
        const persp = proj[i * 3 + 2];
        const near = (depth[i] + 1.2) / 2.4;
        const radius = (0.5 + near * 1.5) * persp;
        /* Pale, near white at the back and saturated at the front: that gives
           the cloud depth without adding a second colour. */
        const alpha = 0.1 + near * 0.62;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(47, 107, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (!stop) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      pointer.current = { x: -1, y: -1 };
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return <canvas ref={host} className="h-full w-full touch-none" aria-hidden />;
}

/** A glass pill floating slowly up and down. */
function GlassPill({
  entry,
  index,
  reduced,
}: {
  entry: (typeof PILLS)[number];
  index: number;
  reduced: boolean;
}) {
  return (
    <motion.span
      /* The inline-flex belongs in the branch, otherwise it also stands next to the hidden
         and wins: narrow, all eight labels stood there instead of the four short ones. */
      className={`absolute ${entry.pos} ${entry.small ? "inline-flex" : "hidden sm:inline-flex"} items-center gap-2 rounded-full px-3.5 py-2 font-body text-[12px] whitespace-nowrap sm:px-4 sm:py-2.5 sm:text-[13px]`}
      style={{
        color: INK,
        background: "rgba(255,255,255,0.72)",
        backdropFilter: "blur(14px) saturate(160%)",
        WebkitBackdropFilter: "blur(14px) saturate(160%)",
        boxShadow: "inset 0 0 0 1px rgba(18,22,29,0.06)",
      }}
      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
      animate={
        reduced
          ? { opacity: 1, scale: 1 }
          : { opacity: 1, scale: 1, y: [0, -entry.span, 0, entry.span, 0] }
      }
      transition={
        reduced
          ? { duration: 0 }
          : {
              opacity: { duration: 0.7, delay: 0.5 + index * 0.09, ease },
              scale: { duration: 0.7, delay: 0.5 + index * 0.09, ease },
              y: { duration: entry.dur, repeat: Infinity, ease: "easeInOut" },
            }
      }
    >
      <span style={{ color: ACCENT }}>
        <Glyph name={entry.icon} />
      </span>
      {entry.text}
    </motion.span>
  );
}

export function DriftingParticleCloudHero() {
  const reduce = useReducedMotion();
  const reduced = !!reduce;

  return (
    <section className="relative w-full overflow-hidden bg-white px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.span
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="inline-flex items-center gap-2 rounded-[5px] px-3.5 py-1.5 font-body text-[11.5px] font-medium uppercase tracking-[0.16em]"
          style={{ background: "#f1f4f9", color: MUTED }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT }} aria-hidden />
          Applied AI
        </motion.span>

        {/* Line by line: the sentence builds instead of being there at once. */}
        <h1 className="mt-7 font-display text-[42px] leading-[1.04] font-medium tracking-[-0.035em] md:text-[68px]">
          {HEADLINE.map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className="block"
                style={{ color: i === HEADLINE.length - 1 ? MUTED : INK }}
                initial={reduced ? false : { y: "108%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.85, delay: 0.08 + i * 0.09, ease }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease }}
          className="mt-6 max-w-xl font-body text-[15px] leading-relaxed md:text-[16.5px]"
          style={{ color: MUTED }}
        >
          We connect your documents, your product data and your inbox, then make the answers
          traceable. You see which source carried which sentence.
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45, ease }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#start"
            className="group inline-flex items-center gap-2 rounded-[8px] px-5 py-3 font-body text-[13.5px] font-medium text-white transition-opacity hover:opacity-90"
            style={{ background: INK }}
          >
            Book a walkthrough
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={1.8}
            />
          </a>
          <a
            href="#cases"
            className="inline-flex items-center rounded-[8px] px-5 py-3 font-body text-[13.5px] font-medium transition-colors"
            style={{ color: MUTED }}
          >
            See how it reads a contract
          </a>
        </motion.div>
      </div>

      {/* Cloud and pills share one stage, so the pills always sit in the same
          proportion to the cloud. */}
      <div className="relative mx-auto mt-12 aspect-[5/4] w-full max-w-[1120px] sm:aspect-[16/10] md:mt-14">
        <motion.div
          className="absolute inset-0"
          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease }}
        >
          <ParticleCloud reduced={reduced} />
        </motion.div>

        {PILLS.map((p, i) => (
          <GlassPill key={p.text} entry={p} index={i} reduced={reduced} />
        ))}
      </div>
    </section>
  );
}