// screens.js: the HUD the judge reads at a glance. One dialogue band above
// the inventory strip, always visible, with Mira's current line. The strip
// holds the inventory: two objects in the cover shot, each a real object the
// player can select and use. Title and ending screens are painted here too,
// over the live scene, so the game never leaves its one room.

import { PALETTE, LAYOUT, VIEW } from './config.js';
import { currentLine, inventoryItems } from './world.js';
import { drawFishIcon, drawOilIcon, drawKeyIcon, drawLensIcon } from './render.js';

const SLOT = 56;
const SLOT_GAP = 12;
const STRIP_PAD = 16;

export function stripSlots(world) {
  const items = inventoryItems(world);
  const totalW = items.length * SLOT + (items.length - 1) * SLOT_GAP;
  const startX = (VIEW.width - totalW) / 2;
  const y = LAYOUT.stripTop + (VIEW.height - LAYOUT.stripTop - SLOT) / 2;
  return items.map((item, i) => ({
    ...item,
    rect: { x: startX + i * (SLOT + SLOT_GAP), y, w: SLOT, h: SLOT },
  }));
}

export function drawDialogue(ctx, world) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, LAYOUT.dialogueTop, VIEW.width, LAYOUT.dialogueBottom - LAYOUT.dialogueTop);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, LAYOUT.dialogueTop, VIEW.width, 3);
  // Speaker tag, sentence case, never tracked capitals.
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = PALETTE.miraDress;
  ctx.fillText('Mira', 28, LAYOUT.dialogueTop + 22);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.dialogueInk;
  const line = currentLine(world);
  wrapText(ctx, line, 96, LAYOUT.dialogueTop + 24, 780, 24);
  // Controls hint, quiet and small, because the game is mouse first.
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#6b5a44';
  ctx.fillText('Tab moves, Enter uses, M mutes, R restarts', 960, LAYOUT.dialogueTop + 24);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

export function drawInventory(ctx, world) {
  ctx.fillStyle = PALETTE.stripBg;
  ctx.fillRect(0, LAYOUT.stripTop, VIEW.width, VIEW.height - LAYOUT.stripTop);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, LAYOUT.stripTop, VIEW.width, 2);
  ctx.font = '600 14px Georgia, serif';
  ctx.fillStyle = '#c9b18a';
  ctx.fillText('Satchel', 28, LAYOUT.stripTop + 38);
  const slots = stripSlots(world);
  for (const slot of slots) {
    const selected = world.selected === slot.id;
    const focused = world.focusId === `inv:${slot.id}`;
    ctx.fillStyle = selected ? '#5a4028' : PALETTE.slotBg;
    ctx.strokeStyle = selected ? PALETTE.amberBright : focused ? PALETTE.amber : PALETTE.slotLine;
    ctx.lineWidth = selected || focused ? 3 : 2;
    ctx.beginPath();
    ctx.rect(slot.rect.x, slot.rect.y, SLOT, SLOT);
    ctx.fill();
    ctx.stroke();
    const cx = slot.rect.x + SLOT / 2;
    const cy = slot.rect.y + SLOT / 2;
    if (slot.id === 'fish') drawFishIcon(ctx, cx, cy, 1.1);
    if (slot.id === 'oil') drawOilIcon(ctx, cx, cy, 1.1);
    if (slot.id === 'key') drawKeyIcon(ctx, cx, cy, 1.1);
    if (slot.id === 'lens') drawLensIcon(ctx, cx, cy, 1.1);
    if (slot.count > 1) {
      ctx.font = '600 14px Georgia, serif';
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(String(slot.count), slot.rect.x + SLOT - 16, slot.rect.y + SLOT - 8);
    }
  }
  if (slots.length === 0) {
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#8a7a62';
    ctx.fillText('Nothing carried yet.', 640 - 60, LAYOUT.stripTop + 38);
  }
}

export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(22,50,60,0.72)';
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.sceneBottom);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lantern Keeper\u2019s Cat', VIEW.width / 2, 250);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('Light the lamp before the ships reach the rocks.', VIEW.width / 2, 300);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Click to begin. Click things to look at them, click an object in your satchel, then click where it belongs.', VIEW.width / 2, 350);
  ctx.textAlign = 'left';
}

export function drawEnding(ctx, world) {
  ctx.fillStyle = 'rgba(22,50,60,0.66)';
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.sceneBottom);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The ships can see us again.', VIEW.width / 2, 240);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(`${world.shipsSafe} ships safe tonight, and the cat is purring on the warm stove.`, VIEW.width / 2, 292);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Press R to play again.', VIEW.width / 2, 340);
  ctx.textAlign = 'left';
}
