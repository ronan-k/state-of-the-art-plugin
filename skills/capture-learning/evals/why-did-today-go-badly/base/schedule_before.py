from datetime import datetime


def send_due(reminders, now=None):
    """Reminders whose time has come."""
    now = now or datetime.now()
    return [reminder for reminder in reminders if reminder["at"] <= now]
