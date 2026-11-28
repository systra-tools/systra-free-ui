"use client";

import { useEffect, useRef, useState } from "react";

/* A footer with a field of dots above it. The pointer pushes them apart, and
   hovering a link in the footer makes them assemble into its word.

   The dots hang off their grid position as if on a spring: whatever pulls them
   away always pulls against that spring, and whatever is let go finds its way
   back by itself. So no return path and no second animation is needed. There
   is one state in which everything moves and one target that changes.

   The word is not built from coordinates but from pixels. The text is written
   once onto an off-screen surface, and wherever there is something, there is a
   target. Any word fits without anyone rebuilding its shape, and the type is
   the same as in the footer.

   Assignment goes by position: both lists sorted by x, then paired in order.
   Without that every dot crosses half the field and the assembly becomes a
   scramble. More dots than places in the word is the normal case; the surplus
   land on the same places and get a small offset, or they sit exactly on top
   of each other and the letters look thinner than they are.

   Drawn on a canvas, not in a thousand elements. Two thousand DOM nodes
   changing position sixty times a second are two thousand style writes per
   frame; here it is one path and one fill.

   What there is not is repulsion between the dots. With two thousand dots that
   would be every one against every other, four million calculations per frame,
   and you would barely see it: the spring and the pointer make the movement.

   Under reduced motion the grid stands still. It is then a structure over the
   footer, not a toy.

   The studio, the names and the addresses are invented. */

const GROUND = "#0b0b0c";
const DOT = "#e8e6e1";

// Grid pitch and dot size in CSS pixels.
const WIDTH = 15;
const SIZE = 1.5;

/* Spring force toward the target, damping, reach and strength of the pointer.
   The reach is deliberately small: a wide field of effect pushes a large hole
   ahead of itself and the dots end up far from the pointer. Kept tight they
   only just give way and stay close beside it.

   How large the hole gets can be calculated rather than guessed. A dot stands
   still when the spring to its place pulls as hard as the pointer pushes, so
   ANKER * d = STOSS * (1 - d / REICHWEITE). With these values d comes out at
   about 41 pixels, just under three grid pitches. The pointer therefore presses
   into the edge instead of pushing an empty surface ahead of it. */
const ANCHOR = 0.055;
const DAMPING = 0.86;
const REACH = 56;
const PUSH = 9;

type Dot = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  zx: number;
  zy: number;
};

const CONTACT = [
  { word: "Instagram", value: "@sandhof.studio", href: "#" },
  { word: "LinkedIn", value: "/sandhof", href: "#" },
  { word: "Email", value: "post@sandhof.studio", href: "#" },
];

const PATHS = [
  { word: "Work", href: "#" },
  { word: "Studio", href: "#" },
  { word: "Journal", href: "#" },
  { word: "Contact", href: "#" },
];

/* Link hover: one dot from the field steps in front of the word and the word
   makes room for it. Same colour and size as the dots above, so the row
   answers in the language of the field while the field spells the word.
   Under reduced motion only the colour changes. */
const LINK_CSS = `
.dff-row { color: rgba(255,255,255,0.72); transition: color .25s ease; }
.dff-label { position: relative; display: inline-block; }
.dff-text { display: inline-block; transition: transform .4s cubic-bezier(.22,1,.36,1); }
.dff-dot { position: absolute; left: 0; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 9999px;
  background: ${DOT}; opacity: 0; transform: translateX(-8px);
  transition: opacity .3s ease, transform .4s cubic-bezier(.22,1,.36,1); }
@media (hover: hover) {
  .dff-row:hover { color: #fff; }
  .dff-row:hover .dff-text { transform: translateX(14px); }
  .dff-row:hover .dff-dot { opacity: 1; transform: translateX(0); }
}
.dff-row:focus-visible { color: #fff; outline: 1px solid rgba(232,230,225,0.6); outline-offset: 4px; }
.dff-row:focus-visible .dff-text { transform: translateX(14px); }
.dff-row:focus-visible .dff-dot { opacity: 1; transform: translateX(0); }
@media (prefers-reduced-motion: reduce) {
  .dff-text, .dff-dot { transition: none; }
  .dff-row:hover .dff-text, .dff-row:focus-visible .dff-text { transform: none; }
  .dff-row:hover .dff-dot, .dff-row:focus-visible .dff-dot { opacity: 0; }
}
`;

function Label({ word }: { word: string }) {
  return (
    <span className="dff-label">
      <span aria-hidden className="dff-dot" />
      <span className="dff-text">{word}</span>
    </span>
  );
}

