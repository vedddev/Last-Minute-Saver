from datetime import datetime, timedelta

PRIORITY_ORDER = {
    "high": 0,
    "medium": 1,
    "low": 2
}


def schedule_tasks(tasks, available_hours):

    # Tasks without a time estimate can't be placed on the timeline
    unscheduled = [t for t in tasks if not t["estimated_time"]]

    tasks = sorted(
        (t for t in tasks if t["estimated_time"]),
        key=lambda t: (
            PRIORITY_ORDER.get((t["priority"] or "").lower(), 3),
            t["deadline"] or "9999"  # no deadline sorts last
        )
    )

    timeline = []

    current_day = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)

    for hours in available_hours:

        remaining = hours * 60

        waiting = []

        for task in tasks:

            # Too long for what's left of today: keep it for a later day
            # and carry on with the tasks that do fit
            if task["estimated_time"] > remaining:
                waiting.append(task)
                continue

            start = current_day

            end = start + timedelta(minutes=task["estimated_time"])

            timeline.append({
                "title": task["title"],
                "date": start.strftime("%Y-%m-%d"),
                "start": start.strftime("%H:%M"),
                "end": end.strftime("%H:%M"),
                "priority": task["priority"]
            })

            current_day = end
            remaining -= task["estimated_time"]

        tasks = waiting

        current_day = current_day.replace(hour=9, minute=0) + timedelta(days=1)

    unscheduled.extend(tasks)

    return {
        "timeline": timeline,
        "unscheduled": unscheduled
    }