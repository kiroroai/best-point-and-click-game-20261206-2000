# The Lantern Keeper's Cat

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kiroroai/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kiroroai/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny storybook point-and-click mystery in two painted scenes: the lighthouse
keeper's cottage at dusk, and the jetty outside its door. The lamp is about
to go dark. Light the lamp before the ships reach the rocks.

## The game

Mira, the young keeper, stands in her cottage with one rule to follow. The
lamp oil is empty. The ginger cat is asleep on the stove where the spare oil
can sits. Feed the cat the dried fish from the table and it pads off,
purring, freeing the oil can. Fill the lamp, then find the lens: the
sea-chest is locked, and the key hangs behind the telescope, visible only
after looking through it. Unlock the chest, take the spare lens, fit it,
light the lamp. Then step out the cottage door to the jetty: catch the beam
with the old signal mirror and aim it at the three ships in turn, so each
one's lantern turns green and it sails in. The third ship, the ferry, hides
behind the rocks until the first two are guided home.

Mira remembers what the player did: her dialogue line changes with every
step, and the cat stays where the player left it. Fed, it follows her out
to the jetty and claims a post there.

## How to play

Open `game/index.html` in desktop Chrome (serve `game/` from any static
server, or run `node serve.ts` if present). No network request is made.

- Click a hotspot to walk Mira there and look at it or use it.
- Click an object in the satchel at the bottom, then click where it belongs.
- Tab cycles hotspots and satchel objects, Enter uses the focused one, Esc
  clears a selection, M mutes, R starts over.

## Entry

This repository is an entry for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
`main.ts` at the root hands the game in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored library
in `vendor/makefun-game.ts`.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game's own code,
staged with `?shot=start|play|puzzle|end`.

## License

MIT. See [LICENSE](LICENSE).
