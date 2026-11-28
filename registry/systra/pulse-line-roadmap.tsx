"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

/* A process told along one line down the middle of the page.

   The heading stays at the top while the steps scroll up beneath it and fade
   out under its lower edge, so the question stays in view while the answer
   is read. The line is a row of grey dots until the reader gets there: a
   blue stroke grows down it with the scroll, and each step switches on the
   moment the stroke reaches its point, which is also the moment its card
   arrives from the line's side.

   The empty half of every row holds the one thing a timeline is for: when.
   It is set large and stays grey until its step is reached, so the column of
   dates reads as a schedule that fills in as you go.

   Ink carries everything; blue only marks what has been reached. The line
   ends in a point and a single action, because the only sensible thing to
   do after reading a process is to start it. */

type Step = {
  title: string;
  text: string;
  time: string;
  detail: string;
  output: string;
};

const STEPS: readonly Step[] = [
  {
    title: "Intro call",
    text: "We go through your goals, your deadline and what already exists. You get a fixed price two days later.",
    time: "Day 1",
    detail: "Video call, 40 min",
    output: "Fixed quote",
  },
  {
    title: "Research",
    text: "We interview five of your customers and audit the current site. Then we agree on one direction together.",
    time: "Week 1",
    detail: "5 interviews",
    output: "Direction paper, 6 pages",
  },
  {
    title: "Design",
    text: "Screens in weekly rounds. Every round is reviewed with you on Thursday before the next one starts.",
    time: "Weeks 2 to 4",
    detail: "3 review rounds",
    output: "Clickable prototype",
  },
  {
    title: "Handover",
    text: "Final design files, a written style guide and a recorded walkthrough for your developers.",
    time: "Week 5",
    detail: "1 handover session",
    output: "Files and style guide",
  },
];

const HEAD = [
  ["Five", "weeks", "from"],
  ["first", "call", "to", "final", "files."],
] as const;

const SOFT = [0.22, 1, 0.36, 1] as const;

/* The point where the stroke meets the page: a third of the way up from the
   bottom of the window, low enough that a step switches on while there is
   still room above it to read. */
const MARK = "0px 0px -34% 0px";

