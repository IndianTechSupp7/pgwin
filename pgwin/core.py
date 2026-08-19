import numpy as np
from numpy.random import f
import pygame
from abc import ABC, abstractmethod

from .utils import Mouse
from .utils import Event


"""
!! this is the old engine, this is not working with this version!!
Example Usage

class App(Window):
    def setup(self):
        self.font = pygame.font.SysFont("Arial", 32)
        self.count = 0
        return {"press": {pygame.K_r: lambda: print("Szija")}} 
        # if the callback returns True, it will reset the events

    def update(self):
        if self.get_event(pygame.K_SPACE):
            self.count += 1

        text = self.font.render(str(self.count), True, (255, 255, 255))
        self.display.blit(text, (200, 200))


if __name__ == "__main__":
    App().run()

"""


class Window(ABC):
    size = np.array((840, 720), np.float32)
    display_scale = 1
    default_size = size
    w, h = 840, 720

    def __init__(self, size=(840, 720), display_scale=1, resizeable=True):
        pygame.init()

        Window.default_size = np.array(size, np.float32)
        self.resizeable = resizeable

        self.screen = pygame.display.set_mode(
            size, (pygame.RESIZABLE if self.resizeable else 0)
        )

        Window.display_scale = display_scale

        Window.size = np.array(self.screen.get_size())
        Window.w, Window.h = (
            Window.size[0] * Window.display_scale,
            Window.size[1] * Window.display_scale,
        )

        self.display = pygame.Surface((Window.w, Window.h), pygame.SRCALPHA)

        self.clock = pygame.time.Clock()
        self.dt = 0
        self._running = True

        Mouse.init_mouse(self.display_scale)
        Event.callback(pygame.QUIT, self.close)
        Event.callback(pygame.VIDEORESIZE, self._handle_resize)

    def _handle_resize(self, event):
        Window.size = np.array((event.w, event.h))
        Window.w, Window.h = Window.size * Window.display_scale
        self.display = pygame.Surface((Window.w, Window.h), pygame.SRCALPHA)

    def reset_default_size(self):
        self.screen = pygame.display.set_mode(
            self.default_size, (pygame.RESIZABLE if self.resizeable else 0)
        )
        Window.size = self.screen.get_size()
        Window.w, Window.h = (
            Window.size[0] * Window.display_scale,
            Window.size[1] * Window.display_scale,
        )
        self.display = pygame.Surface((Window.w, Window.h), pygame.SRCALPHA)

    @abstractmethod
    def setup(self):
        """Called once when the window is created (like __init__).
        """
        pass

    @abstractmethod
    def update(self):
        """Called repeatedly in the main loop."""
        pass

    def reload(self):
        self.setup()

    def run(self):
        self.reload()
        while self._running:
            Event.update_events()
            Mouse.update_mouse()
            self.dt = self.clock.tick(120) / 1000
            self.display.fill((0, 0, 0))

            self.update()

            self.screen.blit(
                pygame.transform.scale(self.display, self.screen.get_size())
            )
            pygame.display.update()

        pygame.quit()
        import sys
        sys.exit()

    def close(self, _):
        self._running = False
