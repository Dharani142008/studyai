import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Moon, Target, GraduationCap, LogOut, Check } from "lucide-react";
import Topbar from "../components/layout/Topbar";
import { Card, Button, PageLoading } from "../components/ui/Primitives";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";
import { logout } from "../lib/auth";

function initialsOf(name) {
  if (!name) return "ST";
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export default function Settings() {
  const navigate = useNavigate();
  const { data, loading, setData } = useApi(() => api.me(), []);
  const user = data?.user;
  const [goal, setGoal] = useState(480);
  const [darkMode, setDarkMode] = useState(false);
  const [examLabel, setExamLabel] = useState("");
  const [examDate, setExamDate] = useState("");
  const [savingExam, setSavingExam] = useState(false);
  const [examSaved, setExamSaved] = useState(false);

  async function handleSignOut() {
    await logout();
    navigate("/login", { replace: true });
  }

  async function handleSaveExam() {
    setSavingExam(true);
    setExamSaved(false);
    try {
      const { user: updated } = await api.updateMe({ examLabel, examDate });
      setData((prev) => ({ ...prev, user: updated }));
      setExamSaved(true);
    } finally {
      setSavingExam(false);
    }
  }

  useEffect(() => {
    if (user?.weeklyGoalMinutes) setGoal(user.weeklyGoalMinutes);
    if (user) {
      setExamLabel(user.examLabel || "");
      setExamDate(user.examDate || "");
    }
  }, [user?.weeklyGoalMinutes, user?.examLabel, user?.examDate]);

  if (loading || !user) return (<><Topbar title="Settings" /><PageLoading /></>);

  return (
    <>
      <Topbar title="Settings" subtitle="Profile, study goals, and preferences." />
      <div className="flex-1 space-y-5 px-6 py-6 lg:px-10">
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-xl font-bold text-white">
            {initialsOf(user.name)}
          </div>
          <div>
            <p className="text-lg font-bold text-ink">{user.name}</p>
            <p className="text-sm text-ink-soft">Level {user.level} · {(user.xp || 0).toLocaleString()} XP</p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-ink">
            <GraduationCap size={18} className="text-brand-600" />
            <p className="font-bold">Exam target</p>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[160px]">
              <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Label</label>
              <input
                type="text"
                value={examLabel}
                onChange={(e) => {
                  setExamLabel(e.target.value);
                  setExamSaved(false);
                }}
                placeholder="e.g. Semester Finals"
                className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <div className="min-w-[160px]">
              <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => {
                  setExamDate(e.target.value);
                  setExamSaved(false);
                }}
                className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <Button size="md" onClick={handleSaveExam} disabled={savingExam}>
              {examSaved ? <Check size={15} /> : null}
              {savingExam ? "Saving…" : examSaved ? "Saved" : "Save"}
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-ink">
            <Target size={18} className="text-brand-600" />
            <p className="font-bold">Weekly study goal</p>
          </div>
          <div className="mt-3 flex items-center gap-4">
            <input
              type="range"
              min={60}
              max={900}
              step={30}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="flex-1 accent-brand-600"
            />
            <span className="w-20 shrink-0 text-right text-sm font-bold text-ink">{goal} min</span>
          </div>
        </Card>

        <Card className="divide-y divide-black/5 p-5">
          <ToggleRow icon={Moon} label="Dark mode" checked={darkMode} onChange={setDarkMode} note="Coming soon" />
        </Card>

        <Button variant="outline" className="text-coral-500" onClick={handleSignOut}>
          <LogOut size={15} /> Sign out
        </Button>
      </div>
    </>
  );
}

function ToggleRow({ icon: Icon, label, checked, onChange, note }) {
  return (
    <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2.5">
        <Icon size={17} className="text-ink-soft" />
        <span className="text-sm font-semibold text-ink">{label}</span>
        {note && <span className="text-xs text-ink-soft">({note})</span>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`h-6 w-11 rounded-full p-0.5 transition-colors ${checked ? "bg-brand-600" : "bg-black/10"}`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
