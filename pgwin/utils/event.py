import inspect
from typing import Literal
import weakref

import pygame


class Event:
    _callbacks = {}
    _events = []

    _pressed_keys = set()
    _released_keys = set()
    _holded_keys = set()

    @classmethod
    def _dispatch(cls, key_tuple, *args):
        """Helper to invoke callbacks, dereference weak references, and prune dead objects."""
        if key_tuple not in cls._callbacks:
            return

        alive_funcs = []
        for func_ref in cls._callbacks[key_tuple]:
            # Dereference weakref if needed, otherwise use direct reference
            func = (
                func_ref()
                if isinstance(func_ref, weakref.WeakMethod)
                else func_ref
            )

            if func is not None:
                func(*args)
                alive_funcs.append(func_ref)

        # Automatically clean up callbacks of dead instances
        cls._callbacks[key_tuple] = alive_funcs

    @classmethod
    def update_events(cls):
        cls._pressed_keys.clear()
        cls._released_keys.clear()
        cls._events = pygame.event.get()

        for event in cls._events:
            # Handle generic pygame event callbacks (passes `event` as argument)
            cls._dispatch(("event", event.type, None), event)

            # Handle key down callbacks
            if event.type == pygame.KEYDOWN:
                cls._pressed_keys.add(event.key)
                cls._holded_keys.add(event.key)
                cls._dispatch(("key", event.key, "press"))

            # Handle key up callbacks
            if event.type == pygame.KEYUP:
                cls._released_keys.add(event.key)
                cls._holded_keys.discard(event.key)
                cls._dispatch(("key", event.key, "release"))

        # Handle key hold callbacks
        for (tag, key, mode) in list(cls._callbacks.keys()):
            if tag == "key" and mode == "hold" and key in cls._holded_keys:
                cls._dispatch(("key", key, "hold"))

    @classmethod
    def callback(
        cls,
        trigger,
        func,
        mode: Literal["press", "release", "hold", "event"] = "event",
    ):
        # Wrap bound methods in WeakMethod; leave functions/lambdas as-is
        ref = weakref.WeakMethod(func) if inspect.ismethod(func) else func

        if mode in ["press", "release", "hold"]:
            key_code = cls._parse_key(trigger)
            cls._callbacks.setdefault(("key", key_code, mode), []).append(ref)
        else:
            # trigger here is something like pygame.MOUSEBUTTONDOWN or pygame.QUIT
            cls._callbacks.setdefault(("event", trigger, None), []).append(ref)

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