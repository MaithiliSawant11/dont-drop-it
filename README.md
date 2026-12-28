# Don't Drop It!

## Version 1.1

All 50 routes have longer finishes, with 345 obstacles in total. Purple drums roll back and forth. Jump blue posts or wait for them to retract. Honey slows each courier independently, so coordinate jumps. The camera is closer and the courier prompts distinguish left and right. Existing local stars are retained on the same web origin.

A 3D delivery game by Maithili Sawant · Leisure Play

Two couriers, one tray and 50 fragile deliveries. Get the centre of the tray over the checkered line with both couriers on the ground. Jump just before your feet reach each striped barrier. Keep moving after a jump so the tray settles. If you get stuck at a barrier, hold forward and jump again.

## Play

Download and open **Dont-Drop-It.html** in a modern WebGL 2 browser. This self-contained edition runs offline. Rotate phones sideways. The Routes menu lets you replay unlocked routes in either mode. Outfits unlock with stars.

| Mode | Left courier | Right courier |
| --- | --- | --- |
| Solo | Automatic | Left/right arrows and up to jump, or A/D and W |
| Two players, same device | A/D to move, W to jump | Left/right arrows to move, up to jump |

Both players move right together. Jump separately as each courier approaches the hazard. Touch devices have separate button groups. Space or Escape pauses and resumes.

## Deliveries

| Routes | Item | Challenge |
| --- | --- | --- |
| 1–10 | Wedding cake | Tilt stresses the tiers |
| 11–20 | Sleeping baby | Repeated landings increase stress |
| 21–30 | Aquarium | Water sloshes as the tray tilts |
| 31–40 | Ice sculpture | Finish before the ice melts |
| 41–50 | Giant pizza | Lower grip makes braking tricky |

Earn one star for arrival, one for beating the time target, and one for avoiding bumps and keeping peak load displacement and stress below the stability threshold. Progress is saved locally when storage is available. A failed run can be reviewed at half speed.

## Development

Use Node 22 or later. Install the pinned packages with npm install. Run npm test to simulate all 100 mode/route combinations, then npm run build to regenerate web/game.js and the offline HTML. Serve web/ with a local HTTP server for development. The game uses Three.js, custom fixed-step physics and synthesized effects. Fonts and license notices are bundled in web/.

## Poki

The ZIP in builds/ contains the contents of web/ with index.html at the archive root. The SDK adapter handles initialization, loading completion, play and stop events, and pauses audio for commercial breaks. The offline HTML omits the SDK. Play remains available when the SDK is blocked.

Tests include deterministic traversal, three-star feasibility, missed jumps, separation, Chromium solo and co-op play, failure replay, and simulated SDK event ordering. Physical device performance, live ads and Poki Inspector checks remain pending. This repository does not publish the game to Poki.
