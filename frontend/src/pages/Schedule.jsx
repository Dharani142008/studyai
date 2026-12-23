import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  Layers,
  ListChecks,
  BookOpen,
  Sparkles,
  Loader2,
  CalendarClock,
} from "lucide-react";
import Topbar from "../components/layout/Topbar";
import { Card, Button, Badge, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const TYPE_META = {
  quiz: { icon: ListChecks, tone: "coral" },
  flashcards: { icon: Layers, tone: "brand" },
  reading: { icon: BookOpen, tone: "sun" },
};

export default function Schedule() {
  const { data, loading, error, refetch, setData } = useApi(() => api.schedule(), []);
  const { data: userData } = useApi(() => api.me(), []);
  const [regenerating, setRegenerating] = useState(false);

  const days = data?.days || [];
  const user = userData?.user;

  async function toggleTask(date, task) {
    setData((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.date !== date
          ? d
          : { ...d, tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)) }
      ),
    }));
    api.toggleTask(date, task.id, !task.done).catch(() => refetch());
  }

  async function regenerate() {
    setRegenerating(true);
    try {
      const result = await api.regenerateSchedule();
      setData({ days: result.days });
    } finally {
      setRegenerating(false);
    }
  }

  if (loading) return (<><Topbar title="Study schedule" /><PageLoading label="Building your plan…" /></>);
  if (error) return (<><Topbar title="Study schedule" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  const totalTasks = days.reduce((s, d) => s + d.tasks.length, 0);
  const doneTasks = days.reduce((s, d) => s + d.tasks.filter((t) => t.done).length, 0);

  return (
    <>
      <Topbar
        title="Study schedule"
        subtitle={user?.examLabel ? `Adaptive plan for ${user.examLabel}` : "Adaptive plan"}
      />

      <div className="flex-1 space-y-5 px-6 py-6 lg:px-10">
        <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <CalendarClock size={20} />
            </div>
            <div>
              <p className="font-bold text-ink">
                {doneTasks}/{totalTasks} tasks completed this week
              </p>
              <p className="text-xs text-ink-soft">
                Plan adapts to your quiz scores and flashcard mastery automatically.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={regenerate} disabled={regenerating}>
            {regenerating ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {regenerating ? "Re-planning…" : "Regenerate plan"}
          </Button>
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {days.map((day) => (
            <Card key={day.date} className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-ink">{day.label}</p>
                <Badge tone="neutral">{day.tasks.length} tasks</Badge>
              </div>
              <div className="mt-4 space-y-2.5">
                {day.tasks.map((t) => {
                  const meta = TYPE_META[t.type];
                  const Icon = meta.icon;
                  return (
                    <div key={t.id} className="flex items-start gap-2.5 rounded-xl border border-black/5 p-3">
                      <button onClick={() => toggleTask(day.date, t)} className="mt-0.5 shrink-0">
                        {t.done ? (
                          <CheckCircle2 size={18} className="text-mint-500" />
                        ) : (
                          <Circle size={18} className="text-ink-soft/40" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold leading-snug ${t.done ? "text-ink-soft line-through" : "text-ink"}`}>
                          {t.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-soft">
                          {t.time} · {t.duration} min
                        </p>
                        <Link
                          to={`/${t.type === "reading" ? "materials/" + t.materialId : t.type === "quiz" ? "quiz" : "flashcards"}${
                            t.type === "reading" ? "" : "?material=" + t.materialId
                          }`}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600"
                        >
                          <Icon size={12} /> Start
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
