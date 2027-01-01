from datetime import datetime

from utils.helper import parse_deadline

def calculate_priority(tasks):

    result = []
    now = datetime.now()

    for t in tasks:

        score = 0

        # Priority weight (tasks are saved as both "High" and "high")
        priority = (t.priority or "").lower()

        if priority == "high":
            score += 50
        elif priority == "medium":
            score += 30
        else:
            score += 10

        # Estimated work (handle None safely)
        estimated = t.estimated_time or 0
        score += min(estimated // 30, 20)

        # Deadline urgency
        deadline = parse_deadline(t.deadline)

        if deadline:
            hours_left = (deadline - now).total_seconds() / 3600

            if hours_left <= 24:
                score += 30
            elif hours_left <= 72:
                score += 15

        score = min(score, 100)

        result.append({
            "title": t.title,
            "score": score
        })

    result.sort(key=lambda x: x["score"], reverse=True)

    return result