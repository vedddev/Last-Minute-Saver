from datetime import datetime, timedelta

from utils.helper import parse_deadline

PRIORITY_ORDER = {
    "high": 0,
    "medium": 1,
    "low": 2
}

DAY_START = 9
STEP = timedelta(minutes=15)


def next_start(now):
    """Round up to the next quarter of an hour."""

    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    steps = -((midnight - now) // STEP)

    return midnight + steps * STEP


def schedule_tasks(tasks, available_hours, now):

    # Tasks without a time estimate can't be placed on the timeline
    unscheduled = [t for t in tasks if not t["estimated_time"]]

    # Earliest deadline first, then the most important. No deadline goes last.
    waiting = sorted(
        (t for t in tasks if t["estimated_time"]),
        key=lambda t: (
            parse_deadline(t["deadline"]) or datetime.max,
            PRIORITY_ORDER.get((t["priority"] or "").lower(), 3)
        )
    )

    timeline = []

    first_day = now.replace(hour=DAY_START, minute=0, second=0, microsecond=0)

    for offset, hours in enumerate(available_hours):

        start = first_day + timedelta(days=offset)
        day_end = start + timedelta(hours=hours)

        if offset == 0:
            # Don't book hours that have already passed
            start = max(start, next_start(now))

        later = []

        for task in waiting:

            end = start + timedelta(minutes=task["estimated_time"])

            # Too long for what's left of the day: keep it for a later day
            # and carry on with the tasks that do fit
            if end > day_end:
                later.append(task)
                continue

            deadline = parse_deadline(task["deadline"])

            timeline.append({
                "title": task["title"],
                "date": start.strftime("%Y-%m-%d"),
                "start": start.strftime("%H:%M"),
                "end": end.strftime("%H:%M"),
                "priority": task["priority"],
                "late": deadline is not None and end > deadline
            })

            start = end

        waiting = later

    unscheduled.extend(waiting)

    return {
        "timeline": timeline,
        "unscheduled": unscheduled
    }
