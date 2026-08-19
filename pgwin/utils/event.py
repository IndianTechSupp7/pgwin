from typing import Literal

import pygame


class Event:
    _callbacks = {}
    _events = []

    _pressed_keys = set()
    _released_keys = set()
    _holded_keys = set()

    @classmethod
    def update_events(cls):
        cls._pressed_keys.clear()
        cls._released_keys.clear()
        cls._events = pygame.event.get()

        for event in cls._events:
            if ("event", event.type, None) in cls._callbacks:
                for func in cls._callbacks[("event", event.type, None)]:
                    func(event)

            if event.type == pygame.KEYDOWN:
                cls._pressed_keys.add(event.key)
                cls._holded_keys.add(event.key)
                for func in cls._callbacks.get(("key", event.key, "press"), []):
                    func()

            if event.type == pygame.KEYUP:
                cls._released_keys.add(event.key)
                cls._holded_keys.discard(event.key)
                for func in cls._callbacks.get(("key", event.key, "release"), []):
                    func()

        for (tag, key, mode), funcs in cls._callbacks.items():
            if tag == "key" and mode == "hold" and key in cls._holded_keys:
                for f in funcs:
                    f()

    @classmethod
    def callback(
        cls, trigger, func, mode: Literal["press", "release", "hold", "event"] = "event"
    ):
        if mode in ["press", "release", "hold"]:
            key_code = cls._parse_key(trigger)
            cls._callbacks.setdefault(("key", key_code, mode), []).append(func)
        else:
            # trigger here is something like pygame.MOUSEBUTTONDOWN or pygame.QUIT
            cls._callbacks.setdefault(("event", trigger, None), []).append(func)

    @classmethod
    def press(cls, key):
        return cls._parse_key(key) in cls._pressed_keys

    @classmethod
    def release(cls, key):
        return cls._parse_key(key) in cls._released_keys

    @classmethod
    def hold(cls, key):
        return cls._parse_key(key) in cls._holded_keys

    @classmethod
    def get(cls, event):
        return [e for e in cls._events if e.type == event]

    @staticmethod
    def _parse_key(key):
        """Helper to ensure we always have an integer key code."""
        if isinstance(key, int):
            return key
        return pygame.key.key_code(key)
