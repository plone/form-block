from plone.formblock.utils import throttle

import pytest


@pytest.fixture
def clock(monkeypatch):
    """A clock that a test can move."""

    class Clock:
        now = 1000.0

        def monotonic(self) -> float:
            return self.now

    clock = Clock()
    monkeypatch.setattr(throttle, "time", clock)
    return clock


def test_limit_applies_per_key(clock):
    limiter = throttle.Throttle(limit=2, period=60)
    assert [limiter.hit("a") for _ in range(3)] == [True, True, False]
    assert limiter.is_exhausted("a") is True
    assert limiter.hit("b") is True


def test_events_expire(clock):
    limiter = throttle.Throttle(limit=1, period=60)
    assert limiter.hit("a") is True
    clock.now += 61
    assert limiter.is_exhausted("a") is False
    assert limiter._events == {}
    assert limiter.hit("a") is True
