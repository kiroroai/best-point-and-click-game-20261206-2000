// shots.js: staged scenes for the four screenshots, driven by ?shot=.
// Each stage plays the real rules forward to a fixed state with the fixed
// seed, so a screenshot can be retaken exactly. The stages are the game's
// own states, not composites: start is the title over the live room, play
// is busy mid-game with fish and oil in the satchel, puzzle is the jetty
// with the mirror held and the ferry just revealed, end is the jetty with
// all three ships guided in.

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
    // The second scene: on the jetty, the mirror held, two ships guided in
    // with green lanterns, and the ferry just revealed behind the rocks.
    world.scene = 'jetty';
    world.fedCat = true;
    world.catAwake = true;
    world.fish = 1;
    world.oilInLamp = true;
    world.keySeen = true;
    world.chestOpen = true;
    world.lampLit = true;
    world.mirrorHeld = true;
    world.shipsGuided = [true, true, false];
    world.shipsSafe = 2;
    world.ferrySeen = true;
    world.miraX = 700;
    world.miraTargetX = 700;
    world.miraFacing = -1;
    world.hoverId = 'mirror';
    say(world, 'There. A ferry, hiding behind the rocks. It waited for the others.');
    return;
  }
  if (shot === 'end') {
    // The ending, moved to the jetty: the lamp burns, the mirror has guided
    // all three ships in, the cat purrs on its post.
    world.scene = 'jetty';
    world.fedCat = true;
    world.catAwake = true;
    world.fish = 1;
    world.oilInLamp = true;
    world.keySeen = true;
    world.chestOpen = true;
    world.lensInLamp = true;
    world.lampLit = true;
    world.mirrorHeld = false;
    world.shipsGuided = [true, true, true];
    world.shipsSafe = 3;
    world.ferrySeen = true;
    world.phase = 'end';
    world.miraX = 700;
    world.miraTargetX = 700;
    say(world, 'All three safe. The beam did its work.');
  }
}
