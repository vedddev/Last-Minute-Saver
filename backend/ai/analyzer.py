from collections import Counter
from datetime import datetime, timedelta

from utils.helper import is_completed, parse_deadline


def current_streak(days, today):
    """Count consecutive days with a completed task, up to today or yesterday."""

    day = today if today in days else today - timedelta(days=1)
    streak = 0

    while day in days:
        streak += 1
        day -= timedelta(days=1)

    return streak


def find_high_risk(tasks, now):

    high_risk = []

    for task in tasks:

        deadline = parse_deadline(task.deadline)

        if deadline is None:
            continue

        hours_left = (deadline - now).total_seconds() / 3600
        estimated_hours = (task.estimated_time or 0) / 60

        if hours_left <= estimated_hours:

            high_risk.append({
                "title": task.title,
                "risk": "High",
                "completion_probability": 5,
                "reason": "Not enough time before deadline.",
                "recommendation": "Start immediately."
            })

    return high_risk


def analyze_tasks(tasks):

    now = datetime.now()
    today = now.date()

    completed = [t for t in tasks if is_completed(t)]
    unfinished = [t for t in tasks if not is_completed(t)]

    # Tasks completed before completed_at existed have no completion date,
    # so they only count towards the completion rate
    dated = [t for t in completed if t.completed_at]

    per_day = Counter(t.completed_at.date() for t in dated)

    # Last 7 days, oldest first
    week = [today - timedelta(days=n) for n in range(6, -1, -1)]

    weekly = [
        {"label": day.strftime("%a"), "value": per_day[day]}
        for day in week
    ]

    # Last 4 weeks (Monday to Sunday), oldest first
    monday = today - timedelta(days=today.weekday())

    monthly = []

    for n in range(3, -1, -1):
        start = monday - timedelta(weeks=n)
        monthly.append({
            "label": start.strftime("%b %d"),
            "value": sum(per_day[start + timedelta(days=d)] for d in range(7))
        })

    per_weekday = Counter(t.completed_at.strftime("%A") for t in dated)

    focus_minutes = sum(
        t.estimated_time or 0
        for t in dated
        if t.completed_at.date() >= week[0]
    )

    with_deadline = [
        (t.completed_at, parse_deadline(t.deadline))
        for t in dated
        if parse_deadline(t.deadline)
    ]

    on_time = sum(done <= deadline for done, deadline in with_deadline)

    completion_rate = (
        round(len(completed) / len(tasks) * 100)
        if tasks
        else 0
    )

    high_risk = find_high_risk(unfinished, now)

    insights = []

    if tasks and completion_rate < 60:
        insights.append(
            "Your task completion rate is low. Finish pending work before creating new tasks."
        )

    if high_risk:
        insights.append(
            f"{len(high_risk)} task(s) are at high risk."
        )

    if completion_rate > 80:
        insights.append(
            "Excellent productivity! You've completed most of your tasks."
        )

    return {

        "productivity_score": max(100 - 15 * len(high_risk), 0),

        "completion_rate": completion_rate,

        # None until a task with a deadline has been completed
        "on_time_rate": (
            round(on_time / len(with_deadline) * 100)
            if with_deadline
            else None
        ),

        "completed_tasks": len(completed),

        "total_tasks": len(tasks),

        "focus_time": round(focus_minutes / 60, 1),

        "streak": current_streak(per_day, today),

        "weekly": weekly if any(d["value"] for d in weekly) else [],

        "monthly": monthly if any(w["value"] for w in monthly) else [],

        "most_productive_day": (
            per_weekday.most_common(1)[0][0]
            if per_weekday
            else None
        ),

        "insights": insights,

        "high_risk_tasks": high_risk
    }
