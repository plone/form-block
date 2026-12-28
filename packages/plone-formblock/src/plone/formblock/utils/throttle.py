from collections import deque
from threading import Lock

import time


class Throttle:
    """Limit how often an event can happen for a key.

    The events are kept in memory, so the limit applies to each Zope process.
    """

    def __init__(self, limit: int, period: int):
        """Initialize the throttle.

        :param limit: Number of events allowed for a key in the period.
        :param period: Length of the period, in seconds.
        """
        self.limit = limit
        self.period = period
        self._events: dict[str, deque[float]] = {}
        self._lock = Lock()

    def _prune(self, now: float) -> None:
        """Forget the events older than the period."""
        for key, events in list(self._events.items()):
            while events and events[0] <= now - self.period:
                events.popleft()
            if not events:
                del self._events[key]

    def is_exhausted(self, key: str) -> bool:
        """Check if the limit was reached for a key, without adding an event."""
        with self._lock:
            self._prune(time.monotonic())
            return len(self._events.get(key, ())) >= self.limit

    def hit(self, key: str) -> bool:
        """Add an event for a key.

        :param key: The key to limit.
        :returns: False if the limit was already reached.
        """
        with self._lock:
            now = time.monotonic()
            self._prune(now)
            events = self._events.setdefault(key, deque())
            if len(events) >= self.limit:
                return False
            events.append(now)
            return True

    def clear(self) -> None:
        """Forget all events."""
        with self._lock:
            self._events.clear()
