import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Layers, ListChecks, Sparkles, CheckCircle2 } from "lucide-react";
import Topbar from "../components/layout/Topbar";
import { Card, Badge, Button, ProgressBar, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { subjectStyle, masteryTone } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

export default function MaterialDetail() {
  const { id } = useParams();
  const { data: detail, loading, error, refetch } = useApi(() => api.material(id), [id]);
  const { data: subjectsData } = useApi(() => api.subjects(), []);

  if (loading) return (<><Topbar title="Material" /><PageLoading label="Loading summary…" /></>);
  if (error) return (<><Topbar title="Material" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  const { material, summary } = detail || {};
  if (!material) {
    return (
      <>
        <Topbar title="Material not found" />
        <div className="px-6 py-6 lg:px-10">
          <Link to="/materials" className="text-sm font-semibold text-brand-600">← Back to materials</Link>
        </div>
      </>
    );
  }

  const subject = (subjectsData?.subjects || []).find((s) => s.id === material.subjectId);
  const style = subjectStyle(subject?.color);

  return (
    <>
      <Topbar title={material.title} subtitle={`${subject?.name || ""} · AI-generated summary`} />

      <div className="flex-1 space-y-5 px-6 py-6 lg:px-10">
        <Link to="/materials" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={15} /> Back to materials
        </Link>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            {summary ? (
              <>
                <Card className="p-6">
                  <div className="flex items-center gap-2 text-brand-600">
                    <Sparkles size={16} />
                    <p className="text-xs font-bold uppercase tracking-wide">AI summary</p>
                  </div>
                  <p className="mt-3 text-lg font-bold leading-snug text-ink">{summary.headline}</p>
                </Card>

                {summary.keyPoints?.length > 0 && (
                  <Card className="p-6">
                    <p className="font-bold text-ink">Key points</p>
                    <ul className="mt-3 space-y-2.5">
                      {summary.keyPoints.map((kp, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-ink-soft">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mint-500" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {summary.sections?.map((s) => (
                  <Card key={s.heading} className="p-6">
                    <p className="font-bold text-ink">{s.heading}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.content}</p>
                  </Card>
                ))}
              </>
            ) : (
              <Card className="p-10 text-center text-sm text-ink-soft">
                Summary is still being generated for this material.
              </Card>
            )}
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              <p className="font-bold text-ink">Material</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-ink-soft">Mastery</span>
                <span className={`font-bold ${masteryTone(material.mastery).text}`}>{material.mastery}%</span>
              </div>
              <ProgressBar value={material.mastery} barClassName={masteryTone(material.mastery).bar} className="mt-1.5" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="neutral">{material.type.toUpperCase()}</Badge>
                <Badge tone="neutral">{material.pages} pages</Badge>
                {subject && (
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${style.chip}`}>
                    {subject.name}
                  </span>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <p className="font-bold text-ink">Practice this material</p>
              <div className="mt-3 space-y-2">
                <Link to={`/flashcards?material=${material.id}`}>
                  <Button variant="outline" className="w-full justify-start">
                    <Layers size={16} /> {material.flashcardCount} flashcards
                  </Button>
                </Link>
                <Link to={`/quiz?material=${material.id}`}>
                  <Button variant="outline" className="w-full justify-start">
                    <ListChecks size={16} /> {material.quizCount} quiz questions
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
