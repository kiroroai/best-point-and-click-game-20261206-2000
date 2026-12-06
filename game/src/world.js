// world.js: the game's state, the puzzle chain, Mira's memory and the
// inventory. Every rule lives here, so render only draws what world says.
// The puzzle comes from the story: the lamp is dry, the cat guards the oil,
// the key hides behind the telescope, the lens waits in the locked chest.

import { LAYOUT, TUNING } from './config.js';

export const HOTSPOT_IDS = ['telescope', 'chest', 'cat', 'lamp', 'key', 'mira', 'door', 'mirror', 'ship1', 'ship2', 'ship3'];

export function createWorld() {
  return {
    phase: 'title',
    time: 0,
    // Two scenes now: the cottage, and the jetty outside its door. The
    // ending moves to the jetty, once all three ships are guided in.
    scene: 'cottage',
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
    // The jetty puzzle is aiming, not fetching: hold the signal mirror,
    // then click a ship to throw the beam at it. The ferry hides behind
    // the rocks until the first two ships are guided.
    mirrorHeld: false,
    shipsGuided: [false, false, false],
    ferrySeen: false,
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
// On the jetty she talks about the sea, not the room.
export function baseLine(world) {
  if (world.scene === 'jetty') {
    if (world.shipsSafe === TUNING.shipsToSave) return 'All three safe. The beam did its work.';
    if (world.ferrySeen && world.shipsSafe === 2) return 'The ferry waits behind the rocks. Aim the mirror at it.';
    if (world.mirrorHeld) return 'The mirror holds the beam. Now, a ship.';
    if (!world.lampLit) return 'The mirror is dark until the lamp burns.';
    return 'The beam is up. Catch it with the mirror, then aim it at a ship.';
  }
  if (world.lampLit) return 'The beam is turning. Now the ships need the mirror, out on the jetty.';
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
// The jetty has its own set: the mirror, the ships, the cat on its post,
// and the door back inside.
export function visibleHotspots(world) {
  if (world.scene === 'jetty') {
    const list = [
      { id: 'mirror', label: 'Signal mirror', rect: LAYOUT.mirror, approachX: 575 },
      { id: 'ship1', label: 'First ship', rect: LAYOUT.ship1, approachX: 340 },
      { id: 'ship2', label: 'Second ship', rect: LAYOUT.ship2, approachX: 660 },
    ];
    if (world.ferrySeen) {
      list.push({ id: 'ship3', label: 'The ferry', rect: LAYOUT.ship3, approachX: 1010 });
    }
    // State continuity: the cat is where the player left it. Fed, it
    // followed Mira out and sits on a jetty post; unfed, it still sleeps
    // on the stove inside, so the jetty has no cat.
    if (world.fedCat) {
      list.push({ id: 'cat', label: 'Ginger cat', rect: LAYOUT.catPost, approachX: 1090 });
    }
    list.push({ id: 'door', label: 'Back inside the cottage', rect: LAYOUT.jettyDoor, approachX: 60 });
    list.push({
      id: 'mira',
      label: 'Mira, the keeper',
      rect: { x: world.miraX - 42, y: 330, w: 84, h: 270 },
      approachX: world.miraX,
    });
    return list;
  }
  const list = [
    { id: 'telescope', label: 'Brass telescope', rect: LAYOUT.telescope, approachX: 400 },
    { id: 'chest', label: world.chestOpen ? 'Open sea-chest' : 'Locked sea-chest', rect: LAYOUT.chest, approachX: 265 },
    { id: 'cat', label: 'Ginger cat', rect: LAYOUT.cat, approachX: 1120 },
    { id: 'lamp', label: 'Brass oil lamp', rect: LAYOUT.lamp, approachX: 880 },
    { id: 'door', label: 'The door to the jetty', rect: LAYOUT.door, approachX: 60 },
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
  if (target === 'door') {
    if (world.scene === 'jetty') {
      world.scene = 'cottage';
      world.miraX = 120;
      world.miraTargetX = 120;
      world.miraFacing = 1;
      world.mirrorHeld = false;
      world.hoverId = null;
      world.focusId = null;
      say(world, 'Warmth, wood, and the smell of oil. The jetty waits outside.');
    } else {
      world.scene = 'jetty';
      world.miraX = LAYOUT.miraJettyHomeX;
      world.miraTargetX = LAYOUT.miraJettyHomeX;
      world.miraFacing = 1;
      world.hoverId = null;
      world.focusId = null;
      say(world, 'Salt air, cold boards, and the lighthouse behind me. The ships are out there.');
    }
    return;
  }
  if (target === 'mirror') {
    if (world.mirrorHeld) {
      world.mirrorHeld = false;
      say(world, 'I let the mirror rest.');
      return;
    }
    if (!world.lampLit) {
      say(world, 'The mirror is dark. The lamp must burn first.');
      return;
    }
    world.mirrorHeld = true;
    world.lastEvent = 'click';
    say(world, 'The mirror catches the beam. Aim it at a ship.');
    return;
  }
  if (target === 'ship1' || target === 'ship2' || target === 'ship3') {
    aimShip(world, Number(target.slice(4)) - 1);
    return;
  }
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
    if (world.scene === 'jetty') {
      say(world, 'He followed me out and claimed the post, pleased with himself.');
      return;
    }
    if (world.fedCat) {
      say(world, 'He is purring on the rug now, pleased with himself.');
    } else {
      say(world, 'Asleep on the warm stove, right where the spare oil can sits.');
    }
    return;
  }
  if (target === 'lamp') {
    if (world.lampLit) {
      say(world, 'The beam is turning. Now the ships need the mirror, out on the jetty.');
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
  world.lastEvent = 'strike';
  say(world, 'There. The beam is turning. Now the ships need the mirror, out on the jetty.');
}

// Aiming the mirror at a ship: the beam catches it, its lantern turns
// green, and it sails in. The third ship, the ferry, hides behind the rocks
// until the first two are guided, so the player is redirected, not just
// handed a third click. Guiding all three ends the game, on the jetty.
function aimShip(world, index) {
  if (world.shipsGuided[index]) {
    say(world, 'Safe now, sailing in. The mirror has done its work there.');
    return;
  }
  if (!world.lampLit) {
    say(world, 'The ship waits in the dark. The mirror can call it in, once the lamp burns.');
    return;
  }
  if (!world.mirrorHeld) {
    say(world, 'The ship is too far to hail by voice. The mirror could call it in.');
    return;
  }
  world.shipsGuided[index] = true;
  world.shipsSafe = world.shipsGuided.filter(Boolean).length;
  world.lastEvent = 'click';
  if (world.shipsSafe === TUNING.shipsToSave) {
    world.mirrorHeld = false;
    world.phase = 'end';
    say(world, 'All three safe. The beam did its work.');
    return;
  }
  if (world.shipsSafe === 2 && !world.ferrySeen) {
    world.ferrySeen = true;
    say(world, 'There. A ferry, hiding behind the rocks. It waited for the others.');
    return;
  }
  say(world, 'The beam finds the ship. Its lantern turns green, and it sails in.');
}

export function restart(world) {
  const fresh = createWorld();
  fresh.phase = 'play';
  fresh.muted = world.muted;
  Object.assign(world, fresh);
}
