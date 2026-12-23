"""Rule-based adaptive scheduling.

Not LLM-driven on purpose: a deterministic planner is easier to reason
about and test than one subject to model variance, and "adapt the plan
to quiz scores and flashcard mastery" is a well-defined ranking problem,
not a generation one.
"""

from datetime import datetime, timedelta

TASK_DURATIONS = {"flashcards": 15, "quiz": 15, "reading": 25}
DAY_LABELS = ["Today", "Tomorrow"]


def build_schedule(materials, flashcards_by_material, start_date, days=4, tasks_per_day=2):
    ranked = sorted(materials, key=lambda m: m.get("mastery", 0))

    schedule = []
    cursor = 0
    for day_offset in range(days):
        date = start_date + timedelta(days=day_offset)
        label = DAY_LABELS[day_offset] if day_offset < len(DAY_LABELS) else date.strftime("%a, %b %d")
        tasks = []
        for _ in range(tasks_per_day):
            if not ranked:
                break
            material = ranked[cursor % len(ranked)]
            cursor += 1
            task_type = _pick_task_type(material, flashcards_by_material.get(material["id"], []))
            tasks.append(
                {
                    "id": f"t-{date.strftime('%Y%m%d')}-{len(tasks)}",
                    "time": _time_slot(len(tasks)),
                    "title": _task_title(material, task_type),
                    "type": task_type,
                    "duration": TASK_DURATIONS[task_type],
                    "done": False,
                    "materialId": material["id"],
                }
            )
        schedule.append({"date": date.strftime("%Y-%m-%d"), "label": label, "tasks": tasks})
    return schedule


def _pick_task_type(material, cards):
    if material.get("mastery", 0) < 60 and cards:
        return "flashcards"
    if material.get("quizReady"):
        return "quiz"
    return "reading"


def _task_title(material, task_type):
    if task_type == "flashcards":
        return f"Flashcards: {material['title']}"
    if task_type == "quiz":
        return f"Quiz: {material['title']}"
    return f"Review: {material['title']}"


def _time_slot(index):
    hour = 17 + index
    period = "PM" if hour >= 12 else "AM"
    hour12 = hour - 12 if hour > 12 else hour
    return f"{hour12}:00 {period}"
