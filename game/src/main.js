// main.js: boots the game, runs the loop, wires input to world, and stages
// screenshots. Two scenes, one loop: update the walk, draw the scene, draw
// the HUD. The ?shot= parameter stages a fixed scene for screenshots and
// sets window.__shotReady once two frames have painted, which is the signal
// the screenshot driver waits for.

import { VIEW, TUNING } from './config.js';
import { makeRng, int, range } from './random.js';
import { createSoundBank } from './audio.js';
import { createInput, pointInRect } from './input.js';
import {
  createWorld,
  visibleHotspots,
  requestAction,
  updateWalk,
  restart,
  say,
  inventoryItems,
} from './world.js';
import { drawScene } from './render.js';
import { drawDialogue, drawInventory, drawTitle, drawEnding, stripSlots } from './screens.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = createWorld();
const sound = createSoundBank();

// A read-only handle for play-testing and screenshots: the state the game
// is in, nothing else. The game never reads it back.
window.__gameState = world;

// Seeded ambient dressing: stars and gulls placed once, fixed for shots.
const rng = makeRng(TUNING.seed);
const rngState = {
  stars: Array.from({ length: 26 }, () => ({
    x: int(rng, 8, 372),
    y: int(rng, 8, 120),
    a: range(rng, 0.35, 0.95),
  })),
  gulls: [
    { x: int(rng, 30, 200), y: int(rng, 30, 90) },
    { x: int(rng, 120, 300), y: int(rng, 50, 110) },
    { x: int(rng, 200, 340), y: int(rng, 20, 70) },
  ],
};

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(world, shot);

let lastTime = performance.now();
let framesPainted = 0;
let endChimePlayed = false;

// World actions announce themselves with one named event; main plays the
// matching synthesized sound once, so rules stay in world and audio in audio.
function playWorldEvent(event) {
  if (!event) return;
  if (event === 'purr') sound.purr();
  else if (event === 'jingle') sound.jingle();
  else if (event === 'pour') sound.pour();
  else if (event === 'strike') sound.strike();
  else if (event === 'click') sound.click();
}

function focusables() {
  const spots = visibleHotspots(world).map((s) => s.id);
  const items = inventoryItems(world).map((item) => `inv:${item.id}`);
  return [...spots, ...items];
}

function activateFocused() {
  const id = world.focusId;
  if (!id) return;
  if (id.startsWith('inv:')) {
    const item = id.slice(4);
    world.selected = world.selected === item ? null : item;
    sound.click();
    return;
  }
  if (world.phase === 'title') {
    world.phase = 'play';
    sound.click();
    return;
  }
  requestAction(world, id);
  sound.click();
}

function cycleFocus(direction) {
  const list = focusables();
  if (list.length === 0) return;
  const current = list.indexOf(world.focusId);
  const next = (current + direction + list.length) % list.length;
  world.focusId = list[next];
  const spot = visibleHotspots(world).find((s) => s.id === world.focusId);
  world.hoverId = spot ? spot.id : null;
}

function pressAt(point) {
  if (world.phase === 'title') {
    world.phase = 'play';
    sound.click();
    return;
  }
  if (world.phase === 'end') return;
  // Inventory slots first: selecting an object, then using it elsewhere.
  for (const slot of stripSlots(world)) {
    if (pointInRect(point, slot.rect)) {
      world.selected = world.selected === slot.id ? null : slot.id;
      sound.click();
      return;
    }
  }
  // Then hotspots. Mira's own rect overlaps the lamp when she stands beside
  // it, so she is tested last: the key first (it hides behind the
  // telescope), then the room's objects, then Mira herself.
  const spots = visibleHotspots(world);
  const ordered = [
    ...spots.filter((s) => s.id === 'key'),
    ...spots.filter((s) => s.id !== 'key' && s.id !== 'mira'),
    ...spots.filter((s) => s.id === 'mira'),
  ];
  for (const spot of ordered) {
    if (pointInRect(point, spot.rect)) {
      world.focusId = spot.id;
      requestAction(world, spot.id);
      sound.click();
      return;
    }
  }
  // Clicking empty floor walks Mira there.
  if (point.y < 600) {
    world.miraTargetX = Math.max(120, Math.min(1180, point.x));
    world.walking = Math.abs(world.miraTargetX - world.miraX) > 20;
    world.pendingAction = null;
  }
}

function hoverAt(point) {
  if (world.phase !== 'play') {
    world.hoverId = null;
    return;
  }
  const spots = visibleHotspots(world);
  const found = spots.find((spot) => pointInRect(point, spot.rect));
  world.hoverId = found ? found.id : null;
  canvas.style.cursor = found ? 'pointer' : 'default';
}

createInput(canvas, {
  sound,
  onPress: pressAt,
  onHover: hoverAt,
  onTab: cycleFocus,
  onEnter: activateFocused,
  onEscape: () => {
    if (world.selected) world.selected = null;
    else if (world.phase === 'title') world.phase = 'play';
  },
  onMute: () => {
    world.muted = sound.toggleMute();
    say(world, world.muted ? 'The room goes quiet.' : 'The room hums again.');
  },
  onRestart: () => {
    restart(world);
    sound.stopHum();
  },
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  world.time += dt;
  if (world.phase === 'play') updateWalk(world, dt);
  if (world.lastEvent) {
    playWorldEvent(world.lastEvent);
    world.lastEvent = null;
  }
  if (world.lampLit) sound.startHum();
  if (world.phase === 'end' && !endChimePlayed) {
    endChimePlayed = true;
    sound.chime();
  }
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawScene(ctx, world, rngState);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.phase === 'title') drawTitle(ctx, world);
  if (world.phase === 'end') drawEnding(ctx, world);
  framesPainted += 1;
  if (shot && framesPainted >= 2 && !window.__shotReady) {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
