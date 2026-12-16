"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Zoe } from "./zoe";

/**
 * Quick action tile: white card, illustration that says what it does, and a
 * tinted round button as the tap affordance (Tolan journey cards, Monzo tiles).
 * Tint, not solid: the screen's one solid accent belongs to its primary CTA.
 */
function CardBody({ art, title, hint, action }: { art: ReactNode; title: string; hint: string; action: "add" | "go" }) {
  const Icon = action === "add" ? Plus : ArrowRight;
  return (
    <>
      <div className="relative h-24 overflow-hidden rounded-[16px]">{art}</div>
      <div className="mt-3 flex items-end justify-between gap-2 px-1 pb-1">
        <span className="min-w-0">
          <span className="block truncate text-[16px] leading-tight font-extrabold text-ink">{title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-text-secondary">{hint}</span>
        </span>
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-bg text-accent transition-[transform,background-color,color] group-hover:bg-accent group-hover:text-white group-active:scale-90"
        >
          <Icon className="size-4" strokeWidth={2.5} />
        </span>
      </div>
    </>
  );
}

const cardClass =
  "group flex flex-col rounded-[22px] bg-surface p-2 text-left shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] active:scale-[0.98]";

export function ActionCardLink(props: { href: string; art: ReactNode; title: string; hint: string; action: "add" | "go" }) {
  const { href, ...body } = props;
  return (
    <Link href={href} className={cardClass}>
      <CardBody {...body} />
    </Link>
  );
}

export function ActionCardButton(props: { onClick: () => void; art: ReactNode; title: string; hint: string; action: "add" | "go" }) {
  const { onClick, ...body } = props;
  return (
    <button type="button" onClick={onClick} className={cardClass}>
      <CardBody {...body} />
    </button>
  );
}

/** A note bubble being written in: "your own words". */
export function WriteArt() {
  return (
    <div className="absolute inset-0 bg-[#fff4d6]">
      <svg viewBox="0 0 160 96" className="absolute inset-0 h-full w-full" aria-hidden>
        <g transform="translate(26 14)">
          <rect x="0" y="0" width="92" height="58" rx="14" fill="#fff" />
          <path d="M18 58 L14 72 L32 58 Z" fill="#fff" />
          <rect x="14" y="15" width="52" height="5" rx="2.5" fill="var(--ink)" opacity="0.85" />
          <rect x="14" y="27" width="64" height="5" rx="2.5" fill="var(--ink)" opacity="0.25" />
          <rect x="14" y="39" width="38" height="5" rx="2.5" fill="var(--ink)" opacity="0.25" />
        </g>
        {/* pencil */}
        <g transform="translate(112 40) rotate(38)">
          <rect x="0" y="0" width="12" height="44" rx="3" fill="var(--sun)" />
          <rect x="0" y="0" width="12" height="8" rx="3" fill="var(--pink)" />
          <path d="M0 44 L6 56 L12 44 Z" fill="#f3d9a6" />
          <path d="M4.5 51 L6 56 L7.5 51 Z" fill="var(--ink)" />
        </g>
        <path d="M18 18 l3 -7 l3 7 l-3 7 z" fill="var(--sun)" />
        <circle cx="140" cy="18" r="3" fill="var(--pink)" />
      </svg>
    </div>
  );
}

/** Zoe in the sky, mid-thought: "Zoe picks for you". */
export function ZoePicksArt() {
  return (
    <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--sky-top), var(--sky-bottom))" }}>
      <svg viewBox="0 0 160 96" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-8 w-full" aria-hidden>
        <path d="M0 60 C40 40 90 44 160 58 V96 H0Z" fill="var(--grass)" />
      </svg>
      <div className="absolute right-4 -bottom-1">
        <Zoe mood="thinking" size={56} />
      </div>
      <span
        aria-hidden
        className={cn(
          "absolute top-4 left-3 rounded-[12px] rounded-br-[4px] bg-surface px-2.5 py-1 font-serif text-sm whitespace-nowrap text-ink shadow-[var(--shadow-soft)]",
        )}
      >
        Hmm…
      </span>
    </div>
  );
}
