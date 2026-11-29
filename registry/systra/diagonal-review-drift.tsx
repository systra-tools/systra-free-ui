"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/* Review cards moving along one straight diagonal, driven by scroll, inside
   a pinned dark panel. Only rotateX changes with position, so the path stays
   straight and one card at a time faces flat. Spacing and slope are measured
   from the stage. Reduced motion renders a static grid. */

const PAGE = "#f4f3ef";
const PANEL = "#121313";
const SERIF = '"Instrument Serif", ui-serif, Georgia, serif';
const SANS = '"Figtree", ui-sans-serif, system-ui, sans-serif';
// Photo cards sit on light paper so the photo keeps its colours. Colour
// fields are densest behind the quote for white-text contrast; multi-stop
// fades avoid visible rings.
const alpha = (hex: string, a: number) =>
  hex +
  Math.round(a * 255)
    .toString(16)
    .padStart(2, "0");
type Family = { deep: string; mid: string; cloud: string; light: string; spot: [number, number] };
const cloudy = ({ deep, mid, cloud, light, spot: [sx, sy] }: Family) =>
  [
    `radial-gradient(62% 54% at ${sx}% ${sy}%, ${alpha(light, 0.9)} 0%, ${alpha(light, 0.55)} 26%, ${alpha(light, 0.22)} 54%, ${alpha(light, 0.06)} 78%, ${alpha(light, 0)} 100%)`,
    `radial-gradient(72% 62% at ${100 - sx}% ${Math.min(100, sy + 28)}%, ${alpha(cloud, 0.9)} 0%, ${alpha(cloud, 0.4)} 45%, ${alpha(cloud, 0)} 92%)`,
    `radial-gradient(120% 105% at ${100 - sx}% ${Math.max(0, sy - 46)}%, ${mid} 0%, ${alpha(mid, 0.6)} 48%, ${alpha(mid, 0)} 100%)`,
    deep,
  ].join(", ");
type Tone = { surface: string; ink: string; dark: boolean };
const TONES = {
  paper: { surface: "#f6f5f1", ink: "#151515", dark: false },
  sunset: {
    surface: cloudy({
      deep: "#e2540e",
      mid: "#ed7411",
      cloud: "#f28a2a",
      light: "#f6ae58",
      spot: [30, 60],
    }),
    ink: "#ffffff",
    dark: true,
  },
  coral: {
    surface: cloudy({
      deep: "#d84a3a",
      mid: "#e8644c",
      cloud: "#ef8664",
      light: "#f8bf9d",
      spot: [70, 56],
    }),
    ink: "#ffffff",
    dark: true,
  },
  lilac: {
    surface: cloudy({
      deep: "#7d64c2",
      mid: "#9c84d6",
      cloud: "#bb96cf",
      light: "#e8c5df",
      spot: [28, 60],
    }),
    ink: "#ffffff",
    dark: true,
  },
  // Too light for white text.
  honey: {
    surface: cloudy({
      deep: "#dc8c1e",
      mid: "#e9a73a",
      cloud: "#f0bc4e",
      light: "#f9dc8c",
      spot: [72, 58],
    }),
    ink: "#2a1a06",
    dark: false,
  },
} satisfies Record<string, Tone>;
// Desaturated so the grain shifts brightness only, never hue. The transfer
// step stretches contrast; plain turbulence sits too close to mid grey and
// vanishes under overlay.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.05' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncG type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncB type='linear' slope='2.2' intercept='-0.6'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// Bowed card outline: top and bottom edges bulge a few px past the corners.
const BEND_RADIUS = 14;
const round = (n: number) => Math.round(n * 100) / 100;
function bentOutline(w: number, h: number) {
  const r = BEND_RADIUS;
  // ~1 px per 100 px of width, clamped to 2 to 6 px.
  const b = Math.min(6, Math.max(2, w * 0.009));
  // Inset 1 px: under a 3D transform the layer's own edge renders jagged,
  // an edge inside the layer gets antialiased.
  const i = 1;
  const [l, t, rt, bt] = [i, i + b, w - i, h - i - b];
  const pts = [
    `M ${l} ${round(t + r)}`,
    `A ${r} ${r} 0 0 1 ${l + r} ${round(t)}`,
    `Q ${round(w / 2)} ${round(i - b)} ${round(rt - r)} ${round(t)}`,
    `A ${r} ${r} 0 0 1 ${round(rt)} ${round(t + r)}`,
    `L ${round(rt)} ${round(bt - r)}`,
    `A ${r} ${r} 0 0 1 ${round(rt - r)} ${round(bt)}`,
    `Q ${round(w / 2)} ${round(h - i + b)} ${l + r} ${round(bt)}`,
    `A ${r} ${r} 0 0 1 ${l} ${round(bt - r)}`,
    "Z",
  ];
  return `path("${pts.join(" ")}")`;
}
// Under the content so neither text nor photo gets brightened.
const SHEEN =
  "linear-gradient(90deg, rgba(255,255,255,0) 6%, rgba(255,255,255,0.16) 32%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0) 66%)";
