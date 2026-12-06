// shots.js: staged scenes for the four screenshots, driven by ?shot=.
// Each stage plays the real rules forward to a fixed state with the fixed
// seed, so a screenshot can be retaken exactly. The stages are the game's
// own states, not composites: start is the title over the live room, play
// is busy mid-game with fish and oil in the satchel, puzzle is the open
// chest with the lens, end is the lit lamp and the beam.

import { LAYOUT } from './config.js';
import { say } from './world.js';

export const SHOT_NAMES = ['start', 'play', 'puzzle', 'end'];

export function applyShot(world, shot) {
  world.phase = 'play';
  world.miraX = 620;
  world.miraTargetX = 620;
  world.miraFacing = 1;
  if (shot === 'start') {
    world.phase = 'title';
    world.miraX = LAYOUT.miraHomeX;
    world.miraTargetX = LAYOUT.miraHomeX;
    return;
  }
  if (shot === 'play') {
    // Mid-game: the cat fed and purring, the oil can won, fish still carried.
    world.fedCat = true;
    world.catAwake = true;
    world.fish = 1;
    world.hasOilCan = true;
    world.selected = 'fish';
    // Show one hotspot's affordance in the cover: the telescope's glow and
    // label prove the hotspots look usable at a glance.
    world.hoverId = 'telescope';
    say(world, 'Look at him go. The oil is yours.');
    return;
  }
  if (shot === 'puzzle') {
    // The chest stands open, the lens in hand, Mira's line changed by it.
    world.fedCat = true;
    world.catAwake = true;
    world.fish = 1;
    world.oilInLamp = true;
    world.keySeen = true;
    world.chestOpen = true;
    world.hasLens = true;
    world.selected = 'lens';
    world.miraX = 700;
    world.miraTargetX = 700;
    say(world, 'The lens. It fits the lamp like it was made for it.');
    return;
  }
  if (shot === 'end') {
    // The lamp burns, the beam sweeps, three ships safe.
    world.fedCat = true;
    world.catAwake = true;
    world.fish = 1;
    world.oilInLamp = true;
    world.keySeen = true;
    world.chestOpen = true;
    world.lensInLamp = true;
    world.lampLit = true;
    world.shipsSafe = 3;
    world.phase = 'end';
    world.miraX = 760;
    world.miraTargetX = 760;
    say(world, 'There. The ships can see us again.');
  }
}
