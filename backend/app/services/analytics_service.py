"""Aggregates quiz results into score trends, topic mastery, and weak topics."""


def grade_answers(questions, submitted):
    """questions: list from the quiz bank. submitted: {question_id: value}.
    Returns (graded, score, total) where graded is a list of
    {questionId, topic, correct} for analytics + weak-topic detection.
    """
    graded = []
    score = 0
    for q in questions:
        value = submitted.get(q["id"])
        correct = _is_correct(q, value)
        graded.append({"questionId": q["id"], "topic": q["topic"], "correct": correct})
        score += 1 if correct else 0
    return graded, score, len(questions)


def _is_correct(question, value):
    if value is None:
        return False
    if question["type"] == "mcq":
        return value == question["answerIndex"]
    if question["type"] == "truefalse":
        return bool(value) == bool(question["answer"])
    if question["type"] == "short":
        return isinstance(value, str) and question["answer"].lower() in value.lower()
    return False


def update_topic_stats(store, graded):
    for item in graded:
        existing = store.get("topic_stats", item["topic"]) or {
            "topic": item["topic"],
            "correct": 0,
            "total": 0,
        }
        existing["correct"] += 1 if item["correct"] else 0
        existing["total"] += 1
        store.update("topic_stats", item["topic"], existing)


def topic_mastery(store):
    stats = store.list("topic_stats")
    return [
        {
            "topic": s["topic"],
            "mastery": round((s["correct"] / s["total"]) * 100) if s["total"] else 0,
        }
        for s in stats
    ]


def weak_topics(store, threshold=60, limit=5):
    mastery = topic_mastery(store)
    weak = [t for t in mastery if t["mastery"] < threshold]
    return sorted(weak, key=lambda t: t["mastery"])[:limit]


def score_trend(store):
    attempts = sorted(store.list("quiz_attempts"), key=lambda a: a["date"])
    return [
        {"date": a["date"], "score": round((a["score"] / a["total"]) * 100) if a["total"] else 0}
        for a in attempts
    ]