// Over the content, darken only, so text and photo shade with the bend.
const SHADE =
  "linear-gradient(90deg, rgba(30,16,4,0.08) 0%, rgba(30,16,4,0) 16%, rgba(30,16,4,0) 60%, rgba(30,16,4,0.05) 78%, rgba(30,16,4,0.14) 100%)";

type Review = {
  kind: "photo" | "stat" | "quote";
  tone: keyof typeof TONES;
  quote: string;
  name: string;
  role: string;
  image?: string;
  // object-position for the photo, when the subject sits off centre.
  focus?: string;
  figure?: string;
  figureLabel?: string;
};

const REVIEWS: Review[] = [
  {
    kind: "photo",
    tone: "paper",
    image: "https://systra.tools/heros/woman-picking-paint-swatches.webp",
    quote: "I used to sort receipts on Sunday nights. Now the folder is empty by Friday.",
    name: "Ines Kaya",
    role: "Interior designer",
  },
  {
    kind: "stat",
    tone: "sunset",
    figure: "20 min",
    figureLabel: "for a VAT return, down from a weekend",
    quote: "I check two numbers and press send.",
    name: "Mila Ruiz",
    role: "Owner, Stillwater Yoga",
  },
  {
    kind: "quote",
    tone: "coral",
    quote: "My accountant asked what had changed. One app and a bank connection, that was all.",
    name: "Paul Brandt",
    role: "Carpenter",
  },
  {
    kind: "photo",
    tone: "paper",
    image: "https://systra.tools/heros/group-class-bright-studio.webp",
    quote: "Class packs, rent and payouts finally add up in one place.",
    name: "Mila Ruiz",
    role: "Owner, Stillwater Yoga",
  },
  {
    kind: "quote",
    tone: "lilac",
    quote: "The first tool I have paid for that I did not have to learn.",
    name: "Ruth Okoro",
    role: "Illustrator",
  },
  {
    kind: "stat",
    tone: "honey",
    figure: "11 days",
    figureLabel: "sooner paid, on average",
    quote: "Invoices go out the hour the job ends.",
    name: "Tom Weller",
    role: "Web developer",
  },
  {
    kind: "photo",
    tone: "paper",
    image: "https://systra.tools/heros/man-laptop-floor-grey-studio.webp",
    focus: "50% 78%",
    quote: "I open it with my morning coffee and close it before the cup is empty.",
    name: "Tom Weller",
    role: "Web developer",
  },
  {
    kind: "quote",
    tone: "sunset",
    quote: "Shop, bank and stock tell the same story now. That alone was worth it.",
    name: "Ada Lin",
    role: "Founder, Linen and Loom",
  },
];

// Rise as a fraction of stage height over full stage width, so cards cross
// corner to corner at any aspect ratio.
const SLOPE = 0.62;
// Ramp distance per scrolled pixel.
const SPEED = 1.05;
// Dead zone at both ends of the scroll range.
const HOLD = 0.05;
// rotateX at the ends of the ramp, in degrees.
const TILT = 42;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Container units, not vw/vh, so a narrow embed gets narrow cards.
const CARD_H = "h-[min(440px,80cqh,max(320px,54cqh))]";
const CARD_W = {
  photo: "w-[min(400px,84cqw)] @min-[560px]:w-[min(720px,76cqw)] @4xl:w-[min(720px,52cqw)]",
  stat: "w-[min(400px,84cqw)] @min-[560px]:w-[min(400px,60cqw)]",
  quote: "w-[min(400px,84cqw)] @min-[560px]:w-[min(400px,60cqw)]",
} as const;

// Layout size, not the transformed box, so the tilt does not distort it.
function useBentOutline() {
  const ref = useRef<HTMLElement>(null);
  const [clip, setClip] = useState<string>();
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setClip(bentOutline(el.offsetWidth, el.offsetHeight));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, clip] as const;
}

