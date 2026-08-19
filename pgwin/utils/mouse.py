from .event import Event
from typing import Literal

import numpy as np
import pygame


class Mouse:
    _rel = np.array((0.0, 0.0))
    _pos = np.array((0.0, 0.0))
    _scale = np.array((1.0, 1.0))
    _callbacks = {}

    _pressed_state = (False, False, False)
    _just_pressed_state = (False, False, False)
    _just_released_state = (False, False, False)

    _scroll_delta = 0

    @classmethod
    def _set_scroll(cls, event):
        cls._scroll_delta = event.y

    @classmethod
    def init_mouse(cls, scale=1):
        Event.callback(pygame.MOUSEWHEEL, cls._set_scroll, mode="event")
        cls._scale = scale

    @classmethod
    def update_mouse(cls):
        cls._pos = np.array(pygame.mouse.get_pos())
        cls._rel = np.array(pygame.mouse.get_rel())

        cls._pressed_state = pygame.mouse.get_pressed()
        cls._just_pressed_state = pygame.mouse.get_just_pressed()
        cls._just_released_state = pygame.mouse.get_just_released()

        for (state, btn, mode), funcs in cls._callbacks.items():
            triggered = False
            if state == "btn":
                if mode == "press" and cls._just_pressed_state[btn]:
                    triggered = True
                elif mode == "release" and cls._just_released_state[btn]:
                    triggered = True
                elif mode == "hold" and cls._pressed_state[btn]:
                    triggered = True
            elif state == "scroll":
                if cls._scroll_delta > 0 and btn == 0:
                    triggered = True
                elif cls._scroll_delta < 0 and btn == 1:
                    triggered = True
            if triggered:
                for func in funcs:
                    func()
        cls._scroll_delta = 0
        
    @classmethod
    def rel(cls):
        return cls._rel

    @classmethod
    def scroll(cls):
        return cls._scroll_delta

    @classmethod
    def pos(cls, scale=None):
        return cls._pos * (scale or cls._scale)

    @classmethod
    def press(cls, btn: Literal["left", "middle", "right"] = "left"):
        return pygame.mouse.get_just_pressed(["left", "middle", "right"].index(btn))

    @classmethod
    def release(cls, btn: Literal["left", "middle", "right"] = "left"):
        return pygame.mouse.get_just_released(["left", "middle", "right"].index(btn))

    @classmethod
    def callback(
        cls,
        func,
        btn: Literal["left", "middle", "right", "scroll_up", "scroll_down"] = "left",
        mode: Literal["press", "release", "hold"] = "press",
    ):
        scrolling = btn in ["scroll_up", "scroll_down"]
        key = (
            ("btn", ["left", "middle", "right"].index(btn), mode)
            if not scrolling
            else ("scroll", ["scroll_up", "scroll_down"].index(btn), mode)
        )
        cls._callbacks.setdefault(key, []).append(func)
