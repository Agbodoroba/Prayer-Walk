import { twMerge } from "tailwind-merge";

/** Joins classes and lets later utilities override earlier ones (e.g. a caller's `h-12` beats a variant's `h-11`). */
export function cn(...classes: Array<string | false | null | undefined>) {
  return twMerge(classes.filter(Boolean).join(" "));
}