function ReviewCard({ review, fill }: { review: Review; fill: boolean }) {
  const tone = TONES[review.tone];
  const [ref, clip] = useBentOutline();
  const muted = { opacity: tone.dark ? 0.8 : 0.62 };
  const byline = (
    <div className="text-[13px] leading-snug">
      <p className="font-medium">{review.name}</p>
      <p style={muted}>{review.role}</p>
    </div>
  );

  return (
    <article
      ref={ref}
      className={`relative isolate flex overflow-hidden rounded-[16px] ${
        fill ? "h-full w-full" : "min-h-[380px] w-full"
      } ${review.kind === "photo" ? fill ? "flex-col p-2.5 @min-[560px]:flex-row-reverse" : "flex-col p-2.5" : "flex-col"}`}
      style={{ background: tone.surface, color: tone.ink, clipPath: clip }}
    >
      {/* Overlay on colour fields; multiply on paper, where overlay vanishes. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-10 ${
          review.tone === "paper"
            ? "opacity-[0.05] mix-blend-multiply"
            : "opacity-[0.46] mix-blend-overlay"
        }`}
        style={{ backgroundImage: GRAIN, backgroundSize: "160px" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ backgroundImage: SHEEN }}
      />

      {review.kind === "photo" && review.image ? (
        <>
          <img
            src={review.image}
            alt=""
            draggable={false}
            style={{ objectPosition: review.focus }}
            className={`w-full shrink-0 select-none rounded-[10px] object-cover ${
              fill ? "h-[40%] @min-[560px]:h-full @min-[560px]:w-[46%]" : "aspect-[4/3]"
            }`}
          />
          <div className="flex flex-1 flex-col min-w-0 justify-between gap-3 px-3 pb-3 pt-3 @4xl:px-5 @4xl:py-5">
            <p
              className="text-[21px] leading-[1.15] tracking-[-0.005em] @4xl:text-[30px]"
              style={{ fontFamily: SERIF }}
            >
              &ldquo;{review.quote}&rdquo;
            </p>
            {byline}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-3 p-5 @4xl:p-7">
          {review.kind === "stat" ? (
            <div>
              <p
                className="text-[48px] leading-none tracking-[-0.02em] @4xl:text-[76px]"
                style={{ fontFamily: SERIF }}
              >
                {review.figure}
              </p>
              <p className="mt-2 max-w-[24ch] text-[14px] leading-snug" style={muted}>
                {review.figureLabel}
              </p>
              <p
                className="mt-3 text-[20px] leading-[1.2] @4xl:text-[23px]"
                style={{ fontFamily: SERIF }}
              >
                &ldquo;{review.quote}&rdquo;
              </p>
            </div>
          ) : (
            <p
              className="text-[23px] leading-[1.15] tracking-[-0.005em] @4xl:text-[30px]"
              style={{ fontFamily: SERIF }}
            >
              &ldquo;{review.quote}&rdquo;
            </p>
          )}
          {byline}
        </div>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: SHADE }}
      />
    </article>
  );
}

type Layout = {
  w: number;
  h: number;
  ux: number;
  uy: number;
  // Distance from centre at which the tilt reaches TILT.
  reach: number;
  depth: number;
  sizes: { w: number; h: number }[];
  starts: number[];
  total: number;
};

function measure(stage: HTMLElement, cards: (HTMLElement | null)[]): Layout {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const run = w;
  const rise = h * SLOPE;
  const len = Math.hypot(run, rise);
  const ux = run / len;
  const uy = -rise / len;
  const gap = Math.min(80, Math.max(28, w * 0.05));
  const sizes = cards.map((el) => ({ w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0 }));

  // Smallest step along the ramp that clears the neighbour horizontally or
  // vertically, so the visible gap is constant.
  const starts = [0];
  for (let i = 1; i < sizes.length; i++) {
    const a = sizes[i - 1];
    const b = sizes[i];
    const sideways = ((a.w + b.w) / 2 + gap) / ux;
    const vertical = ((a.h + b.h) / 2 + gap) / -uy;
    starts.push(starts[i - 1] + Math.min(sideways, vertical));
  }
  return {
    w,
    h,
    ux,
    uy,
    reach: Math.max(360, w * 0.55),
    depth: Math.min(180, w * 0.12),
    sizes,
    starts,
    total: starts[starts.length - 1],
  };
}

function DriftingCard({
  review,
  index,
  shift,
  layout,
  cardRef,
}: {
  review: Review;
  index: number;
  shift: MotionValue<number>;
  layout: Layout | null;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  // Signed distance from stage centre along the ramp. x, y and tilt all
  // derive from it, which keeps the path straight.
  const along = useTransform(shift, (s) => (layout ? s - layout.starts[index] : 0));
  const x = useTransform(along, (a) =>
    layout ? layout.w / 2 - layout.sizes[index].w / 2 + a * layout.ux : 0,
  );
  const y = useTransform(along, (a) =>
    layout ? layout.h / 2 - layout.sizes[index].h / 2 + a * layout.uy : 0,
  );
  const rotateX = useTransform(along, (a) => {
    if (!layout) return 0;
    const t = Math.max(-1, Math.min(1, a / layout.reach));
    return TILT * t * (2 - Math.abs(t));
  });
  const z = useTransform(along, (a) => {
    if (!layout) return 0;
    const t = Math.min(1, Math.abs(a) / layout.reach);
    return -layout.depth * t;
  });

  return (
    <motion.div
      ref={cardRef}
      className={`absolute left-0 top-0 will-change-transform ${CARD_H} ${CARD_W[review.kind]}`}
      style={{ x, y, z, rotateX, opacity: layout ? 1 : 0 }}
    >
      <ReviewCard review={review} fill />
    </motion.div>
  );
}

export function DiagonalReviewDrift() {
  const reduce = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [layout, setLayout] = useState<Layout | null>(null);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const shift = useTransform(scrollYProgress, (p) => {
    if (!layout) return 0;
    const t = Math.max(0, Math.min(1, (p - HOLD) / (1 - 2 * HOLD)));
    return t * layout.total;
  });

  useIsoLayoutEffect(() => {
    if (reduce) return;
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => setLayout(measure(stage, cardRefs.current));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reduce]);

  // Travel distance plus one stage height for the pinned stage.
  const trackHeight = layout
    ? Math.round(layout.h + layout.total / SPEED / (1 - 2 * HOLD))
    : undefined;

  const head = (
    <div className="text-center">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Figtree:wght@400;500;600&display=swap" />
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/55">
        Northbook · Sample reviews
      </p>
      <h2
        className="mt-5 text-[clamp(36px,6vw,88px)] leading-[0.98] tracking-[-0.01em] text-white"
        style={{ fontFamily: SERIF }}
      >
        Kept by the people
        <br />
        <em>who do the books.</em>
      </h2>
    </div>
  );

  if (reduce) {
    // Keep the ref attached: useScroll above still targets it.
    return (
      <section
        className="w-full px-3 py-3 md:px-5 md:py-5"
        style={{ background: PAGE, fontFamily: SANS, width: "100%", minWidth: 0 }}
      >
        <div
          ref={trackRef}
          className="rounded-[20px] px-5 py-20 md:px-12 md:py-28"
          style={{ background: PANEL }}
        >
          {head}
          <div className="mx-auto mt-14 grid max-w-[1100px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Per-cell container so cq units resolve to the cell width. */}
            {REVIEWS.map((r, i) => (
              <div key={i} style={{ containerType: "inline-size" }}>
                <ReviewCard review={r} fill={false} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Reviews"
      className="w-full px-3 py-3 md:px-5 md:py-5"
      style={{ background: PAGE, fontFamily: SANS, width: "100%", minWidth: 0 }}
    >
      {/* overflow-clip, not hidden: hidden creates a scroll container and
          breaks the sticky stage. */}
      <div className="relative overflow-clip rounded-[20px]" style={{ background: PANEL }}>
        <div className="px-6 pt-10 md:pt-20">{head}</div>
        <div
          ref={trackRef}
          className="relative"
          style={{ height: trackHeight ? `${trackHeight}px` : "520svh" }}
        >
          <div
            ref={stageRef}
            aria-hidden
            className="sticky top-0 h-[100svh] w-full"
            style={{
              containerType: "size",
              perspective: layout ? `${Math.max(1200, layout.w * 1.35)}px` : "1600px",
            }}
          >
            {REVIEWS.map((r, i) => (
              <DriftingCard
                key={i}
                review={r}
                index={i}
                shift={shift}
                layout={layout}
                cardRef={(el) => {
                  cardRefs.current[i] = el;
                }}
              />
            ))}
          </div>
          <ul className="sr-only">
            {REVIEWS.map((r, i) => (
              <li key={i}>
                {r.figure ? `${r.figure}, ${r.figureLabel}. ` : ""}
                {r.quote} {r.name}, {r.role}.
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default DiagonalReviewDrift;