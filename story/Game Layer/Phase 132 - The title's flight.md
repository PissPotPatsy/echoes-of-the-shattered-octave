# Phase 132: the title's flight (3 Dec 2026)

**The owner, 3 Dec 2026, 7:15 pm:** "as soon as the game boots up I want the home screen to show a beautiful cinematic in the background where The Shattered Octave picture is. please show me prototypes before adding it to the repo." Shown first: the painting itself brought to life in code (three versions). **7:43 pm:** "i was thinking more of a slow fly over of some of the most beautiful and impressive places in the game. Not all just some." Shown next: a forty-second flight made by the game itself, on a prototype page. **8:10 pm:** "put it in the game as a video. will it work if we both play on phones? proceed".

No lore is touched: the flight shows places the game already has, as it already draws them.

## What was built

`js/titlefly132.js` (loaded just before `js/mast123.js`), `video/flyover.webm` (5.2 MB) and `video/flyover.mp4` (3.9 MB), `tools/title/flyover.js`, `tools/title/shots.json`, `tools/title/compose.py`, `test/titlefly132.test.js`, `tools/i18n/p132-flyover.tsv`; `tools/pwa/precache.js` now counts `video/` as offline media.

- **The flight.** Forty-three seconds, from afternoon into night, the 3D view on the Cinematic preset, the camera gliding low through six places: the Deep Grove in autumn; Whisper-Grove's Sunken Court, the willows over the water; Port Cantabile at sunset; Oakhaven's street at dusk with its lamps; Kaelen Vance's hut outside the Hedge at night; the moon over the Hedge. Each shot crossfades into the next; the loop closes on black.
- **On the title.** It plays silently behind the title and its buttons the moment the title is up, loops, and stops the moment the title goes, so nothing plays under the game. The title's painting is its poster: it shows until the first frame is ready, and stays if the video cannot play.
- **On a phone held sideways** with the phone layout on (Phase 131) the flight, the title's shading and its carved frame fill the whole screen.
- **The switch.** Options, Graphics & access, "The title's flight": on in every preset but Original. Reduce motion stops it too.
- **Offline.** Both files are offline media: cached the first time the title plays them, not downloaded when the game installs. A browser plays one of the two: WebM (most browsers, Android), MP4 (the rest).
- **Making it again.** `node tools/title/flyover.js tools/title/shots.json FRAMES` renders the frames from the game (each shot: a place, an hour, a start and an end for the camera), and `python3 tools/title/compose.py FRAMES video/flyover` crossfades and encodes them. Adding or swapping a place is a line in `shots.json`.

| Whisper-Grove | Port Cantabile at sunset | Oakhaven at dusk |
|---|---|---|
| ![Whisper-Grove](../../screenshots/p132-title-whisper.jpg) | ![Port Cantabile](../../screenshots/p132-title-cantabile.jpg) | ![Oakhaven](../../screenshots/p132-title-oakhaven.jpg) |

(The owner's phone's size, 915 by 412.)

## What the prototypes taught

- The camera has to fly low. From high up the places' block edges show; at about one and a half times eye height they read as places.
- Tried and left out: the Chalk Cliffs and Null-Watch's Wall (from the air they are plain walls), Sol-Luminary's Umbral Tiers (too dark at the hour tried), the galaxy over the Watch Downs (it did not show in the renders), the Kestrel at its mast (not at the mast at the hour chosen), the Root-vault (its shots were walls).

## Both players on phones

The owner asked whether Play together works with both players on phones. Nothing in the game stops a phone from hosting: the host's game runs the world for both and sends it to the guest, so the hosting phone works harder and uses more battery than the guest's. The hosting phone's screen must stay on and the game in front: a phone that sleeps or switches app pauses the world and the guest waits until it comes back. It was not tried here on two real phones (this machine cannot make the connection the game uses), so the first evening of it is the test.

## Decisions that are the owner's

- The places: keep, swap or add (a line each in `tools/title/shots.json`).
- Whether a menu tune should play with it once the player has touched the screen (the video is silent; the title's own music plays as before).

## Checks run

`titlefly132` (all its checks), `pwa18`, `phone131`, `story-i18n`, `frames`, `screens`, `visual`, `desktop`, `touchlink36` (results in the pull request).
