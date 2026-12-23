"""Generates summaries, flashcards, and quizzes from study material text.

Uses Groq's LLM API when GROQ_API_KEY is configured. Falls back to a
deterministic, dependency-free heuristic generator otherwise, so the
app is fully usable without any API key during development or a demo.
"""

import json
import re

_SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")
_WORDY = re.compile(r"[A-Za-z][A-Za-z\-']{3,}")

_SUMMARY_SCHEMA_HINT = (
    "Respond with strict JSON only, matching this shape: "
    '{"headline": str, "keyPoints": [str, ...] (4-6 items), '
    '"sections": [{"heading": str, "content": str}, ...] (1-3 items)}'
)
_FLASHCARD_SCHEMA_HINT = (
    "Respond with strict JSON only, matching this shape: "
    '{"cards": [{"front": str, "back": str}, ...]}'
)
_QUIZ_SCHEMA_HINT = (
    "Respond with strict JSON only, matching this shape: "
    '{"questions": [{"type": "mcq"|"truefalse"|"short", "topic": str, '
    '"difficulty": "easy"|"medium"|"hard", "question": str, '
    '"options": [str, str, str, str] (mcq only), "answerIndex": int (mcq only), '
    '"answer": bool (truefalse) or str (short)}, ...]}'
)


class AiService:
    def __init__(self, config):
        self._config = config
        self._client = None
        if config.has_groq:
            from groq import Groq

            self._client = Groq(api_key=config.GROQ_API_KEY)

    @property
    def is_live(self):
        return self._client is not None

    def generate_summary(self, title, text):
        if self._client:
            try:
                return self._call_json(
                    system="You are an expert study assistant that writes clear, accurate summaries of course material for exam revision.",
                    user=f"Material title: {title}\n\n{_SUMMARY_SCHEMA_HINT}\n\nMaterial text:\n{_truncate(text)}",
                )
            except Exception:
                pass
        return _mock_summary(title, text)

    def generate_flashcards(self, title, text, count=10):
        if self._client:
            try:
                result = self._call_json(
                    system="You create concise, accurate active-recall flashcards from course material.",
                    user=f"Material title: {title}\nGenerate {count} flashcards.\n{_FLASHCARD_SCHEMA_HINT}\n\nMaterial text:\n{_truncate(text)}",
                )
                return result.get("cards", [])
            except Exception:
                pass
        return _mock_flashcards(title, text, count)

    def generate_quiz(self, title, text, count=8):
        if self._client:
            try:
                result = self._call_json(
                    system="You write exam-quality quiz questions (multiple choice, true/false, and short answer) from course material.",
                    user=f"Material title: {title}\nGenerate {count} questions, mixing types and difficulties.\n{_QUIZ_SCHEMA_HINT}\n\nMaterial text:\n{_truncate(text)}",
                )
                return result.get("questions", [])
            except Exception:
                pass
        return _mock_quiz(title, text, count)

    def _call_json(self, system, user):
        response = self._client.chat.completions.create(
            model=self._config.GROQ_MODEL,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            response_format={"type": "json_object"},
            temperature=0.4,
        )
        return json.loads(response.choices[0].message.content)


def _truncate(text, max_chars=12000):
    text = text.strip()
    return text[:max_chars]


def _sentences(text):
    cleaned = re.sub(r"\s+", " ", text).strip()
    return [s.strip() for s in _SENTENCE_SPLIT.split(cleaned) if len(s.strip()) > 20]


def _mock_summary(title, text):
    sents = _sentences(text)
    if not sents:
        return {
            "headline": f"{title} — summary will appear once Groq is configured or the document has extractable text.",
            "keyPoints": [],
            "sections": [],
        }
    return {
        "headline": sents[0][:220],
        "keyPoints": sents[1:6] or sents[:5],
        "sections": [
            {"heading": "From the document", "content": " ".join(sents[6:10])}
        ]
        if len(sents) > 6
        else [],
    }


def _mock_flashcards(title, text, count):
    sents = _sentences(text)
    cards = []
    for i, sentence in enumerate(sents[:count]):
        words = _WORDY.findall(sentence)
        term = max(words, key=len) if words else "this concept"
        cards.append(
            {
                "id": f"f{i}",
                "front": f"In the context of {title}, what does the following describe: \"{sentence[:90]}\"?",
                "back": sentence,
                "mastery": 0.0,
            }
        )
    return cards


def _mock_quiz(title, text, count):
    sents = _sentences(text)
    questions = []
    for i, sentence in enumerate(sents[:count]):
        questions.append(
            {
                "id": f"q{i}",
                "type": "truefalse",
                "topic": title,
                "difficulty": "medium",
                "question": sentence,
                "answer": True,
            }
        )
    return questions