const STYLES = `
.pulse-roadmap {
  --pl-ground: #f3f4f6;
  --pl-card: #ffffff;
  --pl-ink: #0f1115;
  --pl-muted: #5b606b;
  --pl-quiet: #b4b8c0;
  --pl-dots: #c3c7ce;
  --pl-accent: #2448f5;
  position: relative;
  overflow: clip;
  /* Room under the end point, so it can reach the height where the stroke
     meets the page even when nothing follows the section. */
  padding-bottom: max(120px, 24vh);
  background: var(--pl-ground);
  color: var(--pl-ink);
  font-family: "Archivo", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.pulse-roadmap *, .pulse-roadmap *::before, .pulse-roadmap *::after { box-sizing: border-box; }
.pulse-roadmap .pl-mono {
  font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.pulse-roadmap .pl-head {
  position: sticky;
  top: 0;
  z-index: 3;
  padding: clamp(56px, 8vh, 96px) 24px 28px;
  background: var(--pl-ground);
  text-align: center;
}
/* The steps fade out as they pass under the heading instead of being cut
   off by its edge. */
.pulse-roadmap .pl-head::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 88px;
  background: linear-gradient(180deg, var(--pl-ground), rgba(243, 244, 246, 0));
  pointer-events: none;
}
.pulse-roadmap .pl-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 20px;
  color: var(--pl-muted);
}
.pulse-roadmap .pl-kicker i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--pl-accent);
}
.pulse-roadmap h2 {
  margin: 0;
  font-size: clamp(36px, 4.2vw, 60px);
  font-weight: 600;
  font-stretch: 92%;
  line-height: 1;
  letter-spacing: -0.04em;
}
.pulse-roadmap h2 .pl-row { display: block; }
.pulse-roadmap h2 .pl-mask {
  display: inline-block;
  overflow: clip;
  padding-bottom: 0.1em;
  margin-bottom: -0.1em;
  vertical-align: top;
}
.pulse-roadmap h2 .pl-word { display: inline-block; }

.pulse-roadmap .pl-travel {
  position: relative;
  z-index: 1;
  max-width: 1160px;
  margin: clamp(48px, 9vh, 104px) auto 0;
  padding: 0 24px;
}
.pulse-roadmap .pl-line {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 6px;
  width: 2px;
  translate: -50% 0;
  background: radial-gradient(circle, var(--pl-dots) 0.9px, transparent 1.2px) center top / 2px 7px repeat-y;
}
.pulse-roadmap .pl-stroke {
  position: absolute;
  inset: 0;
  background: var(--pl-accent);
  transform-origin: 50% 0;
}
.pulse-roadmap .pl-tip {
  position: absolute;
  left: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: var(--pl-accent);
}

.pulse-roadmap .pl-steps { position: relative; margin: 0; padding: 0; list-style: none; }
.pulse-roadmap .pl-step {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 72px minmax(0, 1fr);
  align-items: center;
  min-height: clamp(280px, 38vh, 360px);
}
.pulse-roadmap .pl-point {
  grid-column: 2;
  grid-row: 1;
  justify-self: center;
  position: relative;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--pl-ground);
  border: 2px solid var(--pl-dots);
  /* A ring in the ground colour keeps the dots of the line off the point. */
  outline: 5px solid var(--pl-ground);
  transition: border-color 0.45s ease, background 0.45s ease;
}
.pulse-roadmap .pl-step[data-on="true"] .pl-point {
  background: var(--pl-accent);
  border-color: var(--pl-accent);
}

.pulse-roadmap .pl-when { grid-row: 1; display: grid; gap: 10px; }
.pulse-roadmap .pl-time {
  font-size: clamp(30px, 3vw, 46px);
  font-weight: 500;
  font-stretch: 92%;
  line-height: 1;
  letter-spacing: -0.035em;
  color: var(--pl-quiet);
  transition: color 0.5s ease;
}
.pulse-roadmap .pl-detail { color: var(--pl-quiet); transition: color 0.5s ease; }
.pulse-roadmap .pl-step[data-on="true"] .pl-time { color: var(--pl-ink); }
.pulse-roadmap .pl-step[data-on="true"] .pl-detail { color: var(--pl-muted); }

.pulse-roadmap .pl-card-frame { grid-row: 1; width: min(100%, 440px); }
.pulse-roadmap .pl-right .pl-when { grid-column: 1; justify-self: end; text-align: right; padding-right: 28px; }
.pulse-roadmap .pl-right .pl-card-frame { grid-column: 3; justify-self: start; margin-left: 28px; }
.pulse-roadmap .pl-left .pl-when { grid-column: 3; justify-self: start; padding-left: 28px; }
.pulse-roadmap .pl-left .pl-card-frame { grid-column: 1; justify-self: end; margin-right: 28px; }

.pulse-roadmap .pl-card {
  padding: 28px 28px 24px;
  border-radius: 14px;
  background: var(--pl-card);
}
.pulse-roadmap .pl-card-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.pulse-roadmap .pl-num { color: var(--pl-quiet); transition: color 0.5s ease; }
.pulse-roadmap .pl-step[data-on="true"] .pl-num { color: var(--pl-accent); }
.pulse-roadmap .pl-card h3 {
  margin: 0;
  font-size: 26px;
  font-weight: 600;
  font-stretch: 92%;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.pulse-roadmap .pl-card p {
  margin: 12px 0 0;
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--pl-muted);
}
.pulse-roadmap .pl-output {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding: 11px 14px;
  border-radius: 8px;
  background: var(--pl-ground);
  font-size: 14px;
  font-weight: 500;
}
.pulse-roadmap .pl-output span:first-child { color: var(--pl-muted); }

.pulse-roadmap .pl-end-point {
  position: relative;
  display: block;
  width: 13px;
  height: 13px;
  margin: 0 auto;
  border-radius: 50%;
  border: 2px solid var(--pl-dots);
  background: var(--pl-ground);
  transition: background 0.45s ease, border-color 0.45s ease;
}
.pulse-roadmap .pl-end-point[data-on="true"] {
  background: var(--pl-accent);
  border-color: var(--pl-accent);
}
.pulse-roadmap .pl-end-copy {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
  gap: 14px;
  margin-top: 32px;
  padding: 0 24px;
  text-align: center;
}
.pulse-roadmap .pl-cta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 20px 0 22px;
  border-radius: 8px;
  background: var(--pl-ink);
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.25s ease;
}
.pulse-roadmap .pl-cta:hover { background: var(--pl-accent); }
.pulse-roadmap .pl-cta svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
.pulse-roadmap .pl-cta:hover svg { transform: translateX(3px); }
.pulse-roadmap .pl-cta:focus-visible { outline: 2px solid var(--pl-accent); outline-offset: 3px; }
.pulse-roadmap .pl-note { color: var(--pl-muted); }

@media (max-width: 767px) {
  .pulse-roadmap .pl-head { position: static; text-align: left; padding: 64px 20px 4px; }
  .pulse-roadmap .pl-head::after { display: none; }
  .pulse-roadmap h2 { font-size: 38px; }
  .pulse-roadmap .pl-travel { padding: 0 20px; margin-top: 40px; }
  .pulse-roadmap .pl-line { left: 25.5px; top: 12px; translate: none; }
  .pulse-roadmap .pl-step {
    grid-template-columns: 34px minmax(0, 1fr);
    grid-template-rows: auto auto;
    align-items: start;
    row-gap: 14px;
    min-height: 0;
    padding: 0 0 40px;
  }
  .pulse-roadmap .pl-point { grid-column: 1; grid-row: 1; justify-self: start; margin: 6px 0 0; }
  .pulse-roadmap .pl-right .pl-when,
  .pulse-roadmap .pl-left .pl-when {
    grid-column: 2; grid-row: 1; justify-self: start; text-align: left; padding: 0;
    display: flex; align-items: baseline; gap: 12px;
  }
  .pulse-roadmap .pl-time { font-size: 24px; }
  .pulse-roadmap .pl-right .pl-card-frame,
  .pulse-roadmap .pl-left .pl-card-frame { grid-column: 2; grid-row: 2; justify-self: stretch; width: 100%; margin: 0; }
  .pulse-roadmap .pl-card { padding: 22px 20px 20px; }
  .pulse-roadmap .pl-card h3 { font-size: 22px; }
  .pulse-roadmap .pl-card p { font-size: 15px; }
  .pulse-roadmap .pl-end-point { margin: 0; }
  .pulse-roadmap .pl-end-copy { justify-items: start; text-align: left; padding: 0 20px 0 54px; margin-top: 20px; }
}

@media (prefers-reduced-motion: reduce) {
  .pulse-roadmap .pl-point,
  .pulse-roadmap .pl-end-point,
  .pulse-roadmap .pl-time,
  .pulse-roadmap .pl-detail,
  .pulse-roadmap .pl-num,
  .pulse-roadmap .pl-cta svg { transition: none; }
}
`;

