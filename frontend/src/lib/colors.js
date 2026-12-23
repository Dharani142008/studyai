export const SUBJECT_STYLES = {
  brand: {
    chip: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200",
    bar: "bg-brand-500",
    dot: "bg-brand-500",
    soft: "bg-brand-50",
    text: "text-brand-600",
  },
  sun: {
    chip: "bg-sun-400/10 text-sun-500 ring-1 ring-inset ring-sun-400/30",
    bar: "bg-sun-400",
    dot: "bg-sun-400",
    soft: "bg-sun-400/10",
    text: "text-sun-500",
  },
  mint: {
    chip: "bg-mint-400/10 text-mint-500 ring-1 ring-inset ring-mint-400/30",
    bar: "bg-mint-500",
    dot: "bg-mint-500",
    soft: "bg-mint-400/10",
    text: "text-mint-500",
  },
  coral: {
    chip: "bg-coral-400/10 text-coral-500 ring-1 ring-inset ring-coral-400/30",
    bar: "bg-coral-500",
    dot: "bg-coral-500",
    soft: "bg-coral-400/10",
    text: "text-coral-500",
  },
};

export function subjectStyle(colorKey) {
  return SUBJECT_STYLES[colorKey] || SUBJECT_STYLES.brand;
}

export function masteryTone(value) {
  if (value >= 75) return { text: "text-mint-500", bar: "bg-mint-500" };
  if (value >= 50) return { text: "text-sun-500", bar: "bg-sun-400" };
  return { text: "text-coral-500", bar: "bg-coral-500" };
}
