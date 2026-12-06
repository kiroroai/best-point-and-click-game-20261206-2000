// world.js: the game's state, the puzzle chain, Mira's memory and the
// inventory. Every rule lives here, so render only draws what world says.
// The puzzle comes from the story: the lamp is dry, the cat guards the oil,
// the key hides behind the telescope, the lens waits in the locked chest.

import { LAYOUT, TUNING } from './config.js';

export const HOTSPOT_IDS = ['telescope', 'chest', 'cat', 'lamp', 'key', 'mira'];

export function createWorld() {
  return {
    phase: 'title',
    time: 0,
    miraX: LAYOUT.miraHomeX,
    miraTargetX: LAYOUT.miraHomeX,
    miraFacing: -1,
    walking: false,
    pendingAction: null,
    fedCat: false,
    catAwake: false,
    fish: 2,
    hasOilCan: false,
    oilInLamp: false,
    keySeen: false,
    hasKey: false,
    chestOpen: false,
    hasLens: false,
    lensInLamp: false,
    lampLit: false,
    shipsSafe: 0,
    selected: null,
    hoverId: null,
    focusId: null,
    line: '',
    lineUntil: 0,
    muted: false,
    beamAngle: 0,
    lastEvent: null,
  };
}

// The inventory is derived from state, so a saved state can never disagree
// with what the strip shows. Order is fixed: fish, oil, key, lens.
export function inventoryItems(world) {
  const items = [];
  if (world.fish > 0) items.push({ id: 'fish', label: 'Dried fish', count: world.fish });
  if (world.hasOilCan) items.push({ id: 'oil', label: 'Oil can', count: 1 });
  if (world.hasKey) items.push({ id: 'key', label: 'Brass key', count: 1 });
  if (world.hasLens) items.push({ id: 'lens', label: 'Spare lens', count: 1 });
  return items;
}

// Mira remembers what the player did: her base line is a function of state,
// not a fixed script. A transient line (set by say) overrides it briefly.
export function baseLine(world) {
  if (world.lampLit) return 'There. The ships can see us again.';
  if (world.lensInLamp && world.oilInLamp) return 'Oil in, lens in. One strike and the lamp wakes.';
  if (world.chestOpen && world.hasLens) return 'The lens. It fits the lamp like it was made for it.';
  if (world.chestOpen) return 'The chest is open. Something glass glints inside.';
  if (world.hasKey) return 'A brass key, cold from the wall. The chest lock should take it.';
  if (world.keySeen) return 'A key, hanging where the telescope hid it.';
  if (world.oilInLamp) return 'The lamp is full. Now it needs its lens.';
  if (world.fedCat) return 'Look at him go. The oil is yours.';
  return 'The cat has not moved in an hour. The lamp is dry, and the ships are coming.';
}

export function currentLine(world) {
  if (world.line && world.time < world.lineUntil) return world.line;
  return baseLine(world);
}

export function say(world, text) {
  world.line = text;
  world.lineUntil = world.time + TUNING.dialogueHoldMs / 1000;
}

// Hotspots the player can reach right now, with their rects and approach
// points for Mira's walk. The key appears only after the telescope reveals it.
export function visibleHotspots(world) {
  const list = [
    { id: 'telescope', label: 'Brass telescope', rect: LAYOUT.telescope, approachX: 400 },
    { id: 'chest', label: world.chestOpen ? 'Open sea-chest' : 'Locked sea-chest', rect: LAYOUT.chest, approachX: 265 },
    { id: 'cat', label: 'Ginger cat', rect: LAYOUT.cat, approachX: 1120 },
    { id: 'lamp', label: 'Brass oil lamp', rect: LAYOUT.lamp, approachX: 880 },
  ];
  if (world.keySeen && !world.hasKey) {
    list.push({ id: 'key', label: 'Brass key', rect: LAYOUT.keyHook, approachX: 480 });
  }
  list.push({
    id: 'mira',
    label: 'Mira, the keeper',
    rect: { x: world.miraX - 42, y: 330, w: 84, h: 270 },
    approachX: world.miraX,
  });
  return list;
}

// Clicking a hotspot walks Mira there, then the action runs on arrival.
// Clicking with an inventory object selected uses the object instead.
export function requestAction(world, hotspotId) {
  const spots = visibleHotspots(world);
  const spot = spots.find((s) => s.id === hotspotId);
  if (!spot) return false;
  if (world.selected) {
    world.pendingAction = { kind: 'use', item: world.selected, target: hotspotId };
  } else {
    world.pendingAction = { kind: 'look', target: hotspotId };
  }
  world.miraTargetX = spot.approachX;
  world.walking = Math.abs(world.miraTargetX - world.miraX) > TUNING.arriveDistance;
  if (!world.walking) runPendingAction(world);
  return true;
}

