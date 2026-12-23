# Bawaal Morcha

A 1v1 battle game for phone and PC browsers. Every 30 seconds both players launch a secret army, the troops
fight on their own, and if both heroes still stand after 20 rounds they duel.

```
npm install
npm run dev       # play it
npm test          # rules, fairness, determinism, balance
npm run build     # type check, then a static site in dist/
npm run balance   # bot against bot, many matches at once
```

## How the code is split

| Folder | What it does | May use |
| --- | --- | --- |
| `src/rules` | Names, costs, stats, gold, buff order. Change a number here and everything follows. | nothing |
| `src/sim` | The battle and the duel. Whole numbers, no clock, no randomness, no browser. | `rules` |
| `src/bot` | Easy, Medium and Hard. Sees only what a player could see. | `rules`, `sim` |
| `src/match` | Runs a match in real time from two input sources, and records it. | `rules`, `sim` |
| `src/art` | The art boundary (`kit.ts`) and whichever art is plugged into it. | `rules`, types from `sim` |
| `src/view` | Draws the battle with PixiJS, using only the art kit. | all of the above |
| `src/ui`, `src/audio` | Screens, buttons and sound. | all of the above |

### The battle
`step(state, [player1, player2], events)` is the only thing that changes a match (`src/sim/match.ts`).
The same `MatchSetup` and the same inputs on the same ticks give the same match on every device.
20 ticks a second in battle, 60 in the duel. Player 1 is on the left.

### Adding another kind of player (online rooms)
1. `src/sim/input.ts` is everything a player can choose. It is all that ever needs to travel.
2. Implement `InputSource` (`src/match/source.ts`). Return `null` while a choice is still on its way and the match waits.
3. A launch needs both armies: `isLaunchNext(state)` says when. Keep armies secret until then.
4. `fingerprint(state)` compares two devices. `MatchRunner.load(log, tick)` rebuilds a match for a rejoin or a correction.
5. `cloneMatch(state)` is a cheap copy, if the duel needs to guess ahead and rewind.

### Adding final art
Implement `ArtKit` (`src/art/kit.ts`) and select it in `src/art/index.ts`. Character ids are their position in
`TROOPS` (`src/rules/characters.ts`): Duck 0, Shark 1, Angry Chilli 2, and so on, up to Tailor Drift 29. Heroes: Samurai 0,
Assassin 1, Gunslinger 2, Elementalist 3.
