import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Library,
  Layers,
  ListChecks,
  CalendarClock,
  BarChart3,
  Sparkles,
  Settings,
} from "lucide-react";
import clsx from "clsx";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/materials", label: "Materials", icon: Library },
  { to: "/flashcards", label: "Flashcards", icon: Layers },
  { to: "/quiz", label: "Quizzes", icon: ListChecks },
  { to: "/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-black/5 bg-white px-4 py-6 lg:flex">
      <div className="flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-[0_6px_16px_-4px_rgba(91,47,214,0.6)]">
          <Sparkles size={18} />
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-extrabold tracking-tight text-ink">StudyAI</p>
          <p className="text-[11px] font-medium text-ink-soft">learning companion</p>
        </div>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-soft hover:bg-black/[0.04] hover:text-ink"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? "text-brand-600" : "text-ink-soft group-hover:text-ink"} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            clsx(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
              isActive ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-black/[0.04] hover:text-ink"
            )
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>
        <div className="rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
          <p className="text-xs font-semibold text-brand-100">Group Project</p>
          <p className="mt-1 text-[11px] text-brand-100/80">LastMile · Generative AI Developer</p>
        </div>
      </div>
    </aside>
  );
}