export function updateWalk(world, dtSeconds) {
  if (!world.walking) return;
  const dx = world.miraTargetX - world.miraX;
  const step = TUNING.walkSpeed * dtSeconds;
  if (Math.abs(dx) <= step) {
    world.miraX = world.miraTargetX;
    world.walking = false;
    runPendingAction(world);
  } else {
    world.miraX += Math.sign(dx) * step;
    world.miraFacing = Math.sign(dx);
  }
}

function runPendingAction(world) {
  const action = world.pendingAction;
  world.pendingAction = null;
  if (!action) return;
  if (action.kind === 'use') useItemOn(world, action.item, action.target);
  else lookAt(world, action.target);
}

function lookAt(world, target) {
  if (target === 'telescope') {
    if (!world.keySeen) {
      world.keySeen = true;
      say(world, 'Through the glass: three ships, close to the rocks. And something glints behind the brass.');
    } else {
      say(world, 'The ships are nearer now. Light the lamp.');
    }
    return;
  }
  if (target === 'key') {
    world.hasKey = true;
    world.lastEvent = 'jingle';
    say(world, 'The key is mine. It is cold, and it fits my hand like it was kept for this.');
    return;
  }
  if (target === 'chest') {
    if (world.chestOpen) {
      say(world, 'Empty now, except for the smell of salt and old rope.');
    } else {
      say(world, 'Locked. The key has to be somewhere in this room.');
    }
    return;
  }
  if (target === 'cat') {
    if (world.fedCat) {
      say(world, 'He is purring on the rug now, pleased with himself.');
    } else {
      say(world, 'Asleep on the warm stove, right where the spare oil can sits.');
    }
    return;
  }
  if (target === 'lamp') {
    if (world.lampLit) {
      say(world, 'The beam is turning. The ships can see us again.');
      return;
    }
    if (world.oilInLamp && world.lensInLamp) {
      lightLamp(world);
      return;
    }
    if (!world.oilInLamp && !world.lensInLamp) {
      say(world, 'Dry as a bone, and the lens is missing. Two things to fix.');
    } else if (!world.oilInLamp) {
      say(world, 'The lens is in, but the lamp is dry. It needs oil.');
    } else {
      say(world, 'Full of oil, but the lens is missing. The light would scatter.');
    }
    return;
  }
  if (target === 'mira') {
    say(world, baseLine(world));
  }
}

// Using an inventory object on a hotspot. A wrong pairing answers with a
// specific in-fiction refusal, never a generic error.
export function useItemOn(world, item, target) {
  if (item === 'fish' && target === 'cat') {
    if (world.fedCat) {
      say(world, 'He has eaten. He only looks at the second fish the way cats do.');
      return;
    }
    world.fedCat = true;
    world.catAwake = true;
    world.fish -= 1;
    world.hasOilCan = true;
    world.selected = null;
    world.lastEvent = 'purr';
    say(world, 'Look at him go. The oil is yours.');
    return;
  }
  if (item === 'fish') {
    say(world, 'The fish is for the cat. Nothing else here wants it.');
    return;
  }
  if (item === 'oil' && target === 'lamp') {
    if (world.oilInLamp) {
      say(world, 'The lamp is full already. Oil on the table helps no one.');
      return;
    }
    world.oilInLamp = true;
    world.hasOilCan = false;
    world.selected = null;
    world.lastEvent = 'pour';
    say(world, 'The oil goes in slow and gold. Half the job is done.');
    return;
  }
  if (item === 'oil' && target === 'cat') {
    say(world, 'The cat blinks. Oil is not supper.');
    return;
  }
  if (item === 'oil') {
    say(world, 'Oil belongs in the lamp, not on that.');
    return;
  }
  if (item === 'key' && target === 'chest') {
    if (world.chestOpen) {
      say(world, 'The chest stands open already.');
      return;
    }
    world.chestOpen = true;
    world.hasLens = true;
    world.hasKey = false;
    world.selected = null;
    world.lastEvent = 'jingle';
    say(world, 'The lock gives with a click. Inside, wrapped in cloth: the spare lens.');
    return;
  }
  if (item === 'key') {
    say(world, 'The key turns nothing there. It wants the sea-chest.');
    return;
  }
  if (item === 'lens' && target === 'lamp') {
    if (world.lensInLamp) {
      say(world, 'The lens is seated already.');
      return;
    }
    world.lensInLamp = true;
    world.hasLens = false;
    world.selected = null;
    world.lastEvent = 'click';
    say(world, 'The lens seats with a click. Now the lamp can throw its light.');
    return;
  }
  if (item === 'lens') {
    say(world, 'The lens is glass and brass. It fits only the lamp.');
    return;
  }
}

function lightLamp(world) {
  world.lampLit = true;
  world.shipsSafe = TUNING.shipsToSave;
  world.phase = 'end';
  world.lastEvent = 'strike';
  say(world, 'There. The ships can see us again.');
}

export function restart(world) {
  const fresh = createWorld();
  fresh.phase = 'play';
  fresh.muted = world.muted;
  Object.assign(world, fresh);
}
