from datetime import datetime

from flask import abort, request


def current_time():

    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def json_body():
    """Return the request's JSON object, or stop with a 400."""

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        abort(400, description="Request body must be a JSON object.")

    return data


def is_completed(task):

    return (task.status or "").lower() in ("completed", "done")


def parse_deadline(value):
    """Parse a stored deadline. A date without a time means the end of that day."""

    if not value:
        return None

    for fmt in ("%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M"):
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            pass

    try:
        return datetime.strptime(value, "%Y-%m-%d").replace(hour=23, minute=59)
    except ValueError:
        return None
