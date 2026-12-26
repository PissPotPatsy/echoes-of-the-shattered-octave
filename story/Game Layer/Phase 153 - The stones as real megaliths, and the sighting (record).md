# Phase 153: the stones as real megaliths, and the sighting (record)

7 December 2026. The owner made three requests:
- "all the Megaliths around the games map that point to the stars should all look more like what we have in real life with the monoliths and megaliths also clicking on the one that points too the constellation should pan to and zoom into the constellation its pointing at."
- "keep the monoliths and megaliths off of walkways."
- He also accepted Phase 152's proposals.

## 1. What was there

Phase 113c built the Fold's stones: eight needle-stones and a canted one, three notch-stones and their pegs, the Sparrow's stone, and a peg at each Weekstone and each marked Grey Wether. Phase 47 built the Weekstones' ring, Phase 83 the Grey Wethers, and Phase 22 Ewe Barrow's door-stone.

They were small pictures, 16 to 70 pixels across. Each had flat bands of grey, a black outline round it and lichen stamped on as dots. A needle-stone read as a pointed obelisk. Using a stone turned the view in half a second and opened the story's panel; the sky itself never came closer.

## 2. The stones as real stone (`js/megaliths153.js`)

One painter now draws every one of them, at three to four times the old pixels. Each stays the same height in the world. The painter draws them the way real standing stones look:
- an outline that is never quite straight, with a lean and a weathered head;
- a body that rounds away from the light;
- sarsen's warm buff-grey, or granite's cooler speckle;
- rain-streaks hanging from the head;
- fissures that run a while and stop, and pitting;
- crusts of orange lichen, grey-green rosettes and white map-lichen on the lit faces;
- moss at the foot, and shade where the stone meets the turf.

No cartoon outline remains. What each stone carries keeps its place:
- **The holed needle-stones** (after Men-an-Tol and the holed stones of the north) keep their eye at the same fraction of the stone and the same size, with the bore bevelled through. The sightings still frame the figure's brightest star.
- **The notch-stones** keep their V, worn at the lips.
- **The figures' cup-marks** are pecked into the faces again at the new size.
- **The Weekstones** keep their cut sign.
- **The five marked Grey Wethers** keep their red ochre strokes.

Real-world models: the Weekstones and needle-stones after the menhirs of Carnac and the stones of Callanish, the Grey Wethers after the sarsen boulders on the Marlborough Downs, the holed stones after Men-an-Tol.

## 3. The sighting: pan, then close in

Using a stone that will show its figure (night, dark enough, the 3D view):
- **The pan.** The view turns onto the figure more slowly than before, over 1.4 seconds.
- **The close-in.** The lens then closes in on it over 1.5 seconds, as far as the figure's own size allows (about two to six times). The stone and its peg step out of the way as the lens closes, and come back when the view closes.
- **The lines.** The figure's lines are drawn over the real stars, from star to star, each star with a soft glow.
- **The story.** After a moment's hold the story's panel opens over the zoomed sky.
- **Leaving.** "Leave it" opens the lens back out over half a second.

By day, under too much light, for a wanderer below the horizon, at the two blind stones, and in the classic view, the sighting behaves as before.

The 3D camera has a lens for this (`R3D.camera.setZoom`, held between 1 and 8). Its projection uses it, and so does the sky, which is drawn through the same projection. Nothing else changes it.

## 4. Off the walkways

- **The Weekstones' ring.** The ring was walked on a ring of moss laid under the stones themselves. The walk is now worn two steps outside the stones, joined to the track from the hedge-gap, and the stones stand on turf. The Sparrow's stone keeps off the walk.
- **The Fold's needle- and notch-stones** were already kept three cells from any road or track. They now also keep off any path, sett, flag or causeway, and off figures cut in the turf. The Fleeces' notch-stone stood on the Chalk Ram's lines; it has moved off them.
- **The milestones** (Phase 84) stand on the verge beside their finger-posts, not in the road. Where a post stands in a paved square with no verge within a step and a half (Greenroot's square, the Malting's yard, the Vigil's flags), the milestone stays where it was.

## 5. Found on the way

`look10` was red on main. Its check that the fight-marks leave the flags alone counted Phase 146c's chalk-mark flag (`p146_mark`), which is a story flag. The check now leaves that flag out.

## 6. Checks

`test/megaliths153.test.js` has 11 checks. It checks:
- every stone is repainted with more pixels and the same height;
- the needle's eye is clear at the same place and size;
- no stone of the Fold, the ring, the Wethers or the door-stone stands on a walked way;
- the ring is walked outside its stones;
- a night sighting at the Hound's Step closes in on its five stars;
- the lens is held between 1 and 8.

These suites also pass: fold113 (its sightings still frame each figure's brightest star in the eye), deepsky113, r5stones47, drove83, sheepwalk22, mounts84, bearings82b, village150, r3d21, sprites21 and look10.

## 7. For the owner

All four were **ruled on 8 December** ("Keep the new look", "Keep it", "Keep the lines", "Keep it outside"; `story/Game Layer/Rulings of 8 Dec 2026.md`):
- how the stones look: **approved**;
- the stone stepping out of the way during the close-in: **approved**;
- the lines drawn over the sky: **approved**;
- the ring's walk moved outside the stones: **approved**.
