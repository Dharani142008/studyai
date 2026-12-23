import clsx from "clsx";
import { Loader2, AlertTriangle } from "lucide-react";

export function Card({ className, children, ...rest }) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-black/5 bg-white shadow-[var(--shadow-soft)]",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Button({ variant = "primary", size = "md", className, children, ...rest }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";
  const sizes = {
    sm: "text-sm px-3 py-1.5",
    md: "text-sm px-4 py-2.5",
    lg: "text-base px-5 py-3",
  };
  const variants = {
    primary:
      "bg-brand-600 text-white shadow-[0_8px_20px_-8px_rgba(91,47,214,0.6)] hover:bg-brand-700",
    secondary:
      "bg-brand-50 text-brand-700 hover:bg-brand-100",
    ghost: "text-ink-soft hover:bg-black/5",
    outline: "border border-black/10 text-ink hover:bg-black/5 bg-white",
    danger: "bg-coral-500 text-white hover:bg-coral-500/90",
  };
  return (
    <button className={clsx(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

export function Badge({ className, children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-black/[0.04] text-ink-soft",
    brand: "bg-brand-50 text-brand-700",
    mint: "bg-mint-400/10 text-mint-500",
    sun: "bg-sun-400/10 text-sun-500",
    coral: "bg-coral-400/10 text-coral-500",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ value, className, barClassName }) {
  return (
    <div className={clsx("h-2 w-full overflow-hidden rounded-full bg-black/[0.06]", className)}>
      <div
        className={clsx("h-full rounded-full transition-all duration-700", barClassName || "bg-brand-500")}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function ProgressRing({ value, size = 56, strokeWidth = 6, colorClass = "text-brand-500", trackClass = "text-black/[0.06]" }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
        className={trackClass}
        stroke="currentColor"
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
        className={colorClass}
        stroke="currentColor"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}

export function IconBadge({ icon: Icon, className, size = 40 }) {
  return (
    <div
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-xl",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.5} strokeWidth={2.1} />
    </div>
  );
}

export function PageLoading({ label = "Loading…" }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-ink-soft">
      <Loader2 size={26} className="animate-spin text-brand-500" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-coral-400/30 bg-coral-400/10 px-6 py-10 text-center">
      <AlertTriangle size={22} className="text-coral-500" />
      <div>
        <p className="font-semibold text-ink">Couldn't reach the backend</p>
        <p className="mt-1 text-sm text-ink-soft">{message || "Check that the Flask API is running on port 5050."}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-black/10 px-6 py-14 text-center">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
          <Icon size={26} />
        </div>
      )}
      <div>
        <p className="font-semibold text-ink">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}
