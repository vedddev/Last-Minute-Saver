TEXT_LIMITS = {
    "title": 200,
    "description": None,
    "deadline": 100,
    "priority": 20,
    "status": 30,
    "category": 50
}


def clean_estimate(value):
    """Return whole minutes, or None when no estimate was given."""

    if value is None or value == "":
        return None

    try:
        minutes = int(value)
    except (TypeError, ValueError, OverflowError):
        raise ValueError("Estimated time must be a whole number of minutes.")

    if isinstance(value, bool) or not 0 <= minutes <= 100000:
        raise ValueError("Estimated time must be between 0 and 100000 minutes.")

    return minutes or None


def clean_task(data):
    """Validate the task fields present in data. Raises ValueError."""

    cleaned = {}

    for field, limit in TEXT_LIMITS.items():

        if field not in data:
            continue

        value = data[field]

        if value is not None and not isinstance(value, str):
            raise ValueError(f"{field.capitalize()} must be text.")

        value = (value or "").strip() or None

        if value and limit and len(value) > limit:
            raise ValueError(
                f"{field.capitalize()} must be at most {limit} characters."
            )

        cleaned[field] = value

    if "title" in cleaned and not cleaned["title"]:
        raise ValueError("Title is required.")

    if "estimated_time" in data:
        cleaned["estimated_time"] = clean_estimate(data["estimated_time"])

    return cleaned
