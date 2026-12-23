import { NavLink } from "react-router-dom";
import { LayoutDashboard, Library, Layers, ListChecks, BarChart3 } from "lucide-react";
import clsx from "clsx";

const NAV = [
  { to: "/", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/materials", label: "Materials", icon: Library },
  { to: "/flashcards", label: "Cards", icon: Layers },
  { to: "/quiz", label: "Quiz", icon: ListChecks },
  { to: "/analytics", label: "Stats", icon: BarChart3 },
];

export default function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex items-stretch justify-around border-t border-black/5 bg-white/95 px-2 py-1.5 backdrop-blur lg:hidden">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            clsx(
              "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-semibold",
              isActive ? "text-brand-600" : "text-ink-soft"
            )
          }
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
