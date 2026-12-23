import { Link } from "react-router-dom";
import {
  Flame,
  Target,
  TrendingUp,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  AlertTriangle,
  UploadCloud,
  ListChecks,
  Layers,
  FileText,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  Tooltip,
} from "recharts";
import Topbar from "../components/layout/Topbar";
import { Card, Button, Badge, ProgressBar, ProgressRing, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { subjectStyle, masteryTone } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.round(diff / 86400000));
}

export default function Dashboard() {
  const { data: userData, loading: userLoading, error: userError, refetch: refetchUser } = useApi(() => api.me(), []);
  const { data: materialsData, loading: materialsLoading } = useApi(() => api.materials(), []);
  const { data: analyticsData, loading: analyticsLoading } = useApi(() => api.analytics(), []);
  const { data: scheduleData, loading: scheduleLoading } = useApi(() => api.schedule(), []);

  const loading = userLoading || materialsLoading || analyticsLoading || scheduleLoading;
  if (loading) return (<><Topbar title="Dashboard" /><PageLoading label="Pulling together your dashboard…" /></>);
  if (userError) return (<><Topbar title="Dashboard" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={userError.message} onRetry={refetchUser} /></div></>);

  const user = userData?.user || {};
  const materials = materialsData?.materials || [];
  const subjects = materialsData?.subjects || [];
  const quizAttempts = analyticsData?.quizAttempts || [];
  const scoreTrend = analyticsData?.scoreTrend || [];
  const weakTopics = analyticsData?.weakTopics || [];
  const days = scheduleData?.days || [];
  const today = days[0];

  const avgScore = quizAttempts.length
    ? Math.round((quizAttempts.reduce((s, a) => s + a.score / a.total, 0) / quizAttempts.length) * 100)
    : 0;
  const goalPct = user.weeklyGoalMinutes
    ? Math.round((user.weeklyMinutesDone / user.weeklyGoalMinutes) * 100)
    : 0;
  const todayDone = today ? today.tasks.filter((t) => t.done).length : 0;

  return (
    <>
      <Topbar
        title={`Welcome back, ${(user.name || "there").split(" ")[0]} 👋`}
        subtitle={
          user.examDate
            ? `${daysUntil(user.examDate)} days until ${user.examLabel} · Level ${user.level} · ${(user.xp || 0).toLocaleString()} XP`
            : undefined
        }
      />

      <div className="flex-1 space-y-6 px-6 py-6 lg:px-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={Flame}
            iconClass="bg-sun-400/10 text-sun-500"
            label="Day streak"
            value={`${user.streakDays ?? 0} days`}
            trend="Keep it going!"
          />
          <StatCard
            icon={TrendingUp}
            iconClass="bg-mint-400/10 text-mint-500"
            label="Avg quiz score"
            value={`${avgScore}%`}
            trend={`${quizAttempts.length} attempts logged`}
          />
          <StatCard
            icon={Target}
            iconClass="bg-brand-50 text-brand-600"
            label="Weekly goal"
            value={`${user.weeklyMinutesDone ?? 0}/${user.weeklyGoalMinutes ?? 0} min`}
            trend={`${goalPct}% complete`}
          />
          <StatCard
            icon={GraduationCap}
            iconClass="bg-coral-400/10 text-coral-500"
            label="Materials mastered"
            value={`${materials.filter((m) => m.mastery >= 75).length}/${materials.length}`}
            trend={`${materials.filter((m) => m.status === "processing").length} processing`}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Card className="col-span-1 p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-ink">Quiz performance</p>
                <p className="text-xs text-ink-soft">All quiz attempts across every subject</p>
              </div>
              <Link to="/analytics">
                <Button variant="ghost" size="sm">
                  Full analytics <ArrowUpRight size={14} />
                </Button>
              </Link>
            </div>
            <div className="mt-2 h-56">
              {scoreTrend.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-ink-soft">
                  Take a quiz to start tracking your score trend.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreTrend} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7046f2" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#7046f2" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#8d87a3" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid rgba(0,0,0,0.06)",
                        boxShadow: "0 8px 24px -8px rgba(22,19,42,0.2)",
                        fontSize: 12,
                      }}
                      formatter={(v) => [`${v}%`, "Score"]}
                    />
                    <Area type="monotone" dataKey="score" stroke="#5b2fd6" strokeWidth={2.5} fill="url(#scoreFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="font-bold text-ink">Focus areas</p>
              <AlertTriangle size={16} className="text-coral-500" />
            </div>
            <p className="mt-0.5 text-xs text-ink-soft">Topics below 60% mastery</p>
            {weakTopics.length === 0 ? (
              <p className="mt-6 text-sm text-ink-soft">No weak spots yet — nice work!</p>
            ) : (
              <div className="mt-4 space-y-4">
                {weakTopics.map((t) => {
                  const tone = masteryTone(t.mastery);
                  return (
                    <div key={t.topic}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-ink">{t.topic}</span>
                        <span className={`font-bold ${tone.text}`}>{t.mastery}%</span>
                      </div>
                      <ProgressBar value={t.mastery} barClassName={tone.bar} className="mt-1.5" />
                    </div>
                  );
                })}
              </div>
            )}
            <Link to="/flashcards">
              <Button variant="secondary" size="sm" className="mt-5 w-full justify-center">
                Review weak topics
              </Button>
            </Link>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Card className="p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-ink">Today's plan</p>
                <p className="text-xs text-ink-soft">{today ? `${todayDone}/${today.tasks.length} tasks done` : "No plan yet"}</p>
              </div>
              <Link to="/schedule">
                <Button variant="ghost" size="sm">
                  Full schedule <ArrowUpRight size={14} />
                </Button>
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {(today?.tasks || []).map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-black/5 px-3 py-2.5">
                  {t.done ? (
                    <CheckCircle2 size={18} className="shrink-0 text-mint-500" />
                  ) : (
                    <Circle size={18} className="shrink-0 text-ink-soft/50" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-semibold ${t.done ? "text-ink-soft line-through" : "text-ink"}`}>
                      {t.title}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {t.time} · {t.duration} min
                    </p>
                  </div>
                  <Badge tone={t.type === "quiz" ? "coral" : t.type === "flashcards" ? "brand" : "sun"}>{t.type}</Badge>
                </div>
              ))}
              {today && today.tasks.length === 0 && (
                <p className="py-4 text-center text-sm text-ink-soft">Nothing scheduled today — enjoy the break!</p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-4">
              <div className="relative flex h-14 w-14 items-center justify-center">
                <ProgressRing value={goalPct} size={56} />
                <span className="absolute text-xs font-bold text-ink">{goalPct}%</span>
              </div>
              <div>
                <p className="font-bold text-ink">Weekly goal</p>
                <p className="text-xs text-ink-soft">
                  {Math.max(0, (user.weeklyGoalMinutes || 0) - (user.weeklyMinutesDone || 0))} min left this week
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-soft">Recent quiz results</p>
            <div className="mt-3 space-y-3">
              {quizAttempts.length === 0 && <p className="text-xs text-ink-soft">No attempts yet.</p>}
              {quizAttempts.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <ListChecks size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      Scored {a.score}/{a.total} on {a.materialTitle}
                    </p>
                    <p className="text-[11px] text-ink-soft">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <p className="font-bold text-ink">Your subjects</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {subjects.map((s) => {
              const style = subjectStyle(s.color);
              const subjMaterials = materials.filter((m) => m.subjectId === s.id);
              const avgMastery = subjMaterials.length
                ? Math.round(subjMaterials.reduce((sum, m) => sum + m.mastery, 0) / subjMaterials.length)
                : 0;
              return (
                <Link
                  key={s.id}
                  to={`/materials?subject=${s.id}`}
                  className="rounded-xl border border-black/5 p-4 transition hover:border-black/10 hover:shadow-[var(--shadow-soft)]"
                >
                  <span className={`inline-flex h-2.5 w-2.5 rounded-full ${style.dot}`} />
                  <p className="mt-2 text-sm font-bold text-ink">{s.name}</p>
                  <p className="text-xs text-ink-soft">{subjMaterials.length} materials</p>
                  <ProgressBar value={avgMastery} barClassName={style.bar} className="mt-3" />
                  <p className={`mt-1 text-xs font-bold ${style.text}`}>{avgMastery}% mastered</p>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}

function StatCard({ icon: Icon, iconClass, label, value, trend }) {
  return (
    <Card className="p-4 lg:p-5">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}>
        <Icon size={19} />
      </div>
      <p className="mt-3 text-xl font-extrabold tracking-tight text-ink lg:text-2xl">{value}</p>
      <p className="text-xs font-semibold text-ink-soft">{label}</p>
      <p className="mt-1 text-[11px] font-semibold text-mint-500">{trend}</p>
    </Card>
  );
}