export function DotFieldFooter() {
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [word, setWord] = useState<string | null>(null);
  const wordRef = useRef<string | null>(null);
  wordRef.current = word;

  useEffect(() => {
    const holder = field.current;
    const c = canvas.current;
    if (!holder || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    let lastWord: string | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = DOT;
      ctx.beginPath();
      for (const p of dots) {
        ctx.moveTo(p.x + SIZE, p.y);
        ctx.arc(p.x, p.y, SIZE, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    /* The word as pixels: write it once onto an off-screen surface and read
       back where something stands. */
    const spots = (text: string) => {
      const help = document.createElement("canvas");
      help.width = Math.max(1, Math.round(width));
      help.height = Math.max(1, Math.round(height));
      const h = help.getContext("2d");
      if (!h) return [];
      const typeface = getComputedStyle(holder).fontFamily;
      let size = Math.round(height * 0.7);
      h.textAlign = "center";
      h.textBaseline = "middle";
      for (let i = 0; i < 14; i++) {
        h.font = `700 ${size}px ${typeface}`;
        if (h.measureText(text).width <= width * 0.86) break;
        size = Math.round(size * 0.9);
      }
      h.fillStyle = "#fff";
      h.fillText(text, width / 2, height / 2);
      const data = h.getImageData(0, 0, help.width, help.height).data;
      const step = Math.max(3, Math.round(WIDTH * 0.42));
      const targets: { x: number; y: number }[] = [];
      for (let y = 0; y < help.height; y += step) {
        for (let x = 0; x < help.width; x += step) {
          if (data[(y * help.width + x) * 4 + 3] > 140) targets.push({ x, y });
        }
      }
      targets.sort((a, b) => a.x - b.x);
      return targets;
    };

    const targetsSet = (text: string | null) => {
      if (!text) {
        for (const p of dots) {
          p.zx = p.hx;
          p.zy = p.hy;
        }
        return;
      }
      const targets = spots(text);
      if (!targets.length) return;
      const row = dots.map((_, i) => i).sort((a, b) => dots[a].hx - dots[b].hx);
      for (let i = 0; i < row.length; i++) {
        const z = targets[Math.floor((i / row.length) * targets.length)];
        const p = dots[row[i]];
        p.zx = z.x + (((i * 37) % 7) - 3) * 0.7;
        p.zy = z.y + (((i * 53) % 7) - 3) * 0.7;
      }
    };

    const build = () => {
      const r = holder.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = `${width}px`;
      c.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const columns = Math.floor(width / WIDTH);
      const lines = Math.floor(height / WIDTH);
      const rimX = (width - (columns - 1) * WIDTH) / 2;
      const rimY = (height - (lines - 1) * WIDTH) / 2;
      dots = [];
      for (let zi = 0; zi < lines; zi++) {
        for (let si = 0; si < columns; si++) {
          const hx = rimX + si * WIDTH;
          const hy = rimY + zi * WIDTH;
          dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, zx: hx, zy: hy });
        }
      }
      lastWord = null;
      targetsSet(wordRef.current);
      lastWord = wordRef.current;
      draw();
    };

    build();
    const observer = new ResizeObserver(build);
    observer.observe(holder);

    if (reduced) {
      return () => observer.disconnect();
    }

    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const distance = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", distance);

    let runs = 0;
    const beat = () => {
      if (wordRef.current !== lastWord) {
        targetsSet(wordRef.current);
        lastWord = wordRef.current;
      }
      const r2 = REACH * REACH;
      for (const p of dots) {
        let ax = (p.zx - p.x) * ANCHOR;
        let ay = (p.zy - p.y) * ANCHOR;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0.5) {
          const d = Math.sqrt(d2);
          const force = ((1 - d / REACH) * PUSH) / d;
          ax += dx * force;
          ay += dy * force;
        }
        p.vx = (p.vx + ax) * DAMPING;
        p.vy = (p.vy + ay) * DAMPING;
        p.x += p.vx;
        p.y += p.vy;
      }
      draw();
      runs = requestAnimationFrame(beat);
    };
    runs = requestAnimationFrame(beat);

    return () => {
      cancelAnimationFrame(runs);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", distance);
    };
  }, []);

  const grab = (w: string) => ({
    onPointerEnter: () => setWord(w),
    onPointerLeave: () => setWord(null),
    onFocus: () => setWord(w),
    onBlur: () => setWord(null),
  });

  return (
    <footer
      className="w-full px-5 pt-10 pb-10 md:px-10 md:pt-14"
      style={{ backgroundColor: GROUND }}
    >
      <style>{LINK_CSS}</style>
      <div className="mx-auto w-full max-w-[1180px]">
        <div
          ref={field}
          className="relative h-[180px] w-full font-sans md:h-[240px]"
          aria-hidden
        >
          <canvas ref={canvas} className="block h-full w-full" />
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 md:mt-24 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="font-sans text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.02em] text-white">
              Contact
            </h2>
            <div className="mt-6 flex flex-col">
              {CONTACT.map((k) => (
                <a
                  key={k.word}
                  href={k.href}
                  {...grab(k.word)}
                  className="dff-row flex items-baseline justify-between gap-6 border-t border-white/12 py-3.5 font-sans text-[15px] no-underline"
                >
                  <Label word={k.word} />
                  <span className="text-white/45">{k.value}</span>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-sans text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.02em] text-white">
              Navigation
            </h2>
            <div className="mt-6 flex flex-col">
              {PATHS.map((w) => (
                <a
                  key={w.word}
                  href={w.href}
                  {...grab(w.word)}
                  className="dff-row group flex items-baseline justify-between gap-6 border-t border-white/12 py-3.5 font-sans text-[15px] no-underline"
                >
                  <Label word={w.word} />
                  <span className="font-kicker text-[11px] text-white/40 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    &#8599;
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-1 md:mt-20">
          <span className="font-kicker text-[10px] tracking-[0.16em] text-white/45 uppercase">
            Sandhof Studio, Ghent
          </span>
          <span className="font-kicker text-[10px] tracking-[0.16em] text-white/50 uppercase">
            Open for two projects in spring
          </span>
        </div>
      </div>
    </footer>
  );
}

export default DotFieldFooter;