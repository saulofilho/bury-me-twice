# BURY ME TWICE

![The title in blackletter over a castle with a heart above it](media/card.jpg)

Pixel pinball in the browser, on an old television. The ball is a skull, the
flippers are arm bones and the drain has teeth.

![The skull breaking the heart over the castle](media/play.gif)

## The game

One tall table with three floors, each with its own flippers. Fall through one
and you land on the next. Fall through the last and you are eaten.

- **The cemetery**: five gravestones to knock down, an open grave with something
  in it, two candle skulls, and a hand on the left that throws you back once.
- **The woods**: a cabin, three eyes that watch the ball, three marks and a lump
  with too many teeth.
- **The castle**: two saints, four candles and the heart.

Break three seals to lay the heart bare: fell the **stones**, go into the
**cabin**, light the **candles**. Then hit the heart until it stops. It grows
back, and every night it takes two more hits and everything is worth more.

Going into the cabin also buries you twice: a second skull climbs out of the
grave, and all points are doubled while both are up.

You have three skulls. For the first seconds after a launch the ground gives
you back. The first heart is worth one more skull, and so is a good score.

<img src="media/table.png" width="288" alt="The whole table: castle, woods and cemetery">

## Keys

| | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Flippers | Left and right arrows, Z and /, A and D, or the Shifts | Left half, right half | Shoulders |
| Launch | Hold Space or down, let go | Hold anywhere, let go | A |
| Shove the table | Up, or X and full stop | Swipe up | Y |
| Pause, sound | P, M | Button at the top | Start |

Four quick shoves tilt the table: the flippers die and the bonus is lost.

## Install it

BURY ME TWICE is an app: install it from the browser menu ("Install", or "Add to Home Screen" on a phone) and it opens in its own window, also without internet. `sw.js` lists the files it keeps; it is generated, and needs a rebuild when a file is added, renamed or removed.

## Run it

No build and nothing to install. Serve the folder and open it:

```bash
python3 -m http.server 9393
```

## How it is made

There are no image or sound files in the game. The table is painted by code when
the page opens, and every sound is made on the spot.

| File | What it does |
| --- | --- |
| `src/table.js` | The shape of the table. The ball and the painter read the same walls |
| `src/sim.js` | The ball, the flippers and the rules, 600 steps a second. No picture and no sound |
| `src/pix.js` | Palettes, noise and dither |
| `src/castle.js` | The castle, drawn like a print |
| `src/paint.js` | The three skies and the walls between them |
| `src/things.js` | Everything that moves, and the title, written with a simulated broad pen |
| `src/crt.js` | The television, its glass and the room |
| `src/view.js` | Camera, light, blood and score |
| `src/audio.js` | Organ, bells, bones and meat |
| `src/main.js` | Menus and controls |

The skull really rolls: its face sits on a small sphere that turns with the ball.

```bash
npm test
```

checks the rules one at a time, fires 900 hard shots at the walls, and plays 32
whole games. `node test/aim.mjs` prints what each flipper can hit, by the moment
you press. `test/look.html` shows every sprite.

## Credits

The mood comes from the pixel art of Blasphemous II, Moonscars, Carrion and
RetroRealms: Ash vs Evil Dead. This is a fan's tribute with no connection to
them, and none of their art, code, names or music is used.

The pixel fonts, Precinct and Marquee, are under the SIL Open Font License; see
[fonts/OFL.txt](fonts/OFL.txt).
