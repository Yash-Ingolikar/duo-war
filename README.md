# Bawaal Morcha

A 1v1 battle game for phone and PC browsers. Every 30 seconds both players launch a secret army, the troops
fight on their own, and if both heroes still stand after 20 rounds they duel.

## Play it on your own computer (Windows, Mac or Linux)

1. Install **Node.js LTS** from https://nodejs.org (once; keep every option as it is).
2. Get the code: on GitHub choose the branch, then **Code > Download ZIP**, and unzip it. Or `git clone` it.
3. Open the folder in File Explorer, type `cmd` in the address bar and press Enter.
4. Type `npm install` and wait for it to finish (once).
5. Type `npm run dev`, then open the `Local` address it shows, usually http://localhost:5173

To play on a phone on the same Wi-Fi, open the `Network` address on the phone. Close the black window to stop the game.

## Commands

```
npm run dev         # play it, online rooms included
npm test            # rules, fairness, determinism, online matches
npm run build       # type check, then a static site in dist/
npm run build:link  # the same without online play, for a page with no room server
npm run balance     # bot against bot, many matches at once
```

## How the code is split

| Folder | What it does | May use |
| --- | --- | --- |
| `src/rules` | Names, costs, stats, coins, buff order. Change a number here and everything follows. | nothing |
| `src/sim` | The battle and the duel. Whole numbers, no clock, no randomness, no browser. | `rules` |
| `src/bot` | Easy, Medium and Hard. Sees only what a player could see. | `rules`, `sim` |
| `src/net`, `server` | Online rooms: messages, the match on each device, and the room itself. | `rules`, `sim`, `match` |
| `src/match` | Runs a match in real time from two input sources, and records it. | `rules`, `sim` |
| `src/art` | The art boundary (`kit.ts`) and whichever art is plugged into it. | `rules`, types from `sim` |
| `src/view` | Draws the battle with PixiJS, using only the art kit. | all of the above |
| `src/ui`, `src/audio` | Screens, buttons and sound. | all of the above |

### The battle
`step(state, [player1, player2], events)` is the only thing that changes a match (`src/sim/match.ts`).
The same `MatchSetup` and the same inputs on the same ticks give the same match on every device.
20 ticks a second in battle, 60 in the duel. Player 1 is on the left.

### Playing a friend online
`npm run dev` also starts the rooms on this computer, with Cloudflare's own engine. No account is needed.

- **Two windows on one computer:** press Play a friend, create a room, and open its link in a second window.
- **Computer and phone on the same Wi-Fi:** open the `Network` address that `npm run dev` prints, on the phone, and type the code. If Windows asks about the firewall, allow private networks.

| File | What it does |
| --- | --- |
| `server/room.ts` | One room: lobby, final tick for each choice, hidden armies, dropped players, the result. No Cloudflare code, so tests run it with a pretend clock. |
| `server/index.ts` | Puts each room in a Cloudflare Durable Object, and serves the game. |
| `src/net/protocol.ts` | Every message, and the check on what devices send. |
| `src/net/runner.ts` | An online match on one device. Own choices happen at once. When the other player's arrive late, it goes back and replays those ticks. |
| `src/net/client.ts` | The connection: joining, the shared clock, reconnecting. |
| `src/ui/room.ts` | The room screens. |

- A picked army goes to the room only. Picking closes half a second before launch, and then the room sends both armies out together.
- A match goes on without a disconnected player, using the picks the room last heard. After 60 seconds away in total they lose.
- When you change the messages or the battle code, raise the last number of `NET_VERSION`. Changed prices and stats are noticed by themselves.
- `npm run test:rooms` plays a real duel through the real room server. It takes under a minute. `npm test` covers full matches on good and bad connections.

### How a match is put on screen
`src/ui/match-screen.ts` plays any `Runner`, so bot and online matches share one screen. `src/view/theatre.ts` holds the
background, the battle (PixiJS) and the duel (plain canvas). Characters are drawn by code, then kept as small picture strips
(`src/view/baker.ts`), made a frame at a time so the game doesn't stutter.

### Picking an army
Small characters cost 1 coin and big ones 4 (`src/rules/constants.ts`). A round gives 10 coins plus 2 per round, doubled in rounds
19 and 20. The green ticks, red crosses and "Fill for me" come from `src/ui/advice.ts`, which sees only what the player can see.

### Changing the art
Implement `ArtKit` (`src/art/kit.ts`) and select it in `src/art/index.ts`. Character ids are their position in
`TROOPS` (`src/rules/characters.ts`): Duck 0, Shark 1, Angry Chilli 2, and so on, up to Tailor Drift 29. Heroes: Samurai 0,
Assassin 1, Gunslinger 2, Elementalist 3.
