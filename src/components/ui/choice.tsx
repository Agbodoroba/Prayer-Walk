import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface ChipProps extends ComponentProps<"button"> {
  selected?: boolean;
  /** "day" is the reminder-day style; "default" is used for theme/category suggestions. */
  variant?: "default" | "day";
}

const chipVariants = {
  default: {
    base: "font-medium",
    on: "bg-ink text-white",
    off: "bg-layer-1 text-text-primary hover:bg-layer-2",
  },
  // Reminder days: selected vs unselected is carried by fill (#e8f3ff vs #f5f7fa) plus blue text;
  // aria-pressed conveys state to assistive tech. accent-strong on #e8f3ff is 6.3:1 (passes AA).
  day: {
    base: "font-normal",
    on: "bg-ink-bg text-accent-strong",
    off: "bg-[#f5f7fa] text-text-primary hover:bg-[#e9edf2]",
  },
} as const;

/** Pill used for suggestions and multi-select (e.g. reminder days). */
export function Chip({ selected, variant = "default", className, type = "button", ...props }: ChipProps) {
  const v = chipVariants[variant];
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors",
        v.base,
        selected ? v.on : v.off,
        className,
      )}
      {...props}
    />
  );
}

interface OptionCardProps {
  selected: boolean;
  onSelect: () => void;
  title: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
  name: string;
  value: string;
}

/** Large radio-style card, as used by Mindvalley and Ten Percent Happier onboarding. */
export function OptionCard({ selected, onSelect, title, description, trailing, name, value }: OptionCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-[20px] border-2 bg-surface px-4 py-4 shadow-[var(--shadow-soft)] transition-colors",
        selected ? "border-ink" : "border-transparent hover:border-layer-2",
      )}
    >
      <input type="radio" className="sr-only" name={name} value={value} checked={selected} onChange={onSelect} />
      <span className="flex-1">
        <span className="block text-base font-semibold text-text-primary">{title}</span>
        {description ? <span className="mt-0.5 block text-sm text-text-secondary">{description}</span> : null}
      </span>
      {trailing}
      <span
        aria-hidden
        className={cn(
          "flex size-6 items-center justify-center rounded-full border-2 transition-colors",
          selected ? "border-lime bg-lime text-white" : "border-layer-2 bg-surface",
        )}
      >
        {selected ? <Check className="size-3.5" strokeWidth={3} /> : null}
      </span>
    </label>
  );
}

interface SegmentedProps<T extends string | number> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string | number>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-full bg-layer-1 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 flex-1 rounded-full text-sm font-medium transition-colors",
            o.value === value ? "bg-ink text-white" : "text-text-secondary hover:text-text-primary",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
