import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Layers, RotateCcw, ThumbsDown, ThumbsUp, Sparkles, ArrowLeft, PartyPopper } from "lucide-react";
import clsx from "clsx";
import Topbar from "../components/layout/Topbar";
import { Card, Button, Badge, ProgressBar, EmptyState, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { subjectStyle, masteryTone } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

export default function Flashcards() {
  const [params, setParams] = useSearchParams();
  const materialId = params.get("material");
  const { data, loading, error, refetch } = useApi(() => api.materials(), []);

  if (!materialId) {
    if (loading) return (<><Topbar title="Flashcards" /><PageLoading label="Loading decks…" /></>);
    if (error) return (<><Topbar title="Flashcards" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

    const decks = (data?.materials || []).filter((m) => m.flashcardsReady);
    const subjects = data?.subjects || [];

    return (
      <>
        <Topbar title="Flashcards" subtitle="Pick a deck to review with spaced repetition." />
        <div className="flex-1 px-6 py-6 lg:px-10">
          {decks.length === 0 ? (
            <EmptyState icon={Layers} title="No decks yet" description="Upload a material to generate your first flashcard deck." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {decks.map((m) => {
                const subject = subjects.find((s) => s.id === m.subjectId);
                const style = subjectStyle(subject?.color);
                return (
                  <button key={m.id} onClick={() => setParams({ material: m.id })} className="text-left">
                    <Card className="h-full p-5 transition hover:shadow-[var(--shadow-lift)]">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.soft} ${style.text}`}>
                        <Layers size={20} />
                      </div>
                      <p className="mt-3 font-bold leading-snug text-ink">{m.title}</p>
                      <p className="text-xs text-ink-soft">{subject?.name} · {m.flashcardCount} cards</p>
                      <ProgressBar value={m.mastery} barClassName={masteryTone(m.mastery).bar} className="mt-4" />
                      <p className={`mt-1 text-xs font-bold ${masteryTone(m.mastery).text}`}>{m.mastery}% mastered</p>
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

  return <DeckSession materialId={materialId} onExit={() => setParams({})} />;
}

function DeckSession({ materialId, onExit }) {
  const { data: materialData } = useApi(() => api.material(materialId), [materialId]);
  const { data: deckData, loading, error, refetch } = useApi(() => api.flashcards(materialId), [materialId]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState([]);
  const [sessionCards, setSessionCards] = useState(null);

  const material = materialData?.material;
  const allCards = deckData?.cards || [];
  const cards = sessionCards || allCards;
  const done = index >= cards.length;
  const card = cards[index];
  const gotItCount = results.filter((r) => r.knewIt).length;
  const missedCards = cards.filter((c) => results.some((r) => r.id === c.id && !r.knewIt));

  async function rate(knewIt) {
    setResults((prev) => [...prev, { id: card.id, knewIt }]);
    setFlipped(false);
    api.reviewFlashcard(materialId, card.id, knewIt).catch(() => {});
    setIndex((i) => i + 1);
  }

  function reviewMissed() {
    setSessionCards(missedCards);
    setIndex(0);
    setResults([]);
    setFlipped(false);
  }

  if (loading) return (<><Topbar title="Flashcards" /><PageLoading label="Loading deck…" /></>);
  if (error) return (<><Topbar title="Flashcards" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  if (cards.length === 0) {
    return (
      <>
        <Topbar title="Flashcards" />
        <div className="flex-1 px-6 py-6 lg:px-10">
          <EmptyState icon={Layers} title="No cards in this deck" />
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar title={material?.title || "Flashcard deck"} subtitle={done ? "Session complete" : `Card ${index + 1} of ${cards.length}`} />
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-6">
        <button onClick={onExit} className="mb-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={15} /> All decks
        </button>

        {!done && <ProgressBar value={(index / cards.length) * 100} className="mb-8" />}

        {done ? (
          <Card className="flex flex-col items-center gap-3 p-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-400/10 text-mint-500">
              <PartyPopper size={28} />
            </div>
            <p className="text-xl font-extrabold text-ink">Deck complete!</p>
            <p className="text-sm text-ink-soft">
              You knew <span className="font-bold text-ink">{gotItCount}</span> of {cards.length} cards.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSessionCards(null);
                  setIndex(0);
                  setResults([]);
                  setFlipped(false);
                  refetch();
                }}
              >
                <RotateCcw size={15} /> Study again
              </Button>
              {missedCards.length > 0 && (
                <Button variant="outline" onClick={reviewMissed}>
                  <RotateCcw size={15} /> Review {missedCards.length} missed
                </Button>
              )}
              <Link to={`/quiz?material=${materialId}`}>
                <Button>
                  <Sparkles size={15} /> Take the quiz
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <>
            <div
              className={clsx("flip-card mx-auto min-h-72 w-full max-w-lg", flipped && "is-flipped")}
              onClick={() => setFlipped((f) => !f)}
            >
              <div className="flip-card-inner relative min-h-72 w-full cursor-pointer">
                <Card className="flip-card-face absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto p-8 text-center">
                  <Badge tone="brand">Question</Badge>
                  <p className="text-lg font-bold leading-snug text-ink">{card.front}</p>
                  <p className="text-xs text-ink-soft">Tap to reveal answer</p>
                </Card>
                <Card className="flip-card-face flip-card-back absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto border-brand-200 bg-brand-50 p-8 text-center">
                  <Badge tone="mint">Answer</Badge>
                  <p className="text-base font-semibold leading-snug text-ink">{card.back}</p>
                </Card>
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <Button variant="danger" size="lg" disabled={!flipped} onClick={() => rate(false)}>
                <ThumbsDown size={17} /> Still learning
              </Button>
              <Button
                size="lg"
                className="!bg-mint-500 hover:!bg-mint-500/90"
                disabled={!flipped}
                onClick={() => rate(true)}
              >
                <ThumbsUp size={17} /> Got it
              </Button>
            </div>
            {!flipped && (
              <p className="mt-4 text-center text-xs text-ink-soft">Flip the card first, then rate yourself honestly — it drives tomorrow's schedule.</p>
            )}
          </>
        )}
      </div>
    </>
  );
}
