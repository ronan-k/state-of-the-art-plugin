from datetime import datetime, timezone


def current_time():
    """Now, as a naive datetime in UTC, like the `at` values in the store."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def send_due(reminders, now=None):
    """Reminders whose time has come."""
    now = now or current_time()
    return [reminder for reminder in reminders if reminder["at"] <= now]
