import {
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TrendingUp, Clock, Target, Award } from "lucide-react";
import Topbar from "../components/layout/Topbar";
import { Card, ProgressBar, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { masteryTone, subjectStyle } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid rgba(0,0,0,0.06)",
  boxShadow: "0 8px 24px -8px rgba(22,19,42,0.2)",
  fontSize: 12,
};

export default function Analytics() {
  const { data, loading, error, refetch } = useApi(() => api.analytics(), []);
  const { data: materialsData } = useApi(() => api.materials(), []);

  if (loading) return (<><Topbar title="Analytics" /><PageLoading label="Crunching the numbers…" /></>);
  if (error) return (<><Topbar title="Analytics" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  const scoreTrend = data?.scoreTrend || [];
  const studyMinutesByDay = data?.studyMinutesByDay || [];
  const topicMastery = data?.topicMastery || [];
  const quizAttempts = data?.quizAttempts || [];
  const subjects = materialsData?.subjects || [];
  const materials = materialsData?.materials || [];

  const avgScore = quizAttempts.length
    ? Math.round((quizAttempts.reduce((s, a) => s + a.score / a.total, 0) / quizAttempts.length) * 100)
    : 0;
  const totalMinutes = studyMinutesByDay.reduce((s, d) => s + d.minutes, 0);
  const sortedTopics = [...topicMastery].sort((a, b) => b.mastery - a.mastery);
  const bestTopic = sortedTopics[0];
  const worstTopic = sortedTopics[sortedTopics.length - 1];

  return (
    <>
      <Topbar title="Analytics" subtitle="Performance trends across every subject and material." />

      <div className="flex-1 space-y-6 px-6 py-6 lg:px-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MiniStat icon={TrendingUp} tone="bg-mint-400/10 text-mint-500" label="Average score" value={`${avgScore}%`} />
          <MiniStat icon={Clock} tone="bg-brand-50 text-brand-600" label="Minutes this week" value={totalMinutes} />
          <MiniStat icon={Award} tone="bg-sun-400/10 text-sun-500" label="Strongest topic" value={bestTopic?.topic || "—"} small />
          <MiniStat icon={Target} tone="bg-coral-400/10 text-coral-500" label="Needs work" value={worstTopic?.topic || "—"} small />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card className="p-5">
            <p className="font-bold text-ink">Score trend</p>
            <p className="text-xs text-ink-soft">Across all quiz attempts, oldest to most recent</p>
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreTrend} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#8d87a3" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#8d87a3" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Score"]} />
                  <Line type="monotone" dataKey="score" stroke="#5b2fd6" strokeWidth={2.75} dot={{ r: 4, fill: "#5b2fd6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <p className="font-bold text-ink">Study time by day</p>
            <p className="text-xs text-ink-soft">Minutes logged this week</p>
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studyMinutesByDay} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#8d87a3" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#8d87a3" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} min`, "Studied"]} />
                  <Bar dataKey="minutes" radius={[8, 8, 0, 0]} fill="#ff9f1c" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card className="p-5">
            <p className="font-bold text-ink">Topic mastery radar</p>
            <p className="text-xs text-ink-soft">Mastery percentage across your most-tested topics</p>
            <div className="mt-3 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={topicMastery} outerRadius="75%">
                  <PolarGrid stroke="rgba(0,0,0,0.08)" />
                  <PolarAngleAxis dataKey="topic" tick={{ fontSize: 10.5, fill: "#4a4560" }} />
                  <Radar dataKey="mastery" stroke="#5b2fd6" fill="#7046f2" fillOpacity={0.35} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Mastery"]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <p className="font-bold text-ink">Mastery by subject</p>
            <p className="text-xs text-ink-soft">Average across all materials in each subject</p>
            <div className="mt-5 space-y-5">
              {subjects.map((s) => {
                const subjMaterials = materials.filter((m) => m.subjectId === s.id);
                const avg = subjMaterials.length
                  ? Math.round(subjMaterials.reduce((sum, m) => sum + m.mastery, 0) / subjMaterials.length)
                  : 0;
                const style = subjectStyle(s.color);
                return (
                  <div key={s.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-ink">
                        <span className={`h-2 w-2 rounded-full ${style.dot}`} /> {s.name}
                      </span>
                      <span className={`font-bold ${masteryTone(avg).text}`}>{avg}%</span>
                    </div>
                    <ProgressBar value={avg} barClassName={style.bar} className="mt-1.5" />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <p className="font-bold text-ink">Recent quiz attempts</p>
          {quizAttempts.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">No quiz attempts yet — take a quiz to see your history here.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                    <th className="pb-2">Material</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Score</th>
                    <th className="pb-2">Weak topics</th>
                  </tr>
                </thead>
                <tbody>
                  {quizAttempts.map((a) => {
                    const pct = Math.round((a.score / a.total) * 100);
                    return (
                      <tr key={a.id} className="border-t border-black/5">
                        <td className="py-2.5 font-semibold text-ink">{a.materialTitle}</td>
                        <td className="py-2.5 text-ink-soft">{a.date}</td>
                        <td className={`py-2.5 font-bold ${masteryTone(pct).text}`}>
                          {a.score}/{a.total}
                        </td>
                        <td className="py-2.5 text-ink-soft">
                          {a.weakTopics.map((w) => `${w.topic} (${w.missed})`).join(", ") || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

function MiniStat({ icon: Icon, tone, label, value, small }) {
  return (
    <Card className="p-4 lg:p-5">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
        <Icon size={18} />
      </div>
      <p className={`mt-3 font-extrabold tracking-tight text-ink ${small ? "text-base" : "text-2xl"}`}>{value}</p>
      <p className="text-xs font-semibold text-ink-soft">{label}</p>
    </Card>
  );
}
