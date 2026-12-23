import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  ListChecks,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Layers,
} from "lucide-react";
import clsx from "clsx";
import Topbar from "../components/layout/Topbar";
import { Card, Button, Badge, ProgressBar, EmptyState, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { masteryTone, subjectStyle } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const DIFFICULTY_TONE = { easy: "mint", medium: "sun", hard: "coral" };

export default function Quiz() {
  const [params, setParams] = useSearchParams();
  const materialId = params.get("material");
  const { data, loading, error, refetch } = useApi(() => api.materials(), []);

  if (!materialId) {
    if (loading) return (<><Topbar title="Quizzes" /><PageLoading label="Loading quizzes…" /></>);
    if (error) return (<><Topbar title="Quizzes" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

    const decks = (data?.materials || []).filter((m) => m.quizReady);
    const subjects = data?.subjects || [];

    return (
      <>
        <Topbar title="Quizzes" subtitle="Test yourself with AI-generated questions from your materials." />
        <div className="flex-1 px-6 py-6 lg:px-10">
          {decks.length === 0 ? (
            <EmptyState icon={ListChecks} title="No quizzes yet" description="Upload a material to generate your first quiz." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {decks.map((m) => {
                const subject = subjects.find((s) => s.id === m.subjectId);
                const style = subjectStyle(subject?.color);
                return (
                  <button key={m.id} onClick={() => setParams({ material: m.id })} className="text-left">
                    <Card className="h-full p-5 transition hover:shadow-[var(--shadow-lift)]">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.soft} ${style.text}`}>
                        <ListChecks size={20} />
                      </div>
                      <p className="mt-3 font-bold leading-snug text-ink">{m.title}</p>
                      <p className="text-xs text-ink-soft">{subject?.name} · {m.quizCount} questions</p>
                      <Badge tone="brand" className="mt-4">Mixed formats</Badge>
                    </Card>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </>
    );
  }

  return <QuizSession materialId={materialId} onExit={() => setParams({})} />;
}

function QuizSession({ materialId, onExit }) {
  const { data: materialData } = useApi(() => api.material(materialId), [materialId]);
  const { data: quizData, loading, error, refetch } = useApi(() => api.quiz(materialId), [materialId]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [shortAnswer, setShortAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [sessionQuestions, setSessionQuestions] = useState(null);

  const material = materialData?.material;
  const allQuestions = quizData?.questions || [];
  const questions = sessionQuestions || allQuestions;
  const done = index >= questions.length;
  const q = questions[index];
  const isTopicRetry = sessionQuestions !== null;

  function resetSession(nextQuestions) {
    setSessionQuestions(nextQuestions);
    setIndex(0);
    setAnswers([]);
    setRevealed(false);
    setSelected(null);
    setShortAnswer("");
    setSubmittedResult(null);
  }

  function isCorrect(question, value) {
    if (question.type === "mcq") return value === question.answerIndex;
    if (question.type === "truefalse") return value === question.answer;
    if (question.type === "short")
      return value.trim().toLowerCase().includes(question.answer.toLowerCase());
    return false;
  }

  function submit() {
    const value = q.type === "short" ? shortAnswer : selected;
    const correct = isCorrect(q, value);
    setAnswers((prev) => [...prev, { question: q, value, correct }]);
    setRevealed(true);
  }

  async function next() {
    const isLast = index === questions.length - 1;
    setSelected(null);
    setShortAnswer("");
    setRevealed(false);
    setIndex((i) => i + 1);

    if (isLast && !isTopicRetry) {
      const answerMap = {};
      [...answers, { question: q, value: q.type === "short" ? shortAnswer : selected }].forEach((a) => {
        answerMap[a.question.id] = a.value;
      });
      try {
        const result = await api.submitQuizAttempt(materialId, answerMap);
        setSubmittedResult(result.attempt);
      } catch {
        // scoring still works locally even if persistence fails
      }
    }
  }

  if (loading) return (<><Topbar title="Quiz" /><PageLoading label="Loading quiz…" /></>);
  if (error) return (<><Topbar title="Quiz" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  if (questions.length === 0) {
    return (
      <>
        <Topbar title="Quiz" />
        <div className="flex-1 px-6 py-6 lg:px-10">
          <EmptyState icon={ListChecks} title="No questions in this quiz" />
        </div>
      </>
    );
  }

  if (done) {
    const correctCount = answers.filter((a) => a.correct).length;
    const pct = Math.round((correctCount / questions.length) * 100);
    const weak = submittedResult?.weakTopics?.length
      ? submittedResult.weakTopics
      : Object.values(
          answers.reduce((acc, a) => {
            if (!a.correct) {
              acc[a.question.topic] = acc[a.question.topic] || { topic: a.question.topic, missed: 0 };
              acc[a.question.topic].missed += 1;
            }
            return acc;
          }, {})
        );

    return (
      <>
        <Topbar
          title={material?.title}
          subtitle={isTopicRetry ? `Focused retry · ${questions[0]?.topic || ""}` : "Quiz complete"}
        />
        <div className="mx-auto w-full max-w-xl flex-1 px-6 py-8">
          <Card className="flex flex-col items-center gap-2 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Trophy size={28} />
            </div>
            <p className="text-3xl font-extrabold text-ink">
              {correctCount}/{questions.length}
            </p>
            <p className={`text-sm font-bold ${masteryTone(pct).text}`}>{pct}% correct</p>
          </Card>

          {weak.length > 0 && !isTopicRetry && (
            <Card className="mt-5 p-5">
              <p className="font-bold text-ink">Topics to revisit</p>
              <div className="mt-3 space-y-2">
                {weak.map((w) => (
                  <button
                    key={w.topic}
                    onClick={() => resetSession(allQuestions.filter((aq) => aq.topic === w.topic))}
                    className="flex w-full items-center justify-between rounded-xl bg-coral-400/10 px-3 py-2 text-sm transition hover:bg-coral-400/20"
                  >
                    <span className="font-semibold text-ink">{w.topic}</span>
                    <span className="text-xs font-bold text-coral-500">{w.missed} missed · retry</span>
                  </button>
                ))}
              </div>
            </Card>
          )}

          <div className="mt-5 flex gap-3">
            <Button variant="outline" className="flex-1 justify-center" onClick={() => resetSession(null)}>
              <RotateCcw size={15} /> {isTopicRetry ? "Back to full quiz" : "Retry quiz"}
            </Button>
            <Link to={`/flashcards?material=${materialId}`} className="flex-1">
              <Button className="w-full justify-center">
                <Layers size={15} /> Review flashcards
              </Button>
            </Link>
          </div>
          <button onClick={onExit} className="mx-auto mt-4 block text-sm font-semibold text-ink-soft hover:text-ink">
            Back to all quizzes
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar title={material?.title} subtitle={`Question ${index + 1} of ${questions.length}`} />
      <div className="mx-auto w-full max-w-xl flex-1 px-6 py-6">
        <button onClick={onExit} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={15} /> Exit quiz
        </button>
        <ProgressBar value={(index / questions.length) * 100} className="mb-6" />

        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Badge tone={DIFFICULTY_TONE[q.difficulty]}>{q.difficulty}</Badge>
            <Badge tone="neutral">{q.topic}</Badge>
          </div>
          <p className="mt-4 text-lg font-bold leading-snug text-ink">{q.question}</p>

          {q.type === "mcq" && (
            <div className="mt-5 space-y-2.5">
              {q.options.map((opt, i) => {
                const isAnswer = i === q.answerIndex;
                const isChosen = selected === i;
                return (
                  <button
                    key={i}
                    disabled={revealed}
                    onClick={() => setSelected(i)}
                    className={clsx(
                      "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition",
                      revealed && isAnswer && "border-mint-500 bg-mint-400/10 text-mint-600",
                      revealed && isChosen && !isAnswer && "border-coral-500 bg-coral-400/10 text-coral-600",
                      !revealed && isChosen && "border-brand-500 bg-brand-50 text-brand-700",
                      !revealed && !isChosen && "border-black/10 text-ink hover:border-black/20"
                    )}
                  >
                    {opt}
                    {revealed && isAnswer && <CheckCircle2 size={16} className="text-mint-500" />}
                    {revealed && isChosen && !isAnswer && <XCircle size={16} className="text-coral-500" />}
                  </button>
                );
              })}
            </div>
          )}

          {q.type === "truefalse" && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[true, false].map((val) => {
                const isAnswer = val === q.answer;
                const isChosen = selected === val;
                return (
                  <button
                    key={String(val)}
                    disabled={revealed}
                    onClick={() => setSelected(val)}
                    className={clsx(
                      "rounded-xl border px-4 py-3 text-sm font-bold transition",
                      revealed && isAnswer && "border-mint-500 bg-mint-400/10 text-mint-600",
                      revealed && isChosen && !isAnswer && "border-coral-500 bg-coral-400/10 text-coral-600",
                      !revealed && isChosen && "border-brand-500 bg-brand-50 text-brand-700",
                      !revealed && !isChosen && "border-black/10 text-ink hover:border-black/20"
                    )}
                  >
                    {val ? "True" : "False"}
                  </button>
                );
              })}
            </div>
          )}

          {q.type === "short" && (
            <div className="mt-5">
              <input
                disabled={revealed}
                value={shortAnswer}
                onChange={(e) => setShortAnswer(e.target.value)}
                placeholder="Type your answer…"
                className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-brand-400"
              />
              {revealed && (
                <p className="mt-2 text-sm font-semibold text-mint-600">Model answer: {q.answer}</p>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            {!revealed ? (
              <Button
                disabled={q.type === "short" ? shortAnswer.trim() === "" : selected === null}
                onClick={submit}
              >
                Check answer
              </Button>
            ) : (
              <Button onClick={next}>
                {index === questions.length - 1 ? "See results" : "Next question"} <ArrowRight size={15} />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
