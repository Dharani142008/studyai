import { useEffect, useRef, useState } from "react";
import { Flame, Search, Plus, Settings as SettingsIcon, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { logout } from "../../lib/auth";
import { Button } from "../ui/Primitives";

function initialsOf(name) {
  if (!name) return "ST";
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Topbar({ title, subtitle }) {
  const { data } = useApi(() => api.me(), []);
  const user = data?.user;
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function handleSearch(e) {
    if (e.key !== "Enter") return;
    const q = query.trim();
    navigate(q ? `/materials?search=${encodeURIComponent(q)}` : "/materials");
  }

  async function handleSignOut() {
    setMenuOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-black/5 bg-[#f6f5fb]/80 px-6 py-5 backdrop-blur lg:px-10">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-ink lg:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-ink-soft sm:flex">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearch}
            placeholder="Search materials, topics…"
            className="w-40 bg-transparent outline-none placeholder:text-ink-soft/70 lg:w-56"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-sun-400/10 px-3 py-2 text-sm font-bold text-sun-500">
          <Flame size={16} />
          {user?.streakDays ?? 0}
        </div>

        <Link to="/materials?upload=1">
          <Button size="md" className="hidden sm:inline-flex">
            <Plus size={16} />
            Upload material
          </Button>
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white"
          >
            {initialsOf(user?.name)}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-12 w-56 rounded-xl border border-black/10 bg-white p-2 shadow-[var(--shadow-lift)]">
              <div className="px-3 py-2">
                <p className="truncate text-sm font-bold text-ink">{user?.name || "Student"}</p>
                <p className="truncate text-xs text-ink-soft">{user?.email || ""}</p>
              </div>
              <div className="my-1 border-t border-black/5" />
              <Link
                to="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-black/[0.04]"
              >
                <SettingsIcon size={15} /> Settings
              </Link>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-coral-500 hover:bg-coral-400/10"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
