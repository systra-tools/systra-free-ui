"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

type QA = { q: string; a: string };
type Category = { id: string; label: string; items: QA[] };

const categories: Category[] = [
  {
    id: "general",
    label: "General",
    items: [
      {
        q: "What does Studio Haldern actually do?",
        a: "Haldern is an independent consultancy studio for brand strategy and organizational development. We guide teams from the first idea to the finished result.",
      },
      {
        q: "Where does your team work?",
        a: "Our core team sits in an old-building office in Leipzig. But we run projects location-independently across Europe, on site as well as remotely.",
      },
      {
        q: "How big is Haldern?",
        a: "We are a fixed core team of nine people and bring in experienced specialists from our network depending on the project.",
      },
      {
        q: "Which industries do you work with?",
        a: "From culture to retail to young industry. We care less about the industry than about whether we can move something meaningful together.",
      },
      {
        q: "How does the first contact work?",
        a: "It starts with a no-obligation conversation. After that we sketch out a rough roadmap that we sharpen together with you step by step.",
      },
    ],
  },
  {
    id: "support",
    label: "Customer service",
    items: [
      {
        q: "How quickly do I get a reply?",
        a: "As a rule, someone from the team gets back to you within one business day. On running projects the paths are much shorter still.",
      },
      {
        q: "Do I have fixed contacts?",
        a: "Yes. Every project has two dedicated contacts, so you never hit a dead end and agreements don't get lost.",
      },
      {
        q: "Can I schedule meetings in the evening too?",
        a: "For running projects we work around your rhythm. Individual evening slots are no problem by arrangement.",
      },
      {
        q: "What happens if I don't like a result?",
        a: "Then we talk about it openly. We deliberately plan rounds for feedback and keep refining until the result really holds up.",
      },
      {
        q: "Do you support us after the project ends?",
        a: "On request we accompany you with regular conversations over several months, so the results last in daily practice.",
      },
      {
        q: "How do I best reach you?",
        a: "Preferably by email or through the short form on our site. For urgent cases we set fixed phone hours.",
      },
    ],
  },
  {
    id: "product",
    label: "Product",
    items: [
      {
        q: "What services do you offer?",
        a: "We work in three fields: brand strategy, process consulting and guiding change. Most of the time these fields interlock.",
      },
      {
        q: "Do you work with fixed packages or individually?",
        a: "Both are possible. For clearly defined questions there are compact formats, larger projects we plan step by step together.",
      },
      {
        q: "How long does a typical project take?",
        a: "Short formats span a few weeks, comprehensive engagements run over several months. We set the scope together in advance.",
      },
      {
        q: "Do I get concrete results in the end?",
        a: "Yes. Instead of thick slide decks we hand over clear recommendations that your team can apply the very next day.",
      },
      {
        q: "Can I expand the collaboration later?",
        a: "Of course. Many clients start small and build out the collaboration once the first steps take hold.",
      },
      {
        q: "Do you adapt your methods to our team?",
        a: "Always. We bring proven tools, but shape them to fit your culture and your pace.",
      },
    ],
  },
];

export function FaqTabbedSection() {
  const reduce = useReducedMotion();
  const [activeId, setActiveId] = useState(categories[0].id);
  const [open, setOpen] = useState<number | null>(null);
  const baseId = useId();

  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
  };
  const item = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
  };
  const list = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease } },
  };
  const row = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
  };

  function selectTab(id: string) {
    if (id === activeId) return;
    setActiveId(id);
    setOpen(null);
  }

  return (
    <section className="w-full rounded-3xl bg-[#eceae4] px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-3xl">
        {/* Header + tabs */}
        <motion.div
          variants={reduce ? undefined : container}
          initial={reduce ? false : "hidden"}
          whileInView={reduce ? undefined : "show"}
          viewport={{ once: true, margin: "-60px" }}
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <motion.span
              variants={reduce ? undefined : item}
              className="inline-flex items-center rounded-[5px] bg-white px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500 ring-1 ring-black/5"
            >
              FAQ
            </motion.span>
            <motion.h2
              variants={reduce ? undefined : item}
              className="font-serif text-4xl leading-[1.05] text-neutral-800 md:text-6xl"
            >
              Answers to common questions
            </motion.h2>
            <motion.p
              variants={reduce ? undefined : item}
              className="font-sans text-sm text-neutral-500 md:text-base"
            >
              We clear up your open questions
            </motion.p>
          </div>

          <motion.div variants={reduce ? undefined : item} className="mt-9 flex justify-center">
            <div className="inline-flex max-w-full gap-1 rounded-lg bg-white p-1 ring-1 ring-black/5">
              {categories.map((c) => {
                const isActive = c.id === activeId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectTab(c.id)}
                    aria-pressed={isActive}
                    className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 font-sans text-[13px] transition-colors md:px-6 md:text-sm ${
                      isActive ? "text-white" : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${baseId}-pill`}
                        className="absolute inset-0 rounded-lg bg-neutral-900"
                        transition={
                          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                        }
                      />
                    )}
                    <span className="relative z-10">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* Accordion */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              variants={reduce ? undefined : list}
              initial={reduce ? false : "hidden"}
              whileInView={reduce ? undefined : "show"}
              exit={reduce ? undefined : "exit"}
              viewport={{ once: true, margin: "-40px" }}
              className="flex flex-col gap-3"
            >
              {active.items.map((qa, i) => {
                const isOpen = open === i;
                const panelId = `${baseId}-${active.id}-panel-${i}`;
                const triggerId = `${baseId}-${active.id}-trigger-${i}`;
                return (
                  <motion.div
                    key={i}
                    variants={reduce ? undefined : row}
                    className="rounded-2xl bg-white/60 ring-1 ring-black/5 backdrop-blur-sm"
                  >
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left md:px-6"
                    >
                      <span className="font-sans text-[15px] text-neutral-800 md:text-base">
                        {qa.q}
                      </span>
                      <motion.span
                        aria-hidden
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.3, ease }}
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors ${
                          isOpen ? "bg-neutral-900 text-white" : "bg-neutral-900/5 text-neutral-700"
                        }`}
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.75} />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0.25 : 0.45, ease }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 font-sans text-sm leading-relaxed text-neutral-500 md:px-6">
                            {qa.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}