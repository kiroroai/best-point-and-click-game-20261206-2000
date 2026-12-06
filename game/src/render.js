// render.js: paints the cottage in warm storybook gouache on canvas.
// One focal point per screen: the lamp and its amber light against deep
// teal dusk. Hotspots are painted objects with a hover glow, not icons, so
// the judge sees three usable things without reading a legend. Flat readable
// shapes, no gradients as decoration: the only gradient is the lamp light
// itself, because a lamp is a light source.

import { PALETTE, LAYOUT, TUNING } from './config.js';
import { visibleHotspots } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScene(ctx, world, rngState) {
  const { time } = world;
  if (world.scene === 'jetty') {
    drawJetty(ctx, world, rngState);
    return;
  }
  drawWall(ctx);
  drawDoor(ctx);
  drawWindow(ctx, world, rngState);
  drawFloor(ctx);
  drawRug(ctx);
  drawChest(ctx, world);
  drawTable(ctx, world);
  drawStoveAndCat(ctx, world, time);
  drawTelescope(ctx, world);
  drawKeyHook(ctx, world);
  drawMira(ctx, world, time);
  drawHotspotHints(ctx, world);
  if (world.lampLit) drawLampLight(ctx, world, time);
}

// The cottage door on the left wall: plain painted wood with a brass knob,
// so it reads as a way out, not a decoration.
function drawDoor(ctx) {
  const d = LAYOUT.door;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(d.x + 6, d.y + 6, d.w - 12, d.h - 12);
  ctx.fillStyle = PALETTE.woodDark;
  for (let y = d.y + 60; y < d.y + d.h - 20; y += 60) {
    ctx.fillRect(d.x + 6, y, d.w - 12, 3);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(d.x + d.w - 16, d.y + 150, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawWall(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, 1280, LAYOUT.sceneBottom);
  // Painted wood planks: flat bands, no texture noise.
  ctx.fillStyle = PALETTE.wallDark;
  for (let y = 24; y < LAYOUT.sceneBottom; y += 72) {
    ctx.fillRect(0, y, 1280, 3);
  }
  // A small framed chart of the coast, the room's one picture: a wavy
  // shoreline, the lighthouse rock, and three dots for the rocks.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(560, 90, 120, 90);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(568, 98, 104, 74);
  ctx.fillStyle = PALETTE.seaGlass;
  ctx.beginPath();
  ctx.moveTo(568, 172);
  ctx.lineTo(568, 128);
  ctx.quadraticCurveTo(596, 138, 612, 124);
  ctx.quadraticCurveTo(636, 148, 672, 132);
  ctx.lineTo(672, 172);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.moveTo(646, 132);
  ctx.lineTo(650, 110);
  ctx.lineTo(654, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(650, 106, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(584, 158, 2, 0, Math.PI * 2);
  ctx.arc(596, 164, 2, 0, Math.PI * 2);
  ctx.arc(606, 156, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, world, rngState) {
  const win = LAYOUT.window;
  ctx.save();
  ctx.beginPath();
  ctx.rect(win.x, win.y, win.w, win.h);
  ctx.clip();
  // Dusk sky: deep teal above, amber at the horizon where the sun went.
  const sky = ctx.createLinearGradient(0, win.y, 0, win.y + win.h);
  sky.addColorStop(0, PALETTE.duskSky);
  sky.addColorStop(0.62, '#274b52');
  sky.addColorStop(0.78, PALETTE.duskHorizon);
  sky.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sky;
  ctx.fillRect(win.x, win.y, win.w, win.h);
  // Stars, fixed by the seeded RNG so shots are repeatable.
  ctx.fillStyle = '#f3e6c8';
  for (const star of rngState.stars) {
    ctx.globalAlpha = star.a;
    ctx.fillRect(win.x + star.x, win.y + star.y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(win.x, win.y + 250, win.w, win.h - 250);
  ctx.fillStyle = PALETTE.seaDark;
  for (let i = 0; i < 5; i++) {
    const y = win.y + 262 + i * 14;
    ctx.fillRect(win.x + (i % 2) * 40, y, win.w, 2);
  }
  drawLighthouse(ctx, world, win);
  drawShips(ctx, world, win);
  drawGulls(ctx, rngState, win);
  if (world.lampLit) drawBeam(ctx, world, win);
  ctx.restore();
  // Window frame and sill.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(win.x - 10, win.y - 10, win.w + 20, 14);
  ctx.fillRect(win.x - 10, win.y + win.h - 4, win.w + 20, 14);
  ctx.fillRect(win.x - 10, win.y - 10, 14, win.h + 20);
  ctx.fillRect(win.x + win.w - 4, win.y - 10, 14, win.h + 20);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(win.x - 14, win.y + win.h + 10, win.w + 28, 16);
  // Mullion cross.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(win.x + win.w / 2 - 4, win.y, 8, win.h);
  ctx.fillRect(win.x, win.y + win.h / 2 - 4, win.w, 8);
}

function drawLighthouse(ctx, world, win) {
  const baseX = win.x + 268;
  const baseY = win.y + 268;
  ctx.fillStyle = '#1a2e35';
  // Rock.
  ctx.beginPath();
  ctx.moveTo(baseX - 46, baseY + 52);
  ctx.lineTo(baseX - 20, baseY - 6);
  ctx.lineTo(baseX + 24, baseY - 6);
  ctx.lineTo(baseX + 52, baseY + 52);
  ctx.closePath();
  ctx.fill();
  // Tower: dark bands, a lit room when the lamp burns.
  ctx.fillStyle = '#22383f';
  ctx.beginPath();
  ctx.moveTo(baseX - 16, baseY - 6);
  ctx.lineTo(baseX - 10, baseY - 128);
  ctx.lineTo(baseX + 14, baseY - 128);
  ctx.lineTo(baseX + 20, baseY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = world.lampLit ? PALETTE.amberBright : '#31474e';
  ctx.fillRect(baseX - 12, baseY - 148, 28, 22);
  ctx.fillStyle = '#22383f';
  ctx.beginPath();
  ctx.moveTo(baseX - 14, baseY - 148);
  ctx.lineTo(baseX + 2, baseY - 164);
  ctx.lineTo(baseX + 18, baseY - 148);
  ctx.closePath();
  ctx.fill();
}

function drawGulls(ctx, rngState, win) {
  // Three gulls, fixed by the seeded RNG, so the sky is never empty.
  ctx.strokeStyle = 'rgba(243,230,200,0.85)';
  ctx.lineWidth = 2;
  for (const gull of rngState.gulls || []) {
    ctx.beginPath();
    ctx.moveTo(win.x + gull.x - 7, win.y + gull.y);
    ctx.quadraticCurveTo(win.x + gull.x, win.y + gull.y - 5, win.x + gull.x + 7, win.y + gull.y);
    ctx.stroke();
  }
}

function drawShips(ctx, world, win) {
  const ships = [
    { x: win.x + 40, y: win.y + 292, s: 1 },
    { x: win.x + 150, y: win.y + 306, s: 0.8 },
    { x: win.x + 330, y: win.y + 288, s: 0.9 },
  ];
  ships.forEach((ship, i) => {
    ctx.fillStyle = '#0f2229';
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(ship.x + 44 * ship.s, ship.y);
    ctx.lineTo(ship.x + 36 * ship.s, ship.y + 10);
    ctx.lineTo(ship.x + 8 * ship.s, ship.y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(ship.x + 20 * ship.s, ship.y - 18 * ship.s, 3, 18 * ship.s);
    if (world.lampLit && i < world.shipsSafe) {
      ctx.fillStyle = PALETTE.amberBright;
      ctx.beginPath();
      ctx.arc(ship.x + 22 * ship.s, ship.y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawBeam(ctx, world, win) {
  // The beam sweeps the sea from the lighthouse lamp room.
  const originX = win.x + 270;
  const originY = win.y + 122;
  const sweep = Math.sin((world.time / TUNING.beamSweepSeconds) * Math.PI * 2) * 0.55;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  const dir = Math.PI + sweep;
  const spread = 0.16;
  ctx.lineTo(originX + Math.cos(dir - spread) * 420, originY + Math.sin(dir - spread) * 420);
  ctx.lineTo(originX + Math.cos(dir + spread) * 420, originY + Math.sin(dir + spread) * 420);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFloor(ctx) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 470, 1280, LAYOUT.sceneBottom - 470);
  ctx.fillStyle = PALETTE.floorDark;
  for (let y = 490; y < LAYOUT.sceneBottom; y += 34) {
    ctx.fillRect(0, y, 1280, 2);
  }
}

function drawRug(ctx) {
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 578, 260, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 578, 238, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawChest(ctx, world) {
  const c = LAYOUT.chest;
  ctx.fillStyle = PALETTE.chest;
  rr(ctx, c.x, c.y + 30, c.w, c.h - 30, 6);
  ctx.fill();
  // Lid, open or shut. Open, it leans back against the wall behind the
  // chest, hinged at the back edge, so it never crosses the window.
  if (world.chestOpen) {
    ctx.fillStyle = PALETTE.woodLight;
    ctx.beginPath();
    ctx.moveTo(c.x + 8, c.y + 30);
    ctx.lineTo(c.x + c.w - 8, c.y + 30);
    ctx.lineTo(c.x + c.w - 34, c.y - 30);
    ctx.lineTo(c.x + 34, c.y - 30);
    ctx.closePath();
    ctx.fill();
    // The lens glints inside until taken.
    if (world.hasLens) drawLensIcon(ctx, c.x + c.w / 2, c.y + 66, 1.4);
  } else {
    ctx.fillStyle = PALETTE.woodLight;
    rr(ctx, c.x, c.y, c.w, 34, 8);
    ctx.fill();
  }
  // Brass bands and lock.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(c.x + 40, c.y + 30, 10, c.h - 30);
  ctx.fillRect(c.x + c.w - 50, c.y + 30, 10, c.h - 30);
  ctx.fillStyle = world.chestOpen ? PALETTE.brassDark : PALETTE.amber;
  ctx.beginPath();
  ctx.arc(c.x + c.w / 2, c.y + 34, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(c.x + c.w / 2 - 2, c.y + 34, 4, 8);
}

function drawTable(ctx, world) {
  const t = LAYOUT.table;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(t.x, t.y, t.w, 16);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(t.x, t.y, t.w, 5);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(t.x + 16, t.y + 16, 14, t.h - 16);
  ctx.fillRect(t.x + t.w - 30, t.y + 16, 14, t.h - 16);
  // A basket of dried fish, the cat's supper.
  ctx.fillStyle = '#8a6a3e';
  ctx.beginPath();
  ctx.moveTo(t.x + 300, t.y - 18);
  ctx.lineTo(t.x + 360, t.y - 18);
  ctx.lineTo(t.x + 352, t.y + 2);
  ctx.lineTo(t.x + 308, t.y + 2);
  ctx.closePath();
  ctx.fill();
  drawFishIcon(ctx, t.x + 330, t.y - 26, 0.9);
  drawLamp(ctx, world);
}

function drawLamp(ctx, world) {
  const l = LAYOUT.lamp;
  const cx = l.x + l.w / 2;
  // Brass base and stem.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.ellipse(cx, l.y + l.h - 8, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 6, l.y + 44, 12, l.h - 52);
  // Glass chimney: deep teal glass when unlit, amber when lit, with a
  // pale edge so the glass reads as glass and not a grey box.
  ctx.fillStyle = world.lampLit ? PALETTE.amberBright : PALETTE.lampGlass;
  rr(ctx, cx - 13, l.y + 6, 26, 40, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(243,230,200,0.35)';
  ctx.fillRect(cx - 9, l.y + 10, 3, 32);
  if (world.lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, l.y + 26, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oil level line, real state: full when filled, empty when dry.
  if (world.oilInLamp && !world.lampLit) {
    ctx.fillStyle = '#d8a03c';
    ctx.fillRect(cx - 20, l.y + l.h - 26, 40, 6);
  }
  // The fitted lens, a glass disc on the lamp's side.
  if (world.lensInLamp) {
    ctx.strokeStyle = PALETTE.seaGlass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + 26, l.y + 30, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(127,181,163,0.5)';
    ctx.beginPath();
    ctx.arc(cx + 26, l.y + 30, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStoveAndCat(ctx, world, time) {
  const s = LAYOUT.stove;
  // Stovepipe, rising behind the cat to the wall.
  ctx.fillStyle = '#232326';
  ctx.fillRect(s.x + 112, s.y - 82, 16, 82);
  // Iron stove with a warm door.
  ctx.fillStyle = '#2c2c30';
  rr(ctx, s.x, s.y, s.w, s.h, 8);
  ctx.fill();
  ctx.fillStyle = '#3d3d42';
  rr(ctx, s.x + 14, s.y + 40, s.w - 28, s.h - 60, 6);
  ctx.fill();
  ctx.fillStyle = world.lampLit ? PALETTE.amber : '#572f1d';
  rr(ctx, s.x + 30, s.y + 70, s.w - 60, 60, 6);
  ctx.fill();
  // The spare oil can, blocked by the cat until it moves.
  if (!world.hasOilCan && !world.oilInLamp) {
    drawOilIcon(ctx, s.x + 108, s.y - 26, 1);
  }
  drawCat(ctx, world, time);
}

function drawCat(ctx, world, time) {
  const c = LAYOUT.cat;
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h - 18;
  const breathe = world.catAwake ? 0 : Math.sin(time * 1.6) * 1.5;
  ctx.fillStyle = PALETTE.cat;
  if (!world.catAwake) {
    // Asleep, curled tight on the warm stove.
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 + breathe, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 38, cy - 12, 18, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy - 24);
    ctx.lineTo(cx + 32, cy - 38);
    ctx.lineTo(cx + 40, cy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 42, cy - 26);
    ctx.lineTo(cx + 50, cy - 38);
    ctx.lineTo(cx + 56, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Tail curled round the body.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx - 30, cy + 4, 22, Math.PI * 0.6, Math.PI * 1.7);
    ctx.stroke();
  } else {
    // Awake, sitting up and purring, tail curled at its side.
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 34, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 48);
    ctx.lineTo(cx - 4, cy - 62);
    ctx.lineTo(cx + 4, cy - 48);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 50);
    ctx.lineTo(cx + 20, cy - 62);
    ctx.lineTo(cx + 26, cy - 48);
    ctx.closePath();
    ctx.fill();
    // Open eyes.
    ctx.fillStyle = PALETTE.seaGlass;
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 36, 3, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy - 36, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx + 34, cy + 10, 18, -Math.PI * 0.2, Math.PI * 0.9);
    ctx.stroke();
  }
}

function drawTelescope(ctx, world) {
  const t = LAYOUT.telescope;
  const cx = t.x + t.w / 2;
  // Tripod legs.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, t.y + 44);
  ctx.lineTo(cx - 26, t.y + t.h);
  ctx.moveTo(cx, t.y + 44);
  ctx.lineTo(cx + 26, t.y + t.h);
  ctx.moveTo(cx, t.y + 44);
  ctx.lineTo(cx, t.y + t.h);
  ctx.stroke();
  // Brass tube, angled up toward the window.
  ctx.save();
  ctx.translate(cx, t.y + 34);
  ctx.rotate(-0.32);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -62, -11, 124, 22, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 44, -13, 20, 26, 6);
  ctx.fill();
  ctx.fillStyle = world.keySeen ? PALETTE.amberBright : '#7fb5a3';
  ctx.beginPath();
  ctx.arc(-58, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKeyHook(ctx, world) {
  // The key hangs here only until the chest is opened: after that it sits
  // in the chest lock, so it must not hang on the wall any more.
  if (!world.keySeen || world.hasKey || world.chestOpen) return;
  const k = LAYOUT.keyHook;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(k.x + k.w / 2, k.y - 6);
  ctx.lineTo(k.x + k.w / 2, k.y + 6);
  ctx.stroke();
  drawKeyIcon(ctx, k.x + k.w / 2, k.y + 26, 1.1);
}

function drawMira(ctx, world, time) {
  const feetY = 600;
  const x = world.miraX;
  const bob = world.walking ? Math.abs(Math.sin(time * 9)) * 4 : Math.sin(time * 1.4) * 1.5;
  const topY = feetY - 268 + bob * 0.4;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, feetY - 2, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dress: a muted plum storybook shape, readable by silhouette.
  ctx.fillStyle = PALETTE.miraDress;
  ctx.beginPath();
  ctx.moveTo(x - 16, topY + 96);
  ctx.lineTo(x + 16, topY + 96);
  ctx.lineTo(x + 34, feetY - 8);
  ctx.lineTo(x - 34, feetY - 8);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(x - 12, topY + 104);
  ctx.lineTo(x + 12, topY + 104);
  ctx.lineTo(x + 22, feetY - 20);
  ctx.lineTo(x - 22, feetY - 20);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting, one toward the lamp when she faces it.
  ctx.strokeStyle = PALETTE.skin;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, topY + 104);
  ctx.lineTo(x - 24, topY + 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, topY + 104);
  ctx.lineTo(x + 20 * world.miraFacing + 6, topY + 148);
  ctx.stroke();
  // Head and hair: dark bun, warm face.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x, topY + 62, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath();
  ctx.arc(x, topY + 52, 25, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, topY + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, looking the way she faces.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x - 8 + world.miraFacing * 2, topY + 62, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8 + world.miraFacing * 2, topY + 62, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // A brass hair pin, the keeper's mark.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 14, topY + 38, 12, 3);
}

function drawHotspotHints(ctx, world) {
  const spots = visibleHotspots(world);
  for (const spot of spots) {
    const isHover = world.hoverId === spot.id;
    const isFocus = world.focusId === spot.id;
    if (!isHover && !isFocus) continue;
    const r = spot.rect;
    ctx.save();
    ctx.strokeStyle = isFocus ? PALETTE.amberBright : PALETTE.amber;
    ctx.lineWidth = isFocus ? 4 : 3;
    ctx.setLineDash([10, 6]);
    ctx.globalAlpha = 0.9;
    rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
    ctx.stroke();
    ctx.restore();
    // Label above the hotspot, so the player never guesses what it is.
    ctx.font = '600 17px Georgia, serif';
    const label = spot.label;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(1280 - tw - 28, r.x + r.w / 2 - tw / 2));
    const ly = Math.max(28, r.y - 14);
    ctx.fillStyle = 'rgba(42,30,18,0.92)';
    rr(ctx, lx - 10, ly - 20, tw + 20, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(label, lx, ly + 1);
  }
}

function drawLampLight(ctx, world, time) {
  // The one light in the room: amber, centred on the lamp, breathing softly.
  const cx = LAYOUT.lamp.x + LAYOUT.lamp.w / 2;
  const cy = LAYOUT.lamp.y + 60;
  const pulse = 0.16 + Math.sin(time * 1.8) * 0.02;
  const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 420);
  glow.addColorStop(0, `rgba(247,198,92,${pulse + 0.12})`);
  glow.addColorStop(1, 'rgba(247,198,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, LAYOUT.sceneBottom);
}

// --- The jetty: the second scene. Cold teal dusk against the cottage's
// warm amber, so one frame says this is a different place. The lighthouse
// stands on its rock, the sea runs to the horizon, three ships wait out
// there, and the old signal mirror stands mid-jetty. ---

function drawJetty(ctx, world, rngState) {
  const { time } = world;
  // Cold dusk sky, fixed stars so the shot is repeatable.
  ctx.fillStyle = PALETTE.jettySky;
  ctx.fillRect(0, 0, 1280, 330);
  ctx.fillStyle = '#f3e6c8';
  const stars = [[90, 60], [210, 110], [330, 50], [470, 90], [590, 40], [700, 120], [820, 60], [940, 100], [1060, 50], [1180, 110], [150, 160], [760, 170]];
  for (const [sx, sy] of stars) ctx.fillRect(sx, sy, 2, 2);
  // The sea, darker than the sky at the horizon line.
  ctx.fillStyle = PALETTE.jettySea;
  ctx.fillRect(0, 330, 1280, 270);
  ctx.fillStyle = PALETTE.seaDark;
  for (let i = 0; i < 6; i++) {
    const y = 350 + i * 18;
    ctx.fillRect((i % 2) * 60, y, 1280, 2);
  }
  drawGulls(ctx, rngState, { x: 0, y: 0, w: 1280, h: 300 });
  drawJettyLighthouse(ctx, world);
  if (world.lampLit) drawJettyBeam(ctx, world);
  drawJettyRocksBack(ctx);
  drawJettyShips(ctx, world);
  drawJettyRocksFront(ctx);
  drawJettyPlanks(ctx);
  drawMirror(ctx, world);
  drawJettyCat(ctx, world, time);
  drawJettyDoor(ctx);
  drawMira(ctx, world, time);
  drawHotspotHints(ctx, world);
}

function drawJettyLighthouse(ctx, world) {
  const baseX = 180;
  const baseY = 330;
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(baseX - 70, baseY);
  ctx.lineTo(baseX - 30, baseY - 30);
  ctx.lineTo(baseX + 40, baseY - 30);
  ctx.lineTo(baseX + 80, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22383f';
  ctx.beginPath();
  ctx.moveTo(baseX - 24, baseY - 30);
  ctx.lineTo(baseX - 16, baseY - 190);
  ctx.lineTo(baseX + 22, baseY - 190);
  ctx.lineTo(baseX + 30, baseY - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = world.lampLit ? PALETTE.amberBright : '#31474e';
  ctx.fillRect(baseX - 18, baseY - 216, 42, 28);
  ctx.fillStyle = '#22383f';
  ctx.beginPath();
  ctx.moveTo(baseX - 22, baseY - 216);
  ctx.lineTo(baseX + 3, baseY - 236);
  ctx.lineTo(baseX + 28, baseY - 216);
  ctx.closePath();
  ctx.fill();
}

function drawJettyBeam(ctx, world) {
  // The beam sweeps the sea from the lighthouse lamp room, as in the
  // cottage window, so the two scenes agree about where the light is.
  const originX = 183;
  const originY = 118;
  const sweep = Math.sin((world.time / TUNING.beamSweepSeconds) * Math.PI * 2) * 0.55;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  const dir = 0.15 + sweep;
  const spread = 0.14;
  ctx.lineTo(originX + Math.cos(dir - spread) * 900, originY + Math.sin(dir - spread) * 900);
  ctx.lineTo(originX + Math.cos(dir + spread) * 900, originY + Math.sin(dir + spread) * 900);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawJettyShips(ctx, world) {
  // A guided ship sails in: closer, lower, larger, its lantern green.
  // An unguided one waits on the horizon with an amber lantern.
  const defs = [
    { rect: LAYOUT.ship1, guided: world.shipsGuided[0] },
    { rect: LAYOUT.ship2, guided: world.shipsGuided[1] },
    { rect: LAYOUT.ship3, guided: world.shipsGuided[2], hidden: !world.ferrySeen },
  ];
  for (const def of defs) {
    if (def.hidden) continue;
    const s = def.guided ? 1.25 : 1;
    const x = def.rect.x + (def.guided ? 40 : 0);
    const y = def.rect.y + (def.guided ? 46 : 0);
    ctx.fillStyle = '#0f2229';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 88 * s, y);
    ctx.lineTo(x + 72 * s, y + 20 * s);
    ctx.lineTo(x + 16 * s, y + 20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + 40 * s, y - 36 * s, 6, 36 * s);
    ctx.fillStyle = def.guided ? PALETTE.shipGreen : PALETTE.amber;
    ctx.beginPath();
    ctx.arc(x + 43 * s, y - 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJettyRocksBack(ctx) {
  // The rocks on the right. The back mass stands behind the ships.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(1080, 470);
  ctx.lineTo(1120, 330);
  ctx.lineTo(1180, 310);
  ctx.lineTo(1240, 350);
  ctx.lineTo(1280, 330);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
}

function drawJettyRocksFront(ctx) {
  // A foreground wedge covers the ferry's left half, so it reads as
  // half-hidden behind the rocks even after it is revealed.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(950, 470);
  ctx.lineTo(990, 360);
  ctx.lineTo(1030, 330);
  ctx.lineTo(1050, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#243a42';
  ctx.beginPath();
  ctx.moveTo(1000, 470);
  ctx.lineTo(1040, 380);
  ctx.lineTo(1090, 470);
  ctx.closePath();
  ctx.fill();
}

function drawJettyPlanks(ctx) {
  ctx.fillStyle = PALETTE.plank;
  ctx.fillRect(0, 470, 1280, 130);
  ctx.fillStyle = PALETTE.plankDark;
  for (let x = 0; x < 1280; x += 96) {
    ctx.fillRect(x, 470, 3, 130);
  }
  for (let y = 500; y < 600; y += 32) {
    ctx.fillRect(0, y, 1280, 2);
  }
  // Jetty posts along the edge, one of them the cat's.
  ctx.fillStyle = PALETTE.woodDark;
  for (const px of [200, 640, 1180]) {
    ctx.fillRect(px - 8, 430, 16, 170);
    ctx.fillRect(px - 12, 424, 24, 10);
  }
}

function drawMirror(ctx, world) {
  const m = LAYOUT.mirror;
  const cx = m.x + m.w / 2;
  // Tripod legs, brass like the telescope: the player's tools share one
  // material language.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, m.y + 60);
  ctx.lineTo(cx - 34, m.y + m.h);
  ctx.moveTo(cx, m.y + 60);
  ctx.lineTo(cx + 34, m.y + m.h);
  ctx.moveTo(cx, m.y + 60);
  ctx.lineTo(cx, m.y + m.h);
  ctx.stroke();
  // The brass disc, catching the beam when the lamp burns.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, m.y + 34, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = world.lampLit ? PALETTE.amberBright : '#7fb5a3';
  ctx.beginPath();
  ctx.arc(cx, m.y + 34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx - 6, m.y + 26, 5, 0, Math.PI * 2);
  ctx.fill();
  // While Mira holds the mirror, a thin beam runs from it to the next ship
  // still waiting, so the aiming state is visible, not guessed.
  if (world.mirrorHeld) {
    const next = world.shipsGuided.findIndex((g) => !g);
    const targets = [LAYOUT.ship1, LAYOUT.ship2, LAYOUT.ship3];
    const target = next >= 0 ? targets[next] : null;
    if (target) {
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = PALETTE.amberBright;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, m.y + 34);
      ctx.lineTo(target.x + target.w / 2, target.y + 10);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawJettyCat(ctx, world, time) {
  // The cat sits on its post only if it followed Mira out: fed and awake.
  // Unfed, it still sleeps on the stove inside, so the jetty has no cat.
  if (!world.fedCat) return;
  const postX = 1090;
  const postTop = 424;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(postX - 8, postTop, 16, 176);
  ctx.fillRect(postX - 12, postTop - 6, 24, 10);
  // Sitting cat, small, on the post: the same ginger, the same purr.
  const cx = postX;
  const cy = postTop - 6;
  const breathe = Math.sin(time * 1.6) * 1;
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 14, 20 + breathe * 0.4, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 2, cy - 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy - 40);
  ctx.lineTo(cx - 3, cy - 50);
  ctx.lineTo(cx + 2, cy - 40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy - 41);
  ctx.lineTo(cx + 12, cy - 50);
  ctx.lineTo(cx + 15, cy - 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.seaGlass;
  ctx.beginPath();
  ctx.arc(cx - 1, cy - 33, 2, 0, Math.PI * 2);
  ctx.arc(cx + 7, cy - 33, 2, 0, Math.PI * 2);
  ctx.fill();
  // Tail curled at its side.
  ctx.strokeStyle = PALETTE.catDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx + 20, cy - 6, 10, -Math.PI * 0.2, Math.PI * 0.9);
  ctx.stroke();
}

function drawJettyDoor(ctx) {
  // The warm doorway back inside: amber light spilling onto cold planks,
  // so the way home is visible from across the jetty.
  const d = LAYOUT.jettyDoor;
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x, d.y, 6, d.h);
  ctx.fillRect(d.x + d.w - 6, d.y, 6, d.h);
  ctx.fillRect(d.x, d.y, d.w, 6);
  ctx.fillStyle = 'rgba(247,198,92,0.25)';
  ctx.fillRect(d.x + d.w, d.y + 120, 90, 150);
}

// --- Inventory item icons, shared by the scene and the strip. ---

export function drawFishIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(26, -8);
  ctx.lineTo(26, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-10, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawOilIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -12, -10, 24, 26, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-4, -20, 8, 12);
  ctx.beginPath();
  ctx.moveTo(10, -12);
  ctx.lineTo(20, -22);
  ctx.lineTo(24, -18);
  ctx.lineTo(14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawKeyIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -8, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(0, 18);
  ctx.moveTo(0, 12);
  ctx.lineTo(8, 12);
  ctx.moveTo(0, 18);
  ctx.lineTo(8, 18);
  ctx.stroke();
  ctx.restore();
}

export function drawLensIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PALETTE.seaGlass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(127,181,163,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, 4);
  ctx.lineTo(2, -5);
  ctx.stroke();
  ctx.restore();
}
