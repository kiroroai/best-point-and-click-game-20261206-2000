// input.js: mouse and keyboard for the game. Clicks map canvas pixels to
// hotspots or inventory slots; Tab cycles every reachable control in visual
// order, Enter uses it, Esc closes a zoom or ends the title, M mutes, R
// restarts. Every control reachable by mouse is reachable by keyboard, with
// a visible amber focus ring drawn by render.

export function createInput(canvas, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onPointerDown(event) {
    handlers.sound.unlock();
    const point = toCanvas(event);
    handlers.onPress(point);
  }

  function onPointerMove(event) {
    handlers.onHover(toCanvas(event));
  }

  function onKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      handlers.onTab(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handlers.onEnter();
      return;
    }
    if (event.key === 'Escape') {
      handlers.onEscape();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      handlers.onMute();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      handlers.onRestart();
    }
  }

  function onPointerLeave() {
    handlers.onHover({ x: -10, y: -10 });
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('keydown', onKeyDown);

  return {
    detach() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}

export function pointInRect(point, rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  );
}
