// config.js: tuning and palette for The Lantern Keeper's Cat.
// Every colour passes through PALETTE (Hallmark floor 1). Amber is spent only
// on the lamp, the beam and the selected inventory object, so the eye finds
// the goal first. No em dashes anywhere in game text (antislop R-02).

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  wall: '#4a3226',
  wallDark: '#38241a',
  floor: '#5d4128',
  floorDark: '#46301d',
  rug: '#7a3b2e',
  rugTrim: '#c98a4b',
  duskSky: '#16323c',
  duskHorizon: '#c97e3f',
  sea: '#1d4a55',
  seaDark: '#122f38',
  amber: '#f2a93b',
  amberBright: '#ffd27a',
  lampGlow: '#f7c65c',
  brass: '#b98a3e',
  brassDark: '#8a6528',
  wood: '#6b4423',
  woodLight: '#8a5a30',
  woodDark: '#4a2e1a',
  lampGlass: '#2e4a4d',
  cream: '#f3e6c8',
  paper: '#f7ecd2',
  ink: '#2a1e12',
  teal: '#2e6b6b',
  seaGlass: '#7fb5a3',
  cat: '#c96f2e',
  catDark: '#a8541f',
  miraDress: '#7a4a5e',
  miraHair: '#2e1f16',
  skin: '#e8b98d',
  chest: '#5a3a22',
  dialogueBg: '#f7ecd2',
  dialogueInk: '#2a1e12',
  stripBg: '#33241a',
  slotBg: '#4a3226',
  slotLine: '#6b4a2e',
  // The jetty is cold teal dusk, not cottage amber, so the second scene
  // reads as a different place in one frame.
  jettySky: '#0f2a33',
  jettySea: '#14383f',
  rock: '#1c2f36',
  plank: '#6b4a2e',
  plankDark: '#4a2e1a',
  shipGreen: '#8fce7a',
};

export const TUNING = {
  walkSpeed: 260,
  arriveDistance: 46,
  dialogueHoldMs: 4200,
  beamSweepSeconds: 7,
  shipsToSave: 3,
  seed: 20261206,
};

// Scene layout, one place, so render and input agree on every rect.
export const LAYOUT = {
  sceneBottom: 600,
  dialogueTop: 600,
  dialogueBottom: 652,
  stripTop: 652,
  window: { x: 80, y: 60, w: 380, h: 320 },
  chest: { x: 110, y: 470, w: 310, h: 130 },
  table: { x: 700, y: 470, w: 420, h: 130 },
  stove: { x: 1120, y: 380, w: 140, h: 220 },
  lamp: { x: 840, y: 350, w: 100, h: 120 },
  telescope: { x: 320, y: 320, w: 150, h: 80 },
  keyHook: { x: 465, y: 295, w: 40, h: 50 },
  cat: { x: 1120, y: 340, w: 140, h: 110 },
  // The cottage door, on the left wall, open from the start: the jetty must
  // be reachable mid-game, not only after the ending.
  door: { x: 8, y: 330, w: 64, h: 270 },
  miraHomeX: 600,
  // The jetty: planks over cold water, the lighthouse on its rock, three
  // ships on the horizon, the signal mirror mid-jetty.
  jettyDoor: { x: 8, y: 330, w: 64, h: 270 },
  mirror: { x: 520, y: 360, w: 110, h: 140 },
  ship1: { x: 280, y: 320, w: 100, h: 60 },
  ship2: { x: 600, y: 340, w: 100, h: 60 },
  ship3: { x: 990, y: 330, w: 110, h: 60 },
  catPost: { x: 1030, y: 380, w: 120, h: 90 },
  miraJettyHomeX: 300,
};