function StepRow({ step, index, calm }: { step: Step; index: number; calm: boolean }) {
  const point = useRef<HTMLSpanElement>(null);
  const reached = useInView(point, { margin: MARK });
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (reached) setSeen(true);
  }, [reached]);
  // Even steps sit right of the line, odd ones left; the card slides in
  // from the line's side so it reads as coming off the line.
  const right = index % 2 === 0;
  const shown = calm || seen;
  return (
    <li className={`pl-step ${right ? "pl-right" : "pl-left"}`} data-on={calm || reached}>
      <div className="pl-when">
        <span className="pl-time">{step.time}</span>
        <span className="pl-detail pl-mono">{step.detail}</span>
      </div>
      <span className="pl-point" ref={point} aria-hidden />
      <motion.div
        className="pl-card-frame"
        initial={false}
        animate={shown ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: right ? -24 : 24, y: 12 }}
        transition={{ duration: calm ? 0 : 0.75, ease: SOFT }}
      >
        <article className="pl-card">
          <div className="pl-card-top">
            <h3>{step.title}</h3>
            <span className="pl-num pl-mono">{String(index + 1).padStart(2, "0")}</span>
          </div>
          <p>{step.text}</p>
          <div className="pl-output">
            <span>You get</span>
            <span>{step.output}</span>
          </div>
        </article>
      </motion.div>
    </li>
  );
}

export function PulseLineRoadmap() {
  const calm = useReducedMotion() ?? false;
  const titleId = `pl-title-${useId().replace(/:/g, "")}`;
  const end = useRef<HTMLSpanElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const headShown = useInView(head, { once: true, margin: "0px 0px -10% 0px" });
  const atEnd = useInView(end, { margin: MARK });
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (atEnd) setArrived(true);
  }, [atEnd]);

  // Progress of the stroke: 0 when the top of the line reaches the marker
  // height in the window, 1 when its end does.
  const line = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ["start 66%", "end 66%"] });
  const tip = useTransform(scrollYProgress, (v) => `${(v * 100).toFixed(2)}%`);
  const tipVisible = useTransform(scrollYProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  let wordNumber = 0;
  return (
    <section className="pulse-roadmap" aria-labelledby={titleId}>
      <style>{STYLES}</style>

      <div className="pl-head">
        <p className="pl-kicker pl-mono">
          <i aria-hidden />
          How a project runs
        </p>
        <h2 id={titleId} ref={head} aria-label={HEAD.map((r) => r.join(" ")).join(" ")}>
          {HEAD.map((row, r) => (
            <span className="pl-row" key={r} aria-hidden>
              {row.map((word, w) => {
                const n = wordNumber++;
                return (
                  <span key={w}>
                    <span className="pl-mask">
                      <motion.span
                        className="pl-word"
                        initial={false}
                        animate={calm || headShown ? { y: "0%" } : { y: "105%" }}
                        transition={{
                          duration: calm ? 0 : 0.9,
                          delay: calm ? 0 : n * 0.045,
                          ease: SOFT,
                        }}
                      >
                        {word}
                      </motion.span>
                    </span>
                    {w < row.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </span>
          ))}
        </h2>
      </div>

      <div className="pl-travel">
        <div className="pl-line" ref={line} aria-hidden>
          <motion.div
            className="pl-stroke"
            style={calm ? undefined : { scaleY: scrollYProgress }}
          />
          {!calm && <motion.span className="pl-tip" style={{ top: tip, opacity: tipVisible }} />}
        </div>

        <ol className="pl-steps">
          {STEPS.map((s, i) => (
            <StepRow key={s.title} step={s} index={i} calm={calm} />
          ))}
        </ol>

        <span className="pl-end-point" ref={end} data-on={calm || arrived} aria-hidden />
      </div>

      <motion.div
        className="pl-end-copy"
        initial={false}
        animate={calm || arrived ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: calm ? 0 : 0.7, ease: SOFT }}
      >
        <a className="pl-cta" href="#">
          Book the intro call
          <ArrowRight size={17} strokeWidth={1.8} aria-hidden />
        </a>
        <span className="pl-note pl-mono">Next start: week of 12 January</span>
      </motion.div>
    </section>
  );
}