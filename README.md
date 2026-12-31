<p align="center"><img src="screenshots/readme/title.jpg" alt="The title screen: a cracked bell, the Dawning Spire, and Echoes of the Shattered Octave, Book One, The Silenced Province" width="880"></p>

# Echoes of the Shattered Octave · Book One

A first-person dark-fantasy RPG for the browser, made in the style of *The Elder Scrolls II: Daggerfall* and built on the *Echoes of the Shattered Octave* series bible.

<p align="center">
  <a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/"><img src="screenshots/readme/btn-play.png" alt="Play in your browser" height="64"></a>
  &nbsp;
  <a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/?touch=1"><img src="screenshots/readme/btn-phone.png" alt="Play on your phone" height="64"></a>
</p>

<p align="center"><a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/">pisspotpatsy.github.io/echoes-of-the-shattered-octave/</a> · on a phone: <a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/?touch=1">the same link with <code>?touch=1</code></a></p>

The game is published from `main` to GitHub Pages on every merge, so the link is always the current build. It installs as an app, keeps working offline, and "Play together" on the title screen lets a second player join from a phone.

Explore Oakhaven and the land past the Hedge, then sail the Drift-Kestrel to Whisper-Grove, the drowned marble capital of the Spectral Woods. Talk with townsfolk, take on quests and side quests, and trade with merchants. Fight Legionnaires, Proctors, golems, hounds and the Quiet. Keep the Narrow balanced, between the noise that brings the hounds and the silence that brings the Hush.

> The older copy at shattered-octavebook1.pplx.app is out of date and is not updated any more; use the links above.

> **What is still to be done, and where the books and the World Bible are kept:** [`HANDOVER.md`](HANDOVER.md).

## Read the books

<p align="center">
  <a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/"><img src="screenshots/readme/btn-read.png" alt="Read the books" height="64"></a>
  &nbsp;
  <a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-reader.html"><img src="screenshots/readme/btn-download.png" alt="Download the app as one file" height="64"></a>
</p>

<p align="center"><a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/"><img src="screenshots/readme/reader-shelf.jpg" alt="The reading app's shelf: five coloured plates, one for each book, each with its own figure in sand" width="880"></a></p>

All five books in one reading app: **[pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/)**. Each book is a metal plate, and the sand on it settles into its figure as you read. Scroll or turn pages, change the type and colours, search, highlight, keep notes, or have it read aloud. It keeps your place.

**Put it on your phone or Chromebook.** Open the link in Chrome and press **Install the app**. If the button isn't there:

- Android: Chrome's ⋮ menu, then *Add to Home screen*, then *Install*.
- Chromebook: Chrome's ⋮ menu, then *Cast, save and share*, then *Install page as app*.

After that it opens from its own icon, with no internet. Your place is kept on each device; to carry it to another, use *Settings*, *Save my place and notes to a file*, and load that file there.

**Download the books**

| Book | E-book, for any reading app |
| --- | --- |
| One, *The Silenced Province* | [Download](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-book-1.epub) |
| Two, *The Great Discord* | [Download](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-book-2.epub) |
| Three, *The Hall of Carriage* | [Download](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-book-3.epub) |
| Four, *The Relief Shift* | [Download](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-book-4.epub) |
| Five, *The Resonant Accord* | [Download](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/downloads/shattered-octave-book-5.epub) |

The one-file app is a web page with everything inside it: save it, then open it in Chrome. The app lives in [`reader/`](reader/). When a book changes, run `python3 story/tools/build_reader.py` and commit the result.

<p align="center"><img src="screenshots/readme/reader-phone.jpg" alt="The reading app on a phone: the shelf, a chapter's opening plate, and a page of text" width="720"></p>

## See it move

<table>
<tr>
<td width="50%"><img src="screenshots/readme/oakhaven-walk.gif" alt="Walking across Oakhaven's square towards the low sun, chimneys smoking"></td>
<td width="50%"><img src="screenshots/readme/spire-pan.gif" alt="Turning past the drowned statues of Whisper-Grove to the Dawning Spire and the fountain"></td>
</tr>
<tr>
<td>Oakhaven at sunset, inside the Hedge.</td>
<td>Whisper-Grove: the Sunken Court, the fountain and the Dawning Spire.</td>
</tr>
<tr>
<td><img src="screenshots/readme/fight.gif" alt="A Carillon Legionnaire closes in and recoils from each sword stroke"></td>
<td><img src="screenshots/readme/song.gif" alt="Both hands come up glowing to sing the Falling Fifth, and a pack of hounds stops dead"></td>
</tr>
<tr>
<td>Swing the mouse to slash, chop or thrust; every blow makes the enemy recoil.</td>
<td>Songs are the magic. The Falling Fifth stops a hound pack in its tracks.</td>
</tr>
</table>

## Play together, or bring a companion

<p align="center"><img src="screenshots/readme/coop.gif" alt="Two players outside the Hedge: on the left the host on a desktop turns to follow Corin; on the right the guest's phone, with touch controls, keeps Wren in view as Corin circles" width="880"></p>

**Play together.** A second player joins your world with a six-letter code, from another computer or a phone. Each sees the other's traveller and name, and you fight, share experience and travel together. Above, left: the host on a desktop. Right: the guest on a phone.

To play together, both players press **Play together** on the title screen: one hosts and reads out the code, the other types it in. The guest brings their own traveller, and what they earn goes home with them.

<p align="center"><img src="screenshots/readme/party.gif" alt="Kaelen fights two Legionnaires beside you in the Deep Woods and stuns one with his Dissonant Blade" width="560"></p>

**The party.** In Part Four, Kaelen or Lyra travels with you. G gives orders (follow, wait, keep quiet) and X uses their ability: here Kaelen's Dissonant Blade stuns a Legionnaire.

## Play on your phone

<table>
<tr>
<td width="62%"><img src="screenshots/readme/phone.gif" alt="The game on a phone held sideways: a thumb stick on the left, Songs, Run, Throw, Use and Strike on the right"></td>
<td width="38%" align="center"><a href="https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/?touch=1"><img src="screenshots/readme/qr-card.png" alt="QR code for the phone link" width="220"></a></td>
</tr>
</table>

1. Open **[the phone link](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/?touch=1)** on your phone, or scan the code above. The touch controls are there from the first frame.
2. Hold the phone sideways. Held upright, the game says so in the black band under the view.
3. Left thumb: the stick moves you. Right thumb: drag to look, tap to use or strike. Songs, Run, Throw, Use and Strike sit on the right.
4. To keep it, use your browser's *Add to Home Screen*. It then opens like an app, without the browser's bars, and plays offline.

The plain link works on phones too: a phone or tablet starts in touch mode by itself. The `?touch=1` link also turns the touch controls on for a touchscreen laptop. A mouse that moves hands control back, unless Options → Controls → Touch controls is set to On.

## New: Kaelen and Lyra, as the books have them

<table>
<tr>
<td width="42%"><img src="screenshots/p229-coat.jpg" alt="Lyra: small, dark-haired, a rag round her right hand, in a captain's long coat too big for her"></td>
<td width="58%"><img src="screenshots/p229-kaelen.jpg" alt="Kaelen in the scenes of the story, his left arm of glass bare and glowing"></td>
</tr>
<tr>
<td>Lyra is painted new: small, dark, a rag round the hand her slate cut, and a captain's coat after the ring.</td>
<td>Kaelen fights "like a man breaking up a wall", and his arm answers what is near.</td>
</tr>
</table>

- **Both of them move, fight and follow in ways of their own,** and do in every scene what the book has them do.
- **The Stray hunts.** It comes looking for you by what it sees and hears, and can be lost.
- **The words match the books,** which were strengthened on 30 December: about 115 places. Changed lines are silent until the voices are made, at the very end.
- **Sharper paint** on seven figures, cut from their full-size paintings at no cost in speed.

## Also new: a shift, a door, and three fights changed

Six workers of black slag walk their last shift in the Nine Hundred's Wall, and each has a tool to give you. The shut vault has a door in Oakhaven's burying ground. And three of the last voices no longer fight like anything else: the floor opens where you have stood, a Stray lets you fall in beside it, and a Wearer's voice is never where the Wearer is.

<img src="screenshots/p228-ghast-and-door.jpg" alt="Eight pictures from the game: a worker made of black slag, red in the cracks, holding out an oil-can; the same with its hammer raised and a ring on the floor; two dark holes in the floor of a choir; a hooded shape beside a pillar, and a name written on the floor; a brass Stray seen from its left shoulder; a Wearer in the half-dark, with rings at the edge of the view where its voice is; a low oak door in a bank of turf; and the sexton at the foot of a stair" width="100%">

## Also new: under the cities

Five small places, each about ten minutes long, and none of them part of the story. On the title, go to Extras, then *Dungeons under the cities*, and press Add.

Under Oakhaven there is a vault that nobody in the town will talk about. **It has a door in the town now:** look in the far corner of the burying ground, where the turf hums, and then ask the sexton. People are humming in it. Go by ear, find the nine of them, and lay a flat stone on each tongue. And there are the drains, where a dead man hid a little bronze bell, wrapped in wool. A Proctor goes up and down there, knocking on the brick and listening for bronze to answer. Carry it out. Stand still when he knocks.

Under Cinderhold there is a wall with nine hundred niches and no bodies, and the shift that died there is still walking it: black slag in the shape of workers, red in the cracks. One of them will stop and hold a tool out to you. Take it. Strike it, or walk off and leave it holding the thing, and it goes to work on you: on the fourth count the hammer comes down where you were standing. You can take the tool then, too. Hang each one up for whoever used it. And there is the back of a furnace, where people bring those the cold has emptied, because it is warm. Nobody fights there. You carry the bread round, and hold a stranger's hands.

Under the Sandglass Bazaar an old road runs out where the sand sings. A fifth, walk. A fourth, hurry. A tritone, get into a lee and stay there. The last man to walk it left his way-bill at the far end, and his sister has not stopped waiting.

<img src="screenshots/p227-under-the-cities.jpg" alt="Five pictures from the game: a long shape under a tablecloth on a stone shelf; a Proctor with his lamp in a brick drain; a gallery of small niches with a cup, a boot or a glove in each; a man sitting very straight against a furnace wall while your hands hold his; and sand falling in threads across an old road seen from a place cut into its side" width="100%">

## Also new: the last voices, the Hush and the far places

The last six of the people and things that will fight you now each fight in a way of their own, and that makes twenty-three.

The Unended Office is a funeral that never got to its end. It goes through its five parts in order, every time, while Lyra sings. Wherever you have stood, the floor opens, so keep walking and do not turn back. It goes to Lyra's voice, and stops at whoever stands in its way. It sings one name four times, once to each pillar: read where it goes next, and stand where it has been. It goes down through the floor and comes up where you were. The lamps dip, and in the dark it reaches everybody who is not beside a light. Then it stands and waits for a second voice, and there is your chance.

A Wearer, in the Trial of the Narrow, speaks from one side of you and comes from the other. Go across, not toward the voice. Throw a stone, and while it listens, strike it from behind. But it learns: the same weapon lands whole once, and then less, and never whole again. The Phantom Weaver ties a thread to you, and half of every blow you give it comes back down the thread. Back away until it parts. The Nineteen drag slack chain over the floor of the Winch-Deep, and when the capstan creaks, do not be standing on it. The Stray in Magazine Four walks its beat to a lullaby, and stops at the line it has forgotten. Fall in at its left shoulder, and it takes you for whoever used to walk there.

And a Quiet never strikes anybody. It hangs over you, and settles, and it is almost a comfort. Walk out from under it. It goes to a light before it goes to you, so you can now **set your lantern down** (hold U) and leave it burning there, and walk away in the dark.

<img src="screenshots/p226-the-last-voices.jpg" alt="Six pictures from the game: the Unended Office standing over the player with pale faces in its ribs; the Phantom Weaver tied to the player by a white thread; a Wearer in the brazier light; the Nineteen in blue-white light, leaning on their chain; a Quiet, a shape of black smoke, leaning over the player at dusk; and the Stray with its halberd raised" width="100%">

## Also new: Hollows and voices, and everyone's footsteps

There is a person in a Drowned Hollow. It stands in the water washing a plate that is not there, or laying a table, or knocking at a door, and it does not see you at all. What is in it goes by what it hears. Run past, or strike something, and its hands stop, and it listens, and it screams, and its arms come down where your last sound was. Go quietly, and you can walk by. Or come close, take its wrist, and stand still and silent: the thing comes up out of its mouth and comes apart, and the person goes back to the plate.

The Dirge has no claw any more. It sings: a line, and a line, and then a silence where the third should be. Sing into the silence, and it has what it lacks. Leave it unanswered three times and it goes on to the naming, four times over, and the name is yours. The Chord-Warden is a statue, and moves only while you do. Stand still and it is stone, even with the fork over your head. And the Hollows of the Longest Night do nobody any harm now: each is busy with something it used to do at home.

And the ceilings underground are higher. Nobody goes through the stone any more: the Weaver has her head again, and a Steam Golem in the deep vaults is all there.

You can hear who is coming. Everyone who walks has a step of their own, on stone, boards, grass, mud, snow or water, and by what they are made of: a child, a man in plate, a hound at your back, a Steam Golem a long way off and getting nearer.

<img src="screenshots/p225-hollows-and-voices.jpg" alt="Six pictures from the game: a Drowned Hollow with the dark thing coming apart above its open mouth; the Hollows of the Longest Night by lamplight, each at a different household task; the Dirge with its ring of white faces open in the silence; the marble Chord-Warden with its fork raised; the Wearer, made of air, with the wall showing through it; and the Phantom Weaver standing whole under a high ceiling" width="100%">

## Also new: the Quiet Faith

The Tongueless of the Deep Woods will not fight you to your face. Look at one and he stops dead. Look away and he runs, low, without a sound, round to your back. The one in front of you signs past you with one hand, and the one behind you goes for your legs. You will not hear him: watch the ground for his shadow. Turn round, or strike the one who signs, or put your back to a tree. And the Deacon of the Unrung Bell never strikes anyone. He lifts his bell and every sound stops, your Songs too, and he walks up to you and holds it out over your head, slowly, as if it were a kindness. Step away. If it comes down, swing, and it goes. You can still end it without blood, if Mags has taught you the signs.

The Aegis Sentinel no longer holds the red cloak while it fights. It picks it up when it follows you, and carries it in its left hand until it gives it to Sable, as in the book.

<img src="screenshots/p224-the-quiet-faith.gif" alt="The Quiet Faith in the Deep Woods: a Tongueless signing with one hand while another comes round behind, his shadow on the ground past the player's feet, and the Deacon lifting his bell and lowering it over the player's head" width="100%">

## Also new: the Church's men, and fire on the ground

A Flambeau of the Chain never flinches and never stops, and if you run, he runs. He lets out chain and the censer goes round him: get inside the swing, where the chain is too long to touch you, and out again when he winds it round his fist. The Lamplighter draws a ring of fire round you with the lit end of his stave. Cross the line before he closes it. And Brother-Captain Aurel Sant fights as if it were a service: the stave high, the stave low, both hands open, and then he bows. His fire is his life. As you wear him down it sinks, and the shade that keeps the white off you both shrinks with it.

The Nineteen, down in the Winch-Deep, have a painting of their own at last.

<img src="screenshots/p223-the-church.gif" alt="Four scenes: a Flambeau swinging his censer round on its chain on the Pilgrim Chain, the Lamplighter drawing a ring of fire round the player on the hanging square, Aurel Sant with both hands open and a ring of light falling round him, and the Nineteen in blue-white light" width="100%">

## The machines, and five new paintings

The Steam Golem never hurries. It turns slowly, and its one huge swing throws you across the room; stand close before it and it picks you up. Walk round it: two good blows at the knee, where the steam-line crosses the joint, and it sits down in a cloud of steam for good. The Aegis Sentinel stands up in three motions, steps, and the arm is already across. When the plates of its chest lift, get behind it, or the chord puts you on the floor. Keep off the risers. And Hymn 9 still brings it to its knee.

The Golem, Bosun Teller, the Flambeau of the Chain, the Lamplighter and Aurel Sant have new paintings, and move in them.

<img src="screenshots/p222-the-machines.gif" alt="Four fights: a Steam Golem's swing throwing the player, the Golem sitting down in steam after two blows at its knee, the Aegis Sentinel opening its chest and putting the player on the floor, and the Hushwarden's bell coming down" width="100%">

## The Office's men, each with his own fight

No two of them fight alike any more. The Cutter-Man whirls his hook, throws it, and hauls you in hand over hand: cut the line, or put a post between you. Bosun Teller fights to a count, and the fourth is the one that hurts. The Outrider keeps his distance, kneels to aim, and then needs three seconds to load. The Hushwarden brings his felted bell down: it hurts whoever stands under it, and nobody can sing inside the grey ring it leaves. Captain Brennick turns every blow and answers it, until he loses patience. And Pressman Mallow writes you up: a line through your compass, then a Song, then your own name. Every one of them can be read, and beaten. Both players see it all in co-op.

<img src="screenshots/p221-the-office-men.gif" alt="Six of the Office's men, each fighting his own way: a Cutter-Man hauling on his rope, Bosun Teller rapping with his cudgel, an Outrider aiming his crossbow, a Hushwarden bringing down his bell in a grey ring, Captain Brennick turning a sword aside, and Pressman Mallow writing in his round-book" width="100%">

## Also new: eight seconds

The Catalogue Proctor now fights as he does in the books. His rod breaks you, and his press finishes it. Once one of his blows lands, he draws the brass hand-press, and his next blow goes for the back of your neck. If he gets it there you cannot walk, swing or sing. The note sounds, and your name stands on the screen and goes letter by letter. You have eight seconds to tear loose: strike, or pull away, again and again. The longer you wait, the less you mind. A partner or a companion can save you by hitting him. After eight seconds you are nobody. When he falls he falls in silence: he gave up his name to the Office when he took the coat.

<img src="screenshots/p219-the-press.gif" alt="A Catalogue Proctor lands a blow, draws his press, and holds it to the back of the player's neck while the player's name loses its letters; then the player tears loose" width="100%">

## Also new: the Proctor's press stays on his belt

The Catalogue Proctor carries his brass hand-press on his belt until one of his blows lands. On a glass arm he strikes it on his rod first, and the arm locks. He makes no sound when he is hurt. In co-op both players see the same blow: the press, the hit, or the miss that carries him past. The full moves of the Proctor and the Carillon Legionnaire can no longer be switched off, and neither can the townsfolk's movement: the "Moving paintings" option is gone.

## Also new: the Proctor's full moves

The Catalogue Proctor now fights in a full set of moves of his own, drawn from his own painting the way the Carillon Legionnaire is. He stands utterly still, and walks without a sound. His felted rod is in one hand, and it comes down across your shoulders or sweeps at your head, in turn. A sweep that takes nothing carries him a stride past you. If his blow lands on a glass arm, he takes his brass press from his belt, strikes it on the rod and holds it up, ringing. Hurt hard, he goes down on one knee and gets up again. In the Sunken Court, have Sable read one Proctor his name and he stops dead for a second and a half. When he dies he drops where he stands, and his body stays for you to search.

<img src="screenshots/p218-proctor-moves.jpg" alt="Contact sheet of the Catalogue Proctor's moves from the front, the side and the back" width="100%">

<img src="screenshots/p218-proctor-press.gif" alt="A Catalogue Proctor in the 3D view: a blow lands on a glass arm, he draws the press from his belt, strikes it on his rod, holds it up and hangs it back" width="100%">

## Also new: one way to fight

The old way of fighting is gone. There used to be a switch in Options, "Combat: New / As before"; now every ordinary swing of yours, and every foe's close-range blow, winds up and lands when the picture shows it, with weight behind it, for everyone. (Two blades, the shield bash and Songs keep their own timing.) If you had chosen "As before", the game now uses the new fight.

## Also new: the Legionnaire grabs first, and fights if you resist

A Carillon Legionnaire that has not been attacked still tries first to take you by the arms, as in the books. Wrench free of its gauntlets, or turn its grab aside with a well-timed parry, and it has been resisted: from then on it fights you with its halberd. Let the hold run out and its bell sounds the alarm, and it will try to take you again.

## Also new: co-op shares the storm

Playing together, the guest now sees and hears the host's storm, flash for flash: the same bolt in the same part of the sky at nearly the same moment, and its thunder rolling in at the speed of sound from it, panned the way the guest is facing. Before, each side's sky made its own lightning, so the two of you saw different flashes. The guest's own weather still draws the cloud and the rain; only the flashes now come from the host.

<img src="screenshots/p213-coop-storm.jpg" alt="Host and guest side by side in a night storm over the clearing, the same ground strike in both views" width="100%">

## Also new: lightning and thunder as real as can be

Most lightning now stays in the cloud, as in a real storm: the cloud lights up from inside in a ripple of flashes, sometimes with a faint fork crawling along its base, and a long low roll follows from high up. When a bolt does come to ground, a faint leader feels its way down first, branching, then the stroke lights the whole channel at once, and the flickers that follow run down the main bolt only. A close strike leaves a faint line in your eye for a moment. The closer the thunder, the louder it is, and every boom now has bass under it: a deep rumble and, close by, a thump you hear, and on headphones or good speakers feel. On a phone's small speaker it comes through as the harmonics of that bass. When a strike falls near, the ground shakes a little underfoot and the birds go quiet. Reduce motion turns off the shake and the afterimage, and No flashes the afterimage.

<img src="screenshots/p212-storm.gif" alt="A ground strike over the clearing at night: the faint branching leader, the stroke lighting the sky, the later strokes down the main channel alone" width="100%">

<img src="screenshots/p212-storm.jpg" alt="Six moments: the leader, the first stroke with its branches, a later stroke down the main channel, a close strike, its afterimage, and a flash crawling along the cloud base" width="100%">

## Also new: the forge, and a rope for the grapnel

The forge now sounds like one, at Jabez's anvil in Oakhaven and at the tempering brazier on your own hearth (once you own the house on Cooper's Row). Opening the forge pumps the bellows into the coals. A repair is three to five blows of the hammer on the anvil, then the hiss of the blade going into the water. The whetstone rasps along the blade, and a brew bubbles in the pot and is poured off. The grapnel's line now creaks like a rope under load, not a metal twang. In the Reach, where everything rings, falling timber's bell-tone is louder, and only one bird call in four now sings in tune. These are recordings from BigSoundBank and OpenGameArt, all CC0, listed in [ASSETS.md](ASSETS.md) and saved on the device with the install.

<img src="screenshots/p211-forge.jpg" alt="Waveforms of the 23 new takes: the rope, the hammer on the anvil, the quench, the bellows, the whetstone, the pot bubbling and poured" width="100%">

## Also new: proper thunder and lightning

A storm's lightning is now a bolt you can see: a jagged, forking channel from the cloud to the ground, drawn in the sky behind the trees and ridges in both views, flickering as it strikes again down the same path. Each bolt falls at its own distance and bearing, and that distance decides everything else. A strike close by lights the world, a far one only the cloud. The thunder comes after it at the speed of sound, about three seconds a kilometre, from the direction it fell: a crack and boom close by, a roll a kilometre or two off, a low rumble far away. About one strike in seven is close, and you hear the air tear. With No flashes on, the bolt is drawn faint and steady and nothing flashes. The Original look keeps the old flash with no bolt, and Weather sound Off keeps the old thunder. The thunder is 7 CC0 recordings (listed in [ASSETS.md](ASSETS.md)), saved on the device with the install.

<img src="screenshots/p210-lightning.gif" alt="A bolt forking down over the clearing at night: the sky flashes with each return stroke, then the channel fades" width="100%">

<img src="screenshots/p210-lightning.jpg" alt="A forked bolt 1.4 km off and a close strike over the clearing, in the 3D view (above) and the classic view (below)" width="100%">

## Also new: the harbour and the rigging, recorded

The gulls of Port Cantabile and Driftwood Cay are now recordings of gulls calling, heard from the gulls on the bollards or from the air over the water, and the water laps against the Mole, the jetties and the Cay's edge from wherever it is nearest to you. When Oona Salt rings the Mole-bell, they hold still with the rest of the harbour.

The chandeliers and scaffolding you can bring down in the Reach, and the grapnel's line, now sound of what they are, from where they fall: a chain parting and an iron chandelier crashing, scaffolding timber groaning and then falling, the line drawn taut, a landing, a foe shoved off the bank and into the water, a chain creaking and old timber ticking. In the Reach, where everything rings, falling timber carries a faint bell-tone. They are 59 takes from 8 CC0 packs (listed in [ASSETS.md](ASSETS.md)), saved on the device with the install.

In the Reach only some birds now sing in tune: half the calls are retuned onto the realm's note, and the rest sing as they were recorded.

<img src="screenshots/p209-foley.jpg" alt="Waveforms of the 59 recorded takes in eleven groups, from the gulls to old timber ticking" width="100%">

## Also new: the background sounds

Each place now has its own sound under it, recorded and following the hour and the weather:
- the wind and the rain (a roof muffles the rain, and stone almost silences it);
- a river from the nearest running water;
- a fire from each hearth, campfire and brazier near you, from where it burns;
- crickets on a Harvestmonth night;
- the drip and still air under stone;
- the surf at Port Cantabile;
- thunder rolling after the flash, duller the further off it falls.

The birds sing by the hour, with a dawn chorus. In the Reach some sing in tune, retuned onto the realm's note. They go still when a hound is near or a bell has rung. In Whisper-Grove there are none, only water dripping into the pools. The recordings are 42 CC0 files (listed in [ASSETS.md](ASSETS.md)), saved on the device with the install.

<img src="screenshots/p208-ambience.jpg" alt="What plays by place and hour: birds in tune by day and crickets by night in the Reach, the drip in Whisper-Grove, the still air under stone, the fire by a hearth" width="100%">

## Also new: the sounds of things, recorded

Footsteps, blows, doors, floorboards, breaking glass, the crossbow, rats, birds and the thunder are now recordings, not synthesized tones: 137 takes from 20 CC0 packs (listed in [ASSETS.md](ASSETS.md)), saved on the device with the install. A footstep sounds of the ground underfoot (stone, grass, wood or water); a blow sounds of what struck and what it struck (a blade or a blunt weapon, on flesh or on plate); no take plays twice running. The lore sounds, the bells, the Songs, the Cacophony and the foes' cries, stay made by the game, as before.

<img src="screenshots/p207-sounds.jpg" alt="Waveforms of the 137 recorded takes in 21 groups, from footsteps on stone to the thunderclap" width="100%">

## Also new: the walk from life

The people of the Reach walk as people do. Their walk was taken from four recorded walkers (the Carnegie Mellon motion-capture library) instead of sine waves: the heel lands on a nearly straight leg with the toe up, the knee gives as the weight comes on and straightens as the body passes over, and the back foot rolls off its toe. Every person, Legionnaire and painted figure drawn from a skeleton walks this way, each at their own stride.

<table>
<tr>
<td width="50%"><img src="screenshots/p206-walk.gif" alt="A Carillon Legionnaire walking toward the viewer, twice: on the left the old even, bent-legged walk, on the right the new walk, heel first with a straight leading leg"></td>
<td width="50%"><img src="screenshots/p206-walk-cycle.jpg" alt="Eight frames of an orchardman's walk from three-quarters: heel strike, the weight coming on, the passing leg, the push-off"></td>
</tr>
<tr>
<td>A Legionnaire in the game: the old walk, then the new.</td>
<td>One step of the walk, eight frames.</td>
</tr>
</table>

## Also new: the Legionnaire seizes, the shield on your arm, and cuts with weight

A Carillon Legionnaire that nobody has struck does what the books have it do: it raises its gauntlets and takes you by the arms. Struggle (swing, or step) to wrench free; held too long, its bell sounds and every foe near comes. Strike it and it fights with its halberd. In co-op it seizes your partner too. Your shield is now seen from behind, on its straps, your fist on its grip; your cuts start slow, cross the target at full speed and are braked, as real cuts are. The new fight (blows land at the strike, after a wind-up) is now the default.

<table>
<tr>
<td width="50%"><img src="screenshots/p205-seize.jpg" alt="A Carillon Legionnaire has taken the traveller by the arms; the message reads: The Legionnaire takes you by the arms."></td>
<td width="50%"><img src="screenshots/p205-shield.jpg" alt="A kite shield seen from behind on the traveller's left arm: wooden boards, a leather grip and forearm strap, the fist on the grip; the sword in the right hand"></td>
</tr>
<tr>
<td>Seized: struggle free, or the bell calls the others.</td>
<td>The shield on your arm, held on its straps.</td>
</tr>
</table>

## New in this build: moving paintings, buildings with real shape, and the long road

*This is the work of pull request #119 (Phases 75 to 79). The play buttons at the top of this page open the game GitHub publishes from `main`, so they carry all of this from the moment that pull request is merged: **[play in your browser](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/)** · **[play on your phone](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/?touch=1)**.*

**The Legionnaire's full moves (Phase 203, 16 December 2026).** The Carillon Legionnaire now fights in a full set of moves drawn on its own painted figure, from all eight sides: it holds the halberd in both hands low on the haft, gathers its weight into every wind-up, and throws five blows (a wide sweep from the left, an overhead chop in the same arc, a thrust when you are close, a spear lunge from the end of the haft, and a full spin), each carried through and recovered. It flinches away from a blow, staggers, and dies on one knee on its planted halberd before going down; the body stays, and searching it opens a window of what it carried.

| | |
|---|---|
| ![Sweep, chop, thrust and lunge in play, true speed](screenshots/polish/p203/moves203_four_blows.gif) | ![The guard: two hands, low on the haft](screenshots/polish/p203/p203-grip-guard.jpg) |
| ![The four blows frame by frame](screenshots/polish/p203/p203-four-blows-sheet.jpg) | ![Searching the fallen Legionnaire](screenshots/polish/p203/p203-corpse-window.jpg) |

**Every keeper's gear (Phase 201, 14 December 2026).** Every keeper now leaves a weapon and a piece of armour made for the calling you play, as the Rift's two have since Phase 114d: the Flint-Back, the Standing Note, the Lamplighter of the Seventh Chain, the Nineteen, Brother-Captain Sant, the Tallyman and the Stray, and the Reach's four road keepers (the Hiss, the Briar Queen, the Hollow Dog, the Sunk Bell). A pair comes once, at the keeper's own spot, and late to a save that had already dealt with the keeper. The Cantor's weapon from every keeper is something she sings with. There are 112 new pieces, each with one gift and none near the best in the game (no weapon above 16 damage a second, body armour 7 at most). The road keepers' 43 pieces are proposals and wait on the owner. Record: `story/Game Layer/Phase 201 - Every keeper's gear (record).md`.

| | |
|---|---|
| ![The new weapons held in first person](screenshots/p201-fp-sheet.jpg) | ![The road keepers' pieces as icons](screenshots/p201-icons-4-roads.jpg) |
| ![The Heights' keepers' pieces as icons](screenshots/p201-icons-2-heights.jpg) | ![The paper doll in the Stray's Bell-Plate and the Moth-Wing Hood](screenshots/p201-doll-bellplate-mothhood.jpg) |

**The blow lands at the strike (Phase 200, 14 December 2026).** A new fight, now the only one (Phase 216). Your swing draws back and lands when the weapon comes through, a great maul's wind-up more than four times a knife's. Every foe's blow winds up, the first one too, and can be stepped away from. A parry staggers the one who threw the blow; blows shove both ways; the world holds for a moment when a blow lands. And a foe that has not noticed you takes three times the blow from behind, four with a knife, and for the first time you can get behind one: it sees only what is in front of it. Record: [`story/Game Layer/Phase 200 - The blow lands at the strike (record).md`](story/Game%20Layer/Phase%20200%20-%20The%20blow%20lands%20at%20the%20strike%20(record).md).

| | |
|---|---|
| ![The same seeded fight: the old rules above, the new below](screenshots/polish/p200/p200-strike-legionnaire.gif) | ![A great maul's wind-up, and a hound shoved](screenshots/polish/p200/p200-greatmaul-hound.gif) |
| ![A parry staggers a Legionnaire](screenshots/polish/p200/p200-parry.gif) | |

**The graveyard's other details (Phase 194, 13 December 2026).** Oakhaven's burying ground now holds the town's newer dead, as Book One describes them: seven graves heaving "in long soft mounds", salted by the barrow-load, each marked the Reach way, with a flat stone and a smaller stone on top. The seventh is the burial the sexton came about on Rootday: **Bennet Ruddle, thatcher** (Phase 197). The famine stones of 412 have lost their pebbles, since the custom came after them. Davin Hale's stone, "a name on it and nothing underneath", stands from Massday noon. When the Greening comes the mounds rise "like a bed with somebody stretching in it", the grass stands waist-high and glossy, and something pale moves in the paupers' corner. The sexton, Orrin Pale, salts the graves by day and keeps one day: home, the chapel paths, the graves, the chapel. The mites have gone out beyond the Hedge. Record: `story/Game Layer/Phase 194 The graveyard's other details (record).md`.

| | |
|---|---|
| ![The burying ground by day](screenshots/p194/194-wide-day.jpg) | ![The recent graves, salted, each stone the Reach way](screenshots/p194/194-recent-row.jpg) |
| ![Davin Hale's stone, flat turf in front](screenshots/p194/194-davin-after.jpg) | ![The Greening: the mounds risen like beds](screenshots/p194/194-greening-beds.jpg) |
| ![Orrin Pale at work](screenshots/p194/194-sexton-work.jpg) | ![Salt in drifts along the path](screenshots/p194/194-path-drifts.jpg) |

<p align="center"><img src="screenshots/p194/194-pale-thing.gif" alt="Something pale, still moving, in the paupers' corner" width="420"> <img src="screenshots/p194/194-sexton-salting.gif" alt="Orrin Pale salting the new graves" width="420"></p>

**Co-op: the second player sees what the first sees (Phases 192 and 195, 12–13 December 2026).** The owner: "in co op the other player should see exactly what the first player sees." The guest now enters every place through the same steps as the host, with the host's clock, day, weather and story stage applied first. Both players see the same lived-in rooms, furniture, window lights, rain, crash scar, graveyard and clothes. The host's crows and rats are the guest's too: the same birds, pecking, hopping and flying up when either player comes near, with trees, flames and the moored Kestrel moving in step. The count of people the second player sometimes saw wrong (5 extra) was traced to its cause and fixed. A player on an older version is now told so. Records: `story/Game Layer/Phase 192 Co-op sees what the host sees (record).md`, `Phase 195 Co-op crows and rats (record).md`.

| | |
|---|---|
| ![Host and guest at the Boar in the evening](screenshots/p192/sbs-boar-evening.jpg) | ![Host and guest in the roofless scriptorium](screenshots/p192/sbs-scriptorium.jpg) |
| ![Host and guest in Oakhaven's rain](screenshots/p192/sbs-oakhaven-rain.jpg) | ![The same crow on both screens](screenshots/p195/sbs-oak-crows-1.jpg) |

<p align="center"><img src="screenshots/p195/scatter-both.gif" alt="A crow flies up on both screens when the guest runs at it" width="560"></p>

**Stable looks (Phase 191, 13 December 2026).** Everyone's clothes now come from who they are, never from where they happened to start or the order the game listed them. So a person wears the same thing on every visit, at every hour, and after a save. Everyone with a name keeps the clothes they had; 98 unnamed people of 793 changed, drawn from the same clothes of their place. The owner approved it as shown. Record: `story/Game Layer/Phase 191 Stable looks (record).md`.

| | |
|---|---|
| ![The Last Sheaf, before and after](screenshots/p191/p191-sheaf-before-after.jpg) | ![The Synod's service, before and after](screenshots/p191/p191-synod-before-after.jpg) |

**The crash in 3D in the classic view (Phase 190, 12 December 2026).** The Kestrel's torn furrow, the upturned earth, the wreck in the willows and the scriptorium's torn roof are now solid shapes in the classic view too, lit by the hour like the 3D view. Record: `story/Game Layer/Phase 190 The Deep Woods in the classic view (record).md`.

| | |
|---|---|
| ![The furrow, classic and 3D](screenshots/p190/p190-furrow-classic-vs-3d.jpg) | ![The wreck, classic and 3D](screenshots/p190/p190-wreck-classic-vs-3d.jpg) |

**Also on 12–13 December:**
- **Two old test failures traced to their causes (Phase 193):** the portraits test was itself asking Sable a question, and net19 was counting reconnects from the wrong moment. A real co-op fault found on the way is fixed.
- **Only asking Sable counts (Phase 196):** her census moves on only when she is actually asked.
- **The optimisation of 12 December:** arriving at Port Cantabile is twice as quick in its worst frame, and the Chapel, the Valley's rain and the clothes check are cheaper.

**Real weather (Phase 183, 8 December 2026).** Weather now moves across the world from the west, the way it does in the books. A front comes in off the sea at Port Cantabile, crosses the Reach a few hours later, goes over the Woods and reaches the Organum, where the wind from the Woods sounds the pipes. Neighbouring places agree, every day has the same weather in every save, and the books' own days have the books' weather: the north-west wind the day Oakhaven greened, the haze the next sunrise, the snow on the Greenroot road on the nineteenth of Frostmonth. It no longer snows in Oakhaven or the Woods in Harvestmonth ("There had never been snow on the Greenroot road in her life"). Rain and snow slant with the wind, grass, trees, smoke and cloaks lean downwind, puddles lie after rain, snow settles when it is cold enough, the Coast has its morning sea-fog, fewer people walk the roads in a storm, and the HUD names the real weather (in the Valley, "the standing rain"). Record: `story/Game Layer/Phase 183 - Weather (record).md`.

| | |
|---|---|
| ![Rain on a west wind at Oakhaven, slanting across the view](screenshots/p183/p183-rain-wind.jpg) | ![The HUD names the weather: rain, wind from the west](screenshots/p183/p183-hud.jpg) |
| ![The street an hour before the rain](screenshots/p183/p183-dry-before.jpg) | ![The same street in the rain](screenshots/p183/p183-rain-after.jpg) |
| ![Puddles after rain, under a clearing sky](screenshots/p183/p183-puddles.jpg) | ![Sea-fog on Port Cantabile's quays at dawn](screenshots/p183/p183-seafog.jpg) |
| ![A westerly: the oak and the grass lean downwind](screenshots/p183/p183-westerly.jpg) | ![Chimney smoke streaming east in a westerly](screenshots/p183/p183-smoke.jpg) |
| ![The prologue's Greenroot road on the nineteenth of Frostmonth, the book's snow](screenshots/p183/p183-snow.jpg) | |

<p align="center"><img src="screenshots/p183/p183-front.gif" alt="A front comes in at Oakhaven: clear, the cloud thickening, rain, the wind rising" width="480"></p>

**The Weeping Canopy over the Grove, and under it (Phase 146, 7 December 2026).** The Weeping Plaza is now a mile of white marble round the Canopy's foot (the owner's ruling; Book One and the bibles changed to match), and the Sunken Court is its south side. The Canopy (design D: the braided needle under one weeping dome, a kilometre high) is baked from its 3D model into full-sky maps and painted over the Grove's sky in both views, with the hour's light and the mist; its crystals twinkle one by one, slowly, at dusk and at night (Options > Graphics "Canopy crystals twinkle"). Roots come up through the marble at the Court's north edge, and the root path leads to **Under the Canopy**, the trunk's foot: the basin round the roots, P1.2's candles facing in, a seam where you can hear the Chorister saying names (Halder Wick first), a pool that shows a stranger's morning. Two new scores: *The Canopy* on the Court and its streets, *Under the Canopy* at the foot. Record: `story/Game Layer/Phase 146 - The Weeping Canopy over the Grove and under it (record).md`. **The pool's memories (146e):** the pool between the roots shows a stranger's moment from any age of the Canopy's ten thousand years of dead, seventy-six of them painted and written by hand, one at random each look and none again until all have been seen; it comes up through the water, holds, and a drop takes it. Record: `story/Game Layer/Phase 146e - The pool's memories (record).md`.

| | |
|---|---|
| ![The Canopy between the Cloister and the Malting at dusk](screenshots/p146/146-courtlevel.jpg) | ![From the Bell Yard](screenshots/p146/146-yard.jpg) |
| ![Looking up from the Court at night](screenshots/p146/146-courtnight.jpg) | ![At the trunk's foot](screenshots/p146/146-under.jpg) |
| ![A stranger's memory in the pool](screenshots/p146/146e-pool-ingame.jpg) | ![The memories, as painted](screenshots/p146/146e-memories-1.jpg) |

**The deep memories (Phase 146f, 7 December 2026).** The Canopy has been catching the dead for ten thousand years, so the pool now also shows memories from ages nobody remembers, in buildings that stand nowhere any more. They come from three depths. The time of the crowns has a crowned hall, the masons laying the Weeping Plaza for their supper, a city of canals, a water-bridge of arches, and a city of white domes and bells. The long middle of the Octave has a city cut into a red cliff, stone giants at a valley gate, a stepped mountain of brick, a roofless hall of pillars, fields stepping down into the clouds, and a town in the trees. The oldest have houses on stilts over a lake, a ring of earth bank, a wall of stones bigger than houses, a painted cave, a dugout boat, and a whole people asleep on a hill with nothing yet to watch for. There are forty-eight of them, none named. The deeper a memory, the slower it rises, the fainter and more gold it is, and the more silt drifts past it.

| | |
|---|---|
| ![The deep memories, as painted](screenshots/p146/146f-deep-1.jpg) | ![More of them](screenshots/p146/146f-deep-2.jpg) |
| ![Three depths in the water](screenshots/p146/146f-water.jpg) | Films: `screenshots/p146/146f-deep-98.mp4`, `146f-deep-110.mp4` |

**The Rift's smaller places (Phase 147, 7 December 2026).** Of the plan's seven smaller places of the Rift, the books leave two to build, and both are now in the game. A stair door on the wall-walk at Tower Six goes up into **Battery Six**, as Book Three has it: a round room of obsidian open to the east under its lead hood, with the nine-foot brass mouth on its rail, the cylinder, the bellows the size of a cart, the wheel chalked at four and a quarter, the dials and their lead ear-cups, and a crew of twelve, all of them talking. At the Refusal it is the crews', and a stranger is walked down. In the Talking Halls, a man who went to listen left his footlocker, and in it **the Sermon of the Chaplain**, which is in every footlocker on the Watch. It is good, and that is the problem.

| | |
|---|---|
| ![Battery Six](screenshots/p147/147-battery.jpg) | ![The stair door at Tower Six](screenshots/p147/147-stairface.jpg) |
| ![One-Sixty-Two's footlocker](screenshots/p147/147-halls.jpg) | ![The Sermon of the Chaplain](screenshots/p147/147-sermon.jpg) |

**The peopled places, part one (Phase 148, 7 December 2026).** The owner's rule: no place looks or feels empty unless the books say so. Null-Watch now has the crowd Book Three gives it, "on every wall-walk and tower and stair", in pairs, in their lead-plated coats, every one of them talking: pairs walking every stretch of the wall-walk, gunners at the manned batteries, people on both stairs, in the main street, the yards and the lanes, and more in the Talking Halls at the mess tables and the issue-hatch. Talk to one and you hear what they are saying to the one beside them; they do not stop for you. Redoubt Zero's yard and its two taverns are full, and one of the drinkers sits with Forty-Four. Options, "Peopled places", turns them off.

| | |
|---|---|
| ![Before and after: the main street, the square, the wall-walk, the Talking Halls](screenshots/p148/148-before-after.jpg) | ![Redoubt Zero's yard](screenshots/p148/148-redoubt.jpg) |
| ![The Tally](screenshots/p148/148-tally.jpg) | ![The Lead Cup](screenshots/p148/148-leadcup.jpg) |

**Whisper-Grove's rooms, and Wethercombe's chimneys (Phase 161, 8 December 2026).** Whisper-Grove's people are Hollows, who set their tables and never sit down to them. So their houses stand as the night left them, under three years of dust: Halder Wick's table laid for four with a loaf gone to stone, Ivo Renn's two bowls, the hearths cold. The Cloister has its risers in three tiers with chalk crosses and one small shoe. The Malting's clerks sit at their desks, and a Cordon trooper writes his weekly return. Wethercombe's thatched cottages now have their stone stacks over the hearths, smoking.

| | |
|---|---|
| ![The Malting's clerks at their desks](screenshots/p161/161-malting.jpg) | ![A Wethercombe cottage's stack](screenshots/p161/161-combe.jpg) |

**The famine graves, and the Pure Note through the walls (Phase 168, 8 December 2026).** Beside the chapel now stand the stones of the winter the orchards went, as Aldric counts them: the Wetherby twins in one grave, the Hale girl, the miller's three no bigger than loaves, and eleven more in a row, the earth black where the sexton burned fires to dig. And from the Church's coming until the Rite, the Pure Note is heard through the walls of every house in Oakhaven, and in full inside the chapel, where the choir is singing it.

| |
|---|
| ![The famine graves beside the chapel](screenshots/p168/168-graves.jpg) |

**The rooms that slipped through (Phase 165, 8 December 2026).** Ten rooms the earlier passes missed are now lived in, or left as their story leaves them. Your own house on Cooper's Row has joists and two small leaded windows. The Tarrows' house and the Wick House are dusty, with their hearths cold, no fire in the picture and no firelight. The Silent Veil's scriptorium has a limewashed vault, its west stove cold and its east one lit. The Bellwether's drovers sleep upstairs under the thatch, and the cellars are hewn and dark.

| | |
|---|---|
| ![Your house on Cooper's Row](screenshots/p165/165-cooper_house-12.jpg) | ![The scriptorium of the Silent Veil](screenshots/p165/165-lib_scriptorium-12.jpg) |

**Book Three's rooms: Redoubt Zero and Null-Watch (Phase 164, 8 December 2026).** In the taverns of Redoubt Zero, "where the dead don't rot", the off-duty troopers now sit to the tables with a tankard each, round the clock. Forty-Four keeps his table, a cup in front of him. The guard-room under the Redoubt, the old store in the Wall and Battery Six are vaults of obsidian banded in lead. Every window at the Redoubt and in the Wall is shuttered in lead against the Maw, except Battery Six's, which is open to the east.

| | |
|---|---|
| ![The taverns of Redoubt Zero](screenshots/p164/164-p114_taverns-20.jpg) | ![The guard-room under the Redoubt](screenshots/p164/164-p114_guard-12.jpg) |

**Sol-Luminary's rooms (Phase 163, 8 December 2026).** Under Sol-Luminary, in the Umbral Tiers, every window is painted black and no daylight gets in. In a hanging house the family sit to their scrubbed table with a cup each, speaking in the Narrow, and one of them works at the frame for black cloth. The anchor-house, the Basilica school and the Vigil have stone and limewashed vaults on ribs. The school's lancets are black glass; the Abbess's one small window shows the white peaks. Stillwater Landing turned out to have no rooms to build: its lockkeeper keeps his door shut by design. Three choices for it are in the record.

| | |
|---|---|
| ![A hanging house: the family at table, in the dark](screenshots/p163/163-p149_home_a-12.jpg) | ![The Abbess's cell at the Vigil](screenshots/p163/163-p96_cell-11.jpg) |

**Ceilings to the house, windows to the day, and Book Two's rooms (Phase 162, 8 December 2026).** Every room now has a house behind it, and the house decides its ceiling. A two-storey house in Oakhaven keeps its flat beams. The Hollow's back-to-back rows and Wethercombe's flint cottages are open to the thatch, with crooked poles in the poorest. The Greenhall rises to its carved trusses, and the tithe barn to its king-posts. The chapel has a ribbed vault, the Governor's house coved plaster with a rose, and the Coast's rooms are cut into the rock. The *Kestrel* has a ship's deck overhead.

Windows sit in the outside walls, as many and as fine as the people could pay for: a shuttered cloth hole, small leads, diamond panes with curtains, round scuttles. The daylight comes in through them by the hour. In Port Cantabile, the Harbour's hands sit at the office's long table, the chandler has his customers and his helm in the window, and Marrin Tace keeps her table laid for one beside her second chair. Hesper's children sit down to supper on Driftwood Cay.

| | |
|---|---|
| ![Hesper's children at supper under the driftwood roof](screenshots/p162/162-p150_orphans-18_4.jpg) | ![The Kestrel below-decks](screenshots/p162/162-p16k_kestrel_below-12.jpg) |
| ![A Wethercombe cottage's window at noon](screenshots/p162/162-p151_cot_cob-12-window.jpg) | ![The Greenhall, open to its carved trusses](screenshots/p162/162-greenhall-11.jpg) |

**The optimisation of 8 December 2026.** Three costs measured and removed, each giving the same answers as before:
- a look for a body under the crosshair no longer asks about every tuft of grass, which was the largest cost of Wethercombe's world step;
- the 3D view's sprite chooser is no longer timed with two clock reads per sprite per frame;
- the painted people are enlarged in two passes, 1.5 times as fast, pixel for pixel the same.

The speed tool now measures six more places. Record: `story/Game Layer/Optimisation of 8 Dec 2026.md`.

**The optimisation of 9 December 2026.** The places of 8 December were measured on the slowed machine: the Organum's road, square and Chapel at the midday office (124 seated), the Valley from the Combe and in the rain, the scriptorium, Cantabile's Lantern Yard and Long Mole, the Boar and Oakhaven at supper, and the burying ground. None of the new work is a large cost (the Organum at most 2% of the processor). Compared with Phase 173, the old places are no slower beyond the machine's own swing; the one new cost that shows is the crowds' change of clothes (about 1–3% of the world's step). The Organum's 18.6 ms reading was the clock under load: the same 1,628 pixels each frame, 0.1–0.6 ms at the median.
- **Changed:** Oakhaven's placements and named routines no longer walk the town's 394 things thirteen times a step to change nothing. Their cost is down by 55–60% (for example 46 to 21 ms per 5 s on the Low preset). The game does exactly what it did before, checked against the old code over a whole day.
- **Tried and undone:** sharing one walk grid among the lived-in rooms' walkers. It was exact, but it saved under a millisecond a walk.
- **The speed tool:** each scene's hour now really is set (since 8 Dec a line had slipped into a comment), and it can measure the extras and the arrival itself.

Record: `story/Game Layer/Optimisation of 9 Dec 2026.md`.

**The optimisation of 12 December 2026.** The four costs the 9 December pass could only propose, now removed. Each gives the same answers as before: checked against the old code, and against main's own game, picture by picture. Figures are medians of three on the machine slowed four times.
- **The crowds' change of clothes** (js/dress182.js) no longer walks every person of a place every step. It looks only where the list changed, with a whole walk every fifteenth step as a safety net. Wethercombe: 46 ms per 5 s to below the profiler's cut-off; Oakhaven: 18 ms to below it.
- **The Chapel's office** (js/organum179.js) remembers each worshipper's seated picture and seat: 44 to 25 ms.
- **The Valley's drops** (js/valley180.js) asks only the cells near the walker: 14 to 8 ms.
- **Arriving at Port Cantabile** (js/paintfolk76.js): a moving painting is rigged when it is first painted, or one a frame ahead, not every look at once. The worst frame of the arrival: 4.3 s to 2.1 s. The loading of the place: 2.1 s to 0.5 s. 150 frames after arrival are the same, pixel for pixel.
- **Not changed:** an extra's start (3.5–5 s). It would mean building only the extra's maps, and 91 modules add to Book One's world at the start; the record has a plan.

Record: `story/Game Layer/Optimisation of 12 Dec 2026.md`.

**Rooms lived in (Phase 160, 8 December 2026).** Twenty-five rooms of the Reach before the Rite now have their own structure:
- the ceiling is at the room's own height, held up by beams, joists or rafters (the Boar's "low black beams", the Greenhall's carved tie-beams and posts);
- the hearths are stone from the floor to the ceiling, with a real fire, and the chimney outside stands on the roof over them;
- the furniture is in 3D: tables (felt at the Boar), benches, settles, stools, chairs, beds and shelves full of books, jars and loaves.

People sit at them with legs of their own, and come and go through the day. At the Boar they fetch their tankard at the bar and carry it to a seat; at a Wethercombe supper they take their bowl from the pot; in the reading rooms they take a book from the shelf. Their empties stay after them. Wethercombe's beds have sleepers at night.

| | |
|---|---|
| ![The Boar in the evening](screenshots/p160/160-tavern3.jpg) | ![The Boar's hearth](screenshots/p160/160-hearth.jpg) |
| ![Sitting on the Greenhall's bench](screenshots/p160/160-bench2.jpg) | ![The Cobleys at supper](screenshots/p160/160-cottage.jpg) |

**Interiors at work, Oakhaven (Phase 159, 8 December 2026).** The first part of the interiors work. The Greenhall gets the Synod's and the Consortium's banners, two Legionnaires at its door and petitioners waiting. Tull the baker is at his oven beside his wife, two hands work the tannery's pumps, a patient waits at Rooke's surgery, and a customer is at the chandler's. Orla Hale's and Lyra's houses and the Boar get the things the book gives them. All of it is gone after the Greening.

| | |
|---|---|
| ![The Greenhall's door and its Legionnaires](screenshots/p159/159-greenhall2.jpg) | ![The tannery](screenshots/p159/159-tannery.jpg) |

**The story in order (Phase 158, 8 December 2026).** A standing rule from the owner: nobody, no quest and no place turns up before its time in the books. Every place the player can reach at each stage of Book One was checked by day, dusk and night, and `test/order158.test.js` now keeps it that way. Wethercombe's drovers wait outside Oakhaven's locked Hedge gate instead of walking in, the Reach's journeys stop with the Greening, nobody hunts in the dead Spectral Woods, and sea fishing belongs to the Coast.

**A second look at the four towns (Phase 157, 8 December 2026).** The Boar & Dulcimer fills to "a third full" in the evening, as Book One has it, and Oakhaven's lamplighters walk the hush-lamps at dusk. Port Cantabile's Long Mole, Lantern Yard and Salt Stair get the people of Book Two: old men on the Mole, the glass-shot seller, a broadsheet crier, the rope-and-tar seller, and people on the wet flights. Stillwater Landing gets dock hands by day and smugglers by night. Whisper-Grove is left to its Hollows.

| | |
|---|---|
| ![The Boar in the evening](screenshots/p157/157-boar.jpg) | ![The Long Mole](screenshots/p157/157-mole.jpg) |
| ![The Lantern Yard's broadsheet](screenshots/p157/157-yard.jpg) | ![Stillwater Landing's quay](screenshots/p157/157-landing.jpg) |

**The peopled places, part five (Phase 156, 8 December 2026).** The Deep Woods camp now has the *Kestrel*'s twenty-one refugees and nine children, as Book One counts them: Hetty Bram counting the nine in a nest of canvas, Bettany's sick-place, Pennick with his bound leg, and a second small fire. Nine clerks of the Catalogue keep the Malting's clerks' hall by day, as the book has it. Whisper-Grove's Hollows keep their loops in the Moot-house, two more salvagers work Cross Pool, and Phase 155's travellers are seen crossing the Watch Downs. The Cloister is left empty, as the book leaves it.

| | |
|---|---|
| ![The Deep Woods camp by day](screenshots/p156/156-camp2.jpg) | ![The Malting's clerks' hall](screenshots/p156/156-hall.jpg) |
| ![The camp by night](screenshots/p156/156-campnight.jpg) | ![Hollows in the Moot-house](screenshots/p156/156-moot.jpg) |

**A living world (Phase 155, 7 December 2026).** People now have lives beyond their own place, a few at a time. Wethercombe's drovers walk the drove road to Oakhaven's gate and back. Oakhaven's carters take the Flume road to Stillwater Landing and the Greenroot road to Greenroot. The Tiers' scavengers climb to the White Mile at the dead hour. The Watch's relief waits at the Wall's mast and stands in Redoubt Zero's yard. Travellers caught by nightfall camp by a small fire. Now and then a fret-crawler comes up on Redoubt Zero's apron, and you can fight it beside the Watch or leave it to them. Hunters work snares for hares in six woods and commons. People fish in seven places, from Driftwood Cay to Oakhaven's water-meadow.

| | |
|---|---|
| ![The Watch and a fret-crawler on Redoubt Zero's apron](screenshots/p155/155-fight2.jpg) | ![Hunters at a snare in the Deep Woods](screenshots/p155/155-hunt.jpg) |
| ![Fishing on the Narrow, Driftwood Cay](screenshots/p155/155-fish.jpg) | ![Drovers camped on the drove road at night](screenshots/p155/155-camp.jpg) |

**Fireplaces still, nothing floating (Phase 154, 7 December 2026).** A game-wide check: hearths, campfires, braziers and torches no longer stretch up and down, only their flames move; 1,496 trees, stones, tufts and props on hillsides are set down into the slope instead of hanging over it; and seventeen pictures that stood on air (fallen logs, pews, the safe, the map-table, the winch) stand on their foot.

| | |
|---|---|
| ![The hearth, before and after](screenshots/p154/154-hearth-before-after.gif) | ![A fallen log, before and after](screenshots/p154/154-before-after.jpg) |

**The stones as real megaliths (Phase 153, 7 December 2026).** The Fold's standing stones, the Weekstones and the Grey Wethers are painted again as weathered sarsen and granite, with lichen, rain-streaks and fissures, holed stones like Men-an-Tol and boulders like the Marlborough Downs' sarsens, and they stand off the walkways now. Using one at night turns the view onto its figure in the sky and closes in on it, the figure's lines drawn over the real stars, before its story opens.

| | |
|---|---|
| ![A Weekstone](screenshots/p153/153-week.jpg) | ![A holed needle-stone](screenshots/p153/153-needle.jpg) |
| ![A notch-stone on the Downs](screenshots/p153/153-notch.jpg) | ![The sighting closing in on the Hound's Step](screenshots/p153/153-gifhound.gif) |

**The long roads peopled (Phase 152, 7 December 2026).** The Reach's roads are travelled now, the way Book One has them: quietly, because the hounds come to a voice. Travellers walk the Greenroot road in twos, carters rest at a cart on the verge beside a small fire, timber wagons go down the Flume road to the Landing, and drovers bring a few ewes up the drove road to Wethercombe. At night the walkers have gone in, and only the halts are left, by a fire kept small, a bedroll each, and nobody talking.

| | |
|---|---|
| ![A carters' halt on the Long Common](screenshots/p152/152-common.jpg) | ![The same halt at night](screenshots/p152/152-commonnight.jpg) |
| ![Drovers and their fire on the Grey Wethers](screenshots/p152/152-wethers.jpg) | ![A timber wagon on the Stride](screenshots/p152/152-stride.jpg) |

**Room for everyone (Phase 151, 7 December 2026).** Every peopled place now has beds for its people. Behind the Talking Halls four more bunk-halls run off a corridor, the Watch sleeping in them by turns while somebody talks by the sleepers. Redoubt Zero's barrack blocks open on rows of bunks under a slate of ninety-day strokes, and the Anchorage's chain-crews have a berth by the winch. In Wethercombe the pickers go home at night to three new thatched cottages, the drovers climb to the rooms over the Bellwether, and behind the bales in the tithe barn the Last Sheaf waits, plaited and hidden, until the Church has gone.

| | |
|---|---|
| ![The long bunk-halls](screenshots/p151/151-halls.jpg) | ![A barrack at Redoubt Zero](screenshots/p151/151-barrack.jpg) |
| ![The Haywards' cottage at night](screenshots/p151/151-hay.jpg) | ![The Cobleys' kitchen](screenshots/p151/151-cob.jpg) |
| ![The Yeos' cottage](screenshots/p151/151-yeo.jpg) | ![The Last Sheaf, hidden in the barn](screenshots/p151/151-sheaf.jpg) |

**The peopled places, part three: Wethercombe and Driftwood Cay (Phase 150, 7 December 2026).** It is apple harvest in Wethercombe: pickers at the trees, a ladder carried between the rows, children after the windfalls, stooks going up by the barn, drovers in the Bellwether's yard and at its tables. The Hursts' farmhouse has its beds, its churn and its mending now, and steps cut in the chalk go down to an apple cellar. Out on Driftwood Cay, Hesper's orphans play round the house and the wash-line by day, and at night the door opens on a passage of boots from big to small, a kitchen with the long table, nine cots, the carers' room and a rock cellar for the salt-fish. The Low Rings stay empty, as the books leave them.

| | |
|---|---|
| ![The orchard at harvest](screenshots/p150/150-orchard.jpg) | ![The Bellwether's yard](screenshots/p150/150-yard.jpg) |
| ![The Hursts' farmhouse](screenshots/p150/150-farm2.jpg) | ![The apple cellar](screenshots/p150/150-fcellar.jpg) |
| ![Driftwood Cay by day](screenshots/p150/150-cay.jpg) | ![The orphan-house kitchen at night](screenshots/p150/150-orph2.jpg) |

**The peopled places, part two: Sol-Luminary (Phase 149, 7 December 2026).** The Umbral Tiers live as Book Two has them: black-clad people on the walkways in the dark, some with a lantern shuttered to a slit, fathers with a child on the chest, whole families asleep by day in hammocks slung under the walkways "in rows like bats", every shutter open a crack with a lamp turned down behind it and sometimes an eye. By day they whisper; by night they do not speak at all, and that is when they are out. Up the first ladders a door with VELL burned beside it opens on a hanging house of five rooms off a black-walled hallway, with a hold slung under it over the drop. The Anchorage's chain-crews work the winch with Bardo, and scavengers sit on the White Mile's shelf at the dead hour.

| | |
|---|---|
| ![The Tiers by night](screenshots/p149/149-way2night.jpg) | ![The black market by night](screenshots/p149/149-marketnight.jpg) |
| ![The Vells' front room](screenshots/p149/149-home2.jpg) | ![The hold under the house](screenshots/p149/149-hold.jpg) |

**The Willow Walks and the Plaza of the Willows (Phase 146c, 7 December 2026).** East of the Court, a marble causeway half under water runs through the Long Colonnade, past a drowned house where the looters keep a tally (NOT AGAIN, in another hand) and a salvage crew who do not speak; at night a voice from the north says names. It ends in **the Plaza of the Willows**, sunken white marble a foot under water, where the four Hollows of Book Four stand at their places among twenty more, and through the arch the Plaza of the Fountains, not entered. Sable has a new subject: count three loops for her census, standing still and quiet by each.

| | |
|---|---|
| ![The Willow Walks at dusk](screenshots/p146/146c-walks.jpg) | ![The Walks at night](screenshots/p146/146c-walksnight.jpg) |
| ![The Plaza of the Willows](screenshots/p146/146c-plaza.jpg) | ![The woman in the doorway](screenshots/p146/146c-doorway.jpg) |

**A Cordon checkpoint, and Cordon-Captain Reyes (Phase 146d, 7 December 2026).** South from the Court, the road out of the Grove runs through the woods to the Synod's Cordon: a striped barrier down and chained, four troopers in iron-grey who keep the field manual and will not look at you, a Hollow standing at the pole till evening, a board of rotations three weeks long, four bowls of porridge nobody has eaten. Cordon-Captain Reyes is by his hut: he rotates his men every three weeks, because longer and they stop eating, and writes an honest report every week that nobody reads. This week's is on the table in the hut. Read it to the end. Nobody here is hostile, and nothing can be lost.

| | |
|---|---|
| ![The road out, and the Cordon](screenshots/p146/146d-cordon.jpg) | ![The barrier at dusk](screenshots/p146/146d-barrier.jpg) |
| ![Cordon-Captain Reyes](screenshots/p146/146d-reyes.jpg) | ![Talking to Reyes](screenshots/p146/146d-reyestalk.jpg) |

**The six calling consequences (P1.2, 6 December 2026).** The people who matter notice what you were: Ignatius Crane sees a Flambeau Penitent's bearer's habit and asks which chapter; Vane sees a Corsair count the room and names his pistols, Last Rites and Second Opinion; Bettany hears a Cantor's breath and remembers whether you were at the Madder birth; Tobiah sees a Quarry-Hand's hands. The ledger and the logbook print real dates, and the logbook counts the nine days down to Hearthday. The Weeping Canopy now stands in Whisper-Grove's Sunken Court as the books describe it, the Memory Anchor, fused wood and crystal a kilometre high, and on Canopy night you can set a candle at its foot for each name in your ledger. If you answered the voice in the Hedge, the first fire in the Deep Woods brings a grey Echo card; a Glass-Hand can lay the glass on the stone and Listen. Four lines of dialect and feast talk, and a Hollow mourner at the Mausoleum door still waiting for the bell, answered by tone. A new test (45 checks). Record: [`story/Game Layer/P1.2 - The six calling consequences (record).md`](story/Game%20Layer/P1.2%20-%20The%20six%20calling%20consequences%20(record).md).

| | |
|---|---|
| ![The Weeping Canopy from the Sunken Court (P1.2's column, replaced in Phase 146)](screenshots/p12c/p12-canopy-day.jpg) | ![Candles at the Canopy](screenshots/p12c/p12-canopy-night.jpg) |

**The Madder birth, and Ilse Brennan teaching (P1.3, 6–7 December 2026).** On the first evening, Nullday, the Madders' door stands ajar with felt hung across it: stand in the doorway and listen, and you hear the birth as Book One tells it, Bettany's murmured charm, "Here she comes", the silence, Lyra's hum, and on the third breath a cry no louder than a kettle beginning to think about boiling; then Lyra goes out past you, shaking. Or let the day go by and hear in the lane that the girl was born and lived. Ilse Brennan, voiceless since the throat-fever of 408, now teaches the tending breath herself once her lost books are home, by slate, hands and breath through Hold the Pitch, free; Bettany's paid lesson stays. Her account of losing her voice now matches Book Four. The bees' birth skep waits for the birth. French throughout; a new test (37 checks). Record: [`story/Game Layer/P1.3 - The Madder birth and the voiceless song-teacher (record).md`](story/Game%20Layer/P1.3%20-%20The%20Madder%20birth%20and%20the%20voiceless%20song-teacher%20(record).md).

| | |
|---|---|
| ![The Madders' door on Nullday](screenshots/p143/143-door-card.jpg) | ![In the doorway](screenshots/p143/143-doorway.jpg) |

**The Flambeau Penitent (Phase 141, 6 December 2026).** The callings, part three (127b), in full. A new calling registers as the Catalogue Clerk and the Quarry-Hand do: the sight (radius 10) reads the Church's column — the Inquisitor's red-gold pip and the censer's arc, the herald's sunburst seal, the choir's gorget, the sisters' collar, the Flambeaux's flame with an iron line down when the column is stopped. The acts: "Fall in behind the fire" as a third card at the gate, the first stave answered instead of counted (once a game), rest under the lid spared, and a Quarry-Hand's shorter pump stroke. The Penitent's hooks sit in `church55` (gate, square, tail), `rite43` (the stave, the pumps) and `touches75` (the rest), each guarded so the scene stands for anyone else; the Clerk's second landings add the guarded reads in `callings127`, `malting61`, `grove31` and `audit54`; French (sixteen pairs); a Node test (51 checks). **The second landings, on the Catalogue Clerk where 127b's §3.4 puts them:** the relief on the Malting line (C1; ninety seconds, then C2 if four or more were told — he believes the transit warrant and the yard is not noticed for that visit), the Bell Yard's household boards with the book's entries (40,101, 39,802, 40,991) and C3 appended, the Cloister's nine name-tapes and the collar with holes; and the column's tail place read by the scene, so a Penitent who fell in walks a pace behind the last stave, unchallenged within 1.6 and losing the place beyond 2.5. P8 is said only in town with the note holding. Run in the browser (a staged console run: the gate card and the Clerk's card and choice were clicked on screen, the camera was placed at the tail, and the act lines were called at their points in play): the Penitent's third card, the sight on the column, the stave answered, the rest spared, the square's landing; the Clerk's card, relief, return and C2, the board's 40,101 and the tapes. Picture: Oakhaven on Nullday (the last duty of the week — one person sits at the quiet end of the town and keeps it). Record: [`story/Game Layer/Phase 141 - The Flambeau Penitent (record).md`](story/Game%20Layer/Phase%20141%20-%20The%20Flambeau%20Penitent%20(record).md). ![The gate card, with the Penitent's third choice](screenshots/p141/141-gate-card.jpg)

![The column walking, the sight on](screenshots/p141/141-sight.jpg)

![The Clerk's relief on the Malting line](screenshots/p141/141-clerk-card.jpg)

![The Bell Yard board with 40,101](screenshots/p141/141-board.jpg)

![Oakhaven on Nullday](screenshots/p141/141-oakhaven.jpg)

**The wheel at the shift change (Phase 140, 6 December 2026).** The quarry headframe's sheave now turns at each shift change: three slow turns over thirty seconds, easing up from rest and down to it (the owner's ruling of 6 December 2026; it was one turn in 1.6 s, too quick to see), down at six and up at the Listening Hour (the book's, `[PROPOSED]`), 3D only, behind the switch `GFX.wheel140` (on in every preset but Original, and kept across launches). The wheel keeps its exact place in the map's merged mesh — its eight vertices are the ones eaves78 has always drawn, moved in place at the change — so every rest frame is main's byte for byte, and the turn is a real rotation in the world pass. A fight in the workings, or the quarry at work off, stands it down; a fight that starts mid-turn holds the wheel where it is until the turn's 1.6 s is out, then returns it to rest (`[PROPOSED]`). The wheel's own quads hash `1c2f0825` (0°), `ba9da905` (90°), `c2bbf395` (180°) and `cdd89c7d` (270°); half a second in the angle is 112.5° and the 3D frame differs, while at six −10 s, six +2 s and noon it is the switch-off frame; the classic view never moves. Design: [`story/Game Layer/Phase 140 - The wheel at the shift change (design, for the builder).md`](story/Game%20Layer/Phase%20140%20-%20The%20wheel%20at%20the%20shift%20change%20(design%2C%20for%20the%20builder).md); record: [`story/Game Layer/Phase 140 - The wheel at the shift change (record).md`](story/Game%20Layer/Phase%20140%20-%20The%20wheel%20at%20the%20shift%20change%20(record).md).
<p align="center">
  <img src="screenshots/p140/140-six-before.png" alt="The quarry headframe at six minus ten seconds: the wheel still at the top of the frame" width="420">
  <img src="screenshots/p140/140-six-turn.png" alt="Half a second after six: the headframe wheel turned just past a quarter turn" width="420">
</p>
<p align="center">
  <img src="screenshots/p140/140-noon.png" alt="The quarry headframe at noon, the wheel at rest in daylight" width="840">
</p>

**The roadmap recounted (Phase 139, 6 December 2026).** Docs only: no game code, asset or in-game line changed. The open count was wrong — 42 boxes, not 54 — and five "next:" lines were stale: four pointed at work finished in November, and the fifth at pack weight and wear, which the plan's P4.6 owns. Seven boxes that were already built are now ticked, each with the phase that built it; every remaining box is placed with the stage that closes it, or named as not claimed. [`ROADMAP.md`](ROADMAP.md) is the count's source; [`HANDOVER.md`](HANDOVER.md) mirrors it; record: [`story/Game Layer/Phase 139 - Where the work stands (record).md`](story/Game%20Layer/Phase%20139%20-%20Where%20the%20work%20stands%20(record).md).

**Everyone moves.** Every person and creature keeps their painting and now walks, talks and strikes with real limbs.

<table>
<tr>
<td width="50%"><img src="screenshots/paintfolk76/paintings-in-game.gif" alt="Painted townsfolk walking with moving limbs in Oakhaven"></td>
<td width="50%"><img src="screenshots/paintfolk76/paintings-actions.gif" alt="A painted figure idling, walking, talking and striking"></td>
</tr>
</table>

**Buildings with real shape, and every region builds differently.** Roofs with eaves, gables, upper storeys, dormers, chimneys and lit windows; rain stops at the roof. Oakhaven is timber and thatch, Port Cantabile is lime-wash and slate on its hill, Whisper-Grove is lilac marble, the Hollow is terraces, and Greenroot has its twisted spire.

<table>
<tr>
<td width="50%"><img src="screenshots/eaves78/oakhaven-inn.gif" alt="Oakhaven's inn with its jettied upper storey and thatch"></td>
<td width="50%"><img src="screenshots/eaves78/cantabile-quay.gif" alt="Port Cantabile's quay: lime-washed fronts, blue shutters, slate roofs"></td>
</tr>
<tr>
<td>Oakhaven: timber, thatch and a jettied inn.</td>
<td>Port Cantabile: lime-wash, slate and hoists on the quay.</td>
</tr>
<tr>
<td><img src="screenshots/eaves78/grove-court.gif" alt="Whisper-Grove's court in lilac marble"></td>
<td><img src="screenshots/eaves78/greenroot-spire.gif" alt="Greenroot's twisted shingle spire with its bronze reed"></td>
</tr>
<tr>
<td>Whisper-Grove: lilac marble, lead and arches.</td>
<td>Greenroot: the twisted spire.</td>
</tr>
</table>

**And the six smaller places each build their own way too.** Stillwater Landing is black-tarred board under reed thatch, with no window on the lane side: every one looks at the water. The Low Rings are Oakhaven's drowned quarter, with a tide-line on every wall and one lit window. Wethercombe is flint under deep thatch, where even the yard walls wear a little thatched roof and a straw ram stands on the inn's ridge. Nothing on the Watch Downs has a roof at all. On Driftwood Cay the roof is roped down and weighted with stones against the wind. And the Flume, which nobody built, has ribs: living hoops grown over the water, with a bead of sap-light at each crown after dusk.

<table>
<tr>
<td width="50%"><img src="screenshots/eaves82/flume-ribs.gif" alt="Walking the Flume Road at dusk: living hoops of grown wood over the water, each with a bead of green sap-light"></td>
<td width="50%"><img src="screenshots/eaves82/stillwater-landing.jpg" alt="Stillwater Landing: the lockkeeper's house with its porch, reed thatch and tarred board"></td>
</tr>
<tr>
<td>The Flume Road: the ribs, and their sap-light after dusk.</td>
<td>Stillwater Landing: reed thatch, tarred board, the lockkeeper's porch.</td>
</tr>
<tr>
<td><img src="screenshots/eaves82/wethercombe-inn.jpg" alt="The Bellwether at Wethercombe under deep straw thatch, a straw ram on its ridge"></td>
<td><img src="screenshots/eaves82/wethercombe-farm.jpg" alt="A flint farmhouse at Wethercombe, its yard wall wearing a little thatched roof"></td>
</tr>
<tr>
<td>Wethercombe: the Bellwether, with a straw ram on the ridge.</td>
<td>Wethercombe: flint, thatch, and a thatched yard wall.</td>
</tr>
<tr>
<td><img src="screenshots/eaves82/low-rings.jpg" alt="The Low Rings: upper floors standing out of green water, a dark tide-line along every wall"></td>
<td><img src="screenshots/eaves82/driftwood-cay.jpg" alt="Hesper's orphan-house on Driftwood Cay: a low roof roped down and weighted with stones, a driftwood porch"></td>
</tr>
<tr>
<td>The Low Rings: upper floors out of the water, a tide-line on every wall.</td>
<td>Driftwood Cay: the roof roped down against the wind.</td>
</tr>
</table>

**The Greenroot road: a world that takes a while to cross.** The door that used to open straight onto Greenroot now opens on a road three stretches long, about six minutes at a walk: the Long Common, the middle stretch and Greenroot Wood. No stretch runs straight. Each has a lake, running water to cross, cliffs, a climb and a far skyline; something to find, someone to meet with a small task, and something that only happens at night or in bad weather. Travellers walk it. Old places off it are not empty. Under the ruined lych-house is a dungeon, Singers' Howe, with the Long Rest waiting behind a door that has no handle, and gear found nowhere else.

<table>
<tr>
<td width="50%"><img src="screenshots/road79/delph-dusk.gif" alt="An old stone pit at dusk: glass grown through the rock lights up green and gold as night falls"></td>
<td width="50%"><img src="screenshots/road79/narrows-walk.gif" alt="Walking the road up through the Narrows between two crags, mountains ahead"></td>
</tr>
<tr>
<td>The Delph at dusk. Glass has come up through the rock, and it gives its own light.</td>
<td>Through the Narrows, with the Grey Teeth on the skyline.</td>
</tr>
<tr>
<td><img src="screenshots/road79/land.jpg" alt="The Leap waterfall, the Narrows, the stones out to the eyot, the ruined toll-house"></td>
<td><img src="screenshots/road79/long-common-and-greenroot-wood.jpg" alt="The Delph by day and night, the Bell Oak, the river road, the Cleave, the eel-stage in the fen"></td>
</tr>
<tr>
<td>The middle stretch: the Leap, the Narrows, the eyot, the toll-house.</td>
<td>The Long Common and Greenroot Wood: the Delph, the Bell Oak, the Cleave, the fen.</td>
</tr>
<tr>
<td><img src="screenshots/road79/lych-house-and-howe.jpg" alt="The ruined lych-house with an antiquary and her digger, the mouth of the Howe, and the dungeon inside"></td>
<td><img src="screenshots/road79/hour-and-weather.jpg" alt="The ford dry and flooded, the Leap in spate, a watch-fire at night"></td>
</tr>
<tr>
<td>The lych-house, the explorers camped at it, and Singers' Howe beneath.</td>
<td>By hour and weather: the ford floods in rain, the Leap comes down in spate, a watch-fire burns at night.</td>
</tr>
</table>

<p align="center"><img src="screenshots/road79/plan-whole-road.jpg" alt="A plan of the whole Greenroot road: the Long Common, the middle stretch and Greenroot Wood, with every place on them named" width="92%"></p>

**Every place where the map says it is, with finger-posts and notice boards (Phase 82b).** The travel map's paintings of the Reach and the Woods are now drawn in code from the places themselves, each laid where its gates put it, with the roads drawn between the gates, so every road leaves the way the map shows. A place you have not found is not drawn. Twenty-six finger-posts stand at every way out, in words, not numbers ("THE LEAP. Under it, smaller: GREENROOT, a day and a half."), and six towns have a notice board under its own small roof, with notices, lore and small tasks to take: set eel-traps before light at Stillwater, carry hurdles to the fold at Wethercombe, hang chimes on the Harbour's shrouds, take Rooke's tonic to the marked doors in the Hollow. The Malting yard's way back to the Court is now on its south side, where the map puts it. The text is for the owner's review: [`story/Game Layer/Phase 82b - New In-Game Text (for review).md`](story/Game%20Layer/Phase%2082b%20-%20New%20In-Game%20Text%20%28for%20review%29.md).

<p align="center"><img src="screenshots/p82b-chart-fills.gif" alt="The Reach chart filling in place by place: Oakhaven, the clearing, the Downs and Wethercombe, the Flume Road and Stillwater, then the three stretches of the Greenroot road" width="92%"></p>

<table>
<tr>
<td width="50%"><img src="screenshots/p82b-combe-walk.gif" alt="Walking up to the Bellwether's notice board at Wethercombe, under its own small roof"></td>
<td width="50%"><img src="screenshots/p82b-greenroot-walk.gif" alt="Walking up to Greenroot's notice board by the well"></td>
</tr>
<tr>
<td>Wethercombe: the Bellwether's board.</td>
<td>Greenroot: the board by the mill, with nobody to read it.</td>
</tr>
<tr>
<td><img src="screenshots/p82b-board-panel.jpg" alt="Reading the piling board at Stillwater: notices, lore and the tasks to take"></td>
<td><img src="screenshots/p82b-travel-woods.jpg" alt="The Spectral Woods on the travel map: the Malting yard north of the Sunken Court, the Bell Yard west, the Deep Woods away to the north-east"></td>
</tr>
<tr>
<td>Reading a board: notices, lore, tasks to take.</td>
<td>The Woods: the Malting yard north of the Court, where its door is.</td>
</tr>
<tr>
<td><img src="screenshots/p82b-common-post.jpg" alt="A finger-post inside the Long Common's west gate"></td>
<td><img src="screenshots/p82b-yard-walk.gif" alt="Walking to the Malting yard's south gate, past the Office's painted board on a stake"></td>
</tr>
<tr>
<td>A finger-post inside the Long Common's west gate.</td>
<td>The Malting yard's way back to the Court, south.</td>
</tr>
</table>

**The Flume, down to Stillwater (Phase 83, road 1).** The lane off the Flume Road no longer drops straight onto Stillwater Landing: the road itself is there, in two stretches. On **the Stride** it winds down into Sallow Bottom, among alder and willow, and crosses the brook twice, while the Flume crosses the whole valley overhead in one straight line on grown trunks as tall as a church. After dark its sap-light runs in the channel, one green line from ridge to ridge. On **the Pound Stair** sixteen grown locks step down the hill, each with its square side-pound, and the road zigzags beside them. In rain the Stair "walks" and the low road goes under; afterwards the bottom pound stands empty a while and shows a grating. The lengthsman's three top gates have stuck: hum the Root at them in order, top to bottom, and don't ring the stakes. The text is for the owner's review: [`story/Game Layer/Phase 83 - New In-Game Text (for review).md`](story/Game%20Layer/Phase%2083%20-%20New%20In-Game%20Text%20%28for%20review%29.md).

<table>
<tr>
<td width="50%"><img src="screenshots/p83-stride-night.gif" alt="Walking through Sallow Bottom at night under the Flume, its channel a green line overhead"></td>
<td width="50%"><img src="screenshots/p83-poundstair-walk.gif" alt="Walking down the Pound Stair beside the locks and side-pounds"></td>
</tr>
<tr>
<td>The Stride at night: the Flume's green line in the sky.</td>
<td>Down the Pound Stair.</td>
</tr>
<tr>
<td><img src="screenshots/p83-stride-day.jpg" alt="The Flume on its trunks across Sallow Bottom by day"></td>
<td><img src="screenshots/p83-poundstair.jpg" alt="The road along the locks of the Pound Stair, the side-pounds stepping down the hill"></td>
</tr>
<tr>
<td>The Stride by day.</td>
<td>The Pound Stair: locks, side-pounds, and the road between.</td>
</tr>
</table>

**The drove road (Phase 83, road 3).** The stile in the Watch Downs' south hedge now opens on the drove road, in two stretches. **The Grey Wethers:** the road runs wide and green round the head of a dry valley and through a flock of grey stones lying in the grass like sheep lying down; every one gives a note when knocked, and in a high wind the whole flock sounds by itself. Past a dew-pond the returners, a family come out of the Hedge after two years, are camped with their handcart at the Three Pines; the old woman among them, a drover's daughter, asks you to strike the five raddled stones in the drovers' call. **The Hundred Hollows:** a holloway under hawthorn, then a down of grassed-over pits where hounds lie up after dark, one hollow still open chalk, and terraces down into Wethercombe; at dawn after a wet night, mist fills the combe. The text is in the same review file as road 1.

<table>
<tr>
<td width="50%"><img src="screenshots/p83-grey-wethers.gif" alt="Walking the drove road through the Grey Wethers, grey stones lying in the grass like a flock"></td>
<td width="50%"><img src="screenshots/p83-holloway-walk.gif" alt="Walking down the holloway, sunk between its banks under a roof of hawthorn"></td>
</tr>
<tr>
<td>The Grey Wethers.</td>
<td>The holloway.</td>
</tr>
<tr>
<td><img src="screenshots/p83-three-pines.jpg" alt="The Three Pines at the drovers' halt"></td>
<td><img src="screenshots/p83-dawn-mist.gif" alt="Walking down the terraces into the mist at dawn after a wet night"></td>
</tr>
<tr>
<td>The Three Pines, the drovers' halt.</td>
<td>Dawn after a wet night: down into the mist.</td>
</tr>
</table>

**The trees, larger and of many shapes.** Every tree out of doors now grows to a height of its own kind's (an oak three to nearly six times a person's height, a beech or an ash over five, a hawthorn two or three), most of them middling and a few of them giants, and takes one of its own kind's shapes: spreading, stag-old, tall, leaning, wind-bent, the great field oak. By a house a tree grows only as far as there is room. The Options switch "Larger trees, of many shapes" puts them back.

<p align="center"><img src="screenshots/p83-trees-before-after.jpg" alt="Before and after: the Hanger's wood and an oak on Greenroot Wood's slope, the trees grown and of many shapes" width="92%"></p>
<p align="center"><img src="screenshots/p83-trees-walk.gif" alt="Walking into the Hanger among the grown trees" width="70%"></p>

**Ponies to ride, milestones, and the roads on the map (Phase 84).** Three stables hire a pony for a day (25 sovereigns, 10 back early): the North Gate in Oakhaven, the Bellwether's yard in Wethercombe and the drovers' pen on the Long Common. Each has three ponies in real horses' coats: roan, bay and black; dun, chestnut and palomino; dapple grey, skewbald and leopard-spotted. Pick one by her portrait. Stand by her and press **X** to ride: one and three-quarter times walking pace, a little higher, no bow from the saddle, thrown at the third hard blow. She will not go onto planks, down the Pound Stair, into the Deep Grove or indoors. Left alone she waits six hours, then goes home. A milestone stands by every finger-post; walk past one and the world map can send you there, along the roads, gate to gate. Long journeys stop the night at a halt unless you press on, and an ambush comes on the stretch where it happens.

<table>
<tr>
<td width="50%"><img src="screenshots/p84-coats.jpg" alt="Nine ponies side by side: roan, bay, black, dun, chestnut, palomino, dapple grey, skewbald and leopard-spotted"></td>
<td width="50%"><img src="screenshots/p84-stable.jpg" alt="The drovers' pen: three ponies to choose from by their portraits"></td>
</tr>
<tr>
<td>Nine coats, three to a stable.</td>
<td>Choosing at the drovers' pen.</td>
</tr>
<tr>
<td><img src="screenshots/p84-pony.jpg" alt="The spotted mare saddled and waiting on the drove road"></td>
<td><img src="screenshots/p84-riding.jpg" alt="Riding the drove road, the spotted mare's neck and ears below the view"></td>
</tr>
<tr>
<td>Saddled and waiting.</td>
<td>Riding the drove road.</td>
</tr>
</table>

**The Dry Flume (Phase 85).** Before the Flume was grown, it was built. An arch in a bank on the Stride's valley floor opens on the old stone conduit, dry for two hundred years and lit only by the living Flume's root where it has come down through the roof. Seven rooms: the adit, the conduit, the settling tanks (fret-crawlers in the silt), the wheel-pit (a sluice-gate over the ledge on a worn chain: wedge it or it comes down), the sump (when the Flume draws breath it fills to the roof and drains, so the causeway has to be timed), the pump-hall (iron galleries, the engine's beam, and under it the Standing Note, a mire-drone grown to the size of a cart), and the stair up to the Pound Stair's grating, bolted from below. On the engine-man's bench: the Lengthsman's Hook (it reaches, and it pulls) and Sluice-Boots (silent in water).

<table>
<tr>
<td width="50%"><img src="screenshots/p85-dryflume-arch.jpg" alt="A dressed-stone arch set in a grassy bank under the Flume's wooden trunks"></td>
<td width="50%"><img src="screenshots/p85-dryflume-conduit.jpg" alt="A brick conduit, a glowing green root hanging from its roof"></td>
</tr>
<tr>
<td>The arch on the Stride.</td>
<td>The conduit and the root.</td>
</tr>
<tr>
<td><img src="screenshots/p85-dryflume-pit.jpg" alt="An iron wheel standing in black water in a pit, lit green by a root"></td>
<td><img src="screenshots/p85-dryflume-hall.jpg" alt="The pump-hall: iron columns and galleries, the engine's beam, roots of green light"></td>
</tr>
<tr>
<td>The wheel-pit.</td>
<td>The pump-hall.</td>
</tr>
</table>

**The Antler Galleries (Phase 85).** The open hollow on the drove road goes down into an old flint-mine. Low white galleries run out from the shaft's foot, and the antler picks the miners left lie where they put them down, the further ones rooting and putting up new tines. It is still down there, and stillness is the Hush's: your lamp is the way through, filled and lit at the tallow-cups in the niches. Down a second shaft is the deep: a white forest of antler from floor to roof, the seam of black flint they dug for, and in the deepest gallery the Flint-Back, a fret-crawler grown white in the chalk. The Antler Pick (it breaks armour) and the Floorstone Knife (black flint, almost silent) are down there.

<table>
<tr>
<td width="50%"><img src="screenshots/p85-antler-gal2.jpg" alt="A low white chalk gallery lit by a lamp, an antler pick rooting in the floor"></td>
<td width="50%"><img src="screenshots/p85-antler-forest.jpg" alt="A forest of pale glowing antler in a chalk cavern"></td>
</tr>
<tr>
<td>The galleries, by lamplight.</td>
<td>The white forest.</td>
</tr>
</table>

**The Sunk Lanes, the punt and Cross Pool (Phase 85).** Between Stillwater Landing and the Low Rings there is now a way of its own: old cobbles under a hand of water, boards from roof to roof, a hedge-bank, deep pools on either side. The punt-woman hires her punt for a sovereign; pole it over the deep to what the boards cannot reach. West of the Low Rings lies Cross Pool, the old town: the market cross under clear green water, lit from beneath after dark; the corn loft; the weavers' row, where a child's reed goes back on its hook; the Ladder's Foot, where Oakhaven can be heard over the Hedge; and on a still, clear night the kerbs of the old street rise as stepping stones.

<table>
<tr>
<td width="50%"><img src="screenshots/p85-lanes-lanes.jpg" alt="Boards laid from roof to roof over green water between drowned houses"></td>
<td width="50%"><img src="screenshots/p85-lanes-poolnight.jpg" alt="Cross Pool at night: the drowned market cross and street lit green from beneath the water"></td>
</tr>
<tr>
<td>The Sunk Lanes.</td>
<td>Cross Pool after dark.</td>
</tr>
</table>

**The Deep Grove (Phase 85).** A gap in the north side of Greenroot Wood opens on glades of dwarf oaks grown out of mossy boulders. The path is not the same way twice: in every glade one way sounds lower than the others (and says so in a caption). Follow the low note and the wood lets you in, to the Stool, the oldest tree, a ring of trunks round a hollow where something under the roots is sending in no key the Octave uses. Walk by eye and you are let out where you came in. Nobody is there. After dark the silent circle closes round you, and something waits at the gap.

<table>
<tr>
<td width="50%"><img src="screenshots/p85-grove-glade.jpg" alt="A glade ringed by old oaks and moss-furred dwarf oaks"></td>
<td width="50%"><img src="screenshots/p85-grove-stool.jpg" alt="The Stool: a ring of ancient trunks round a dark hollow"></td>
</tr>
<tr>
<td>A glade.</td>
<td>The Stool.</td>
</tr>
</table>

**Danger and reward on the roads (Phase 86).** The roads now change with the hour and the weather, the same way every time: the pack comes out on the Long Common after dark, the briar wakes in the rain and sleeps in snow, drones come up on the pound banks at night and in storm, the Hollows' dogs come out in mist. There are camps to clear (an Office survey camp, a Quiet Faith vigil, a hound den, a briar-bed; cold for a week once cleared, each with a crate), fires where you can sit until morning, and four keepers that come out only at their own hour: the Hiss, the Briar Queen, the Hollow Dog and the Sunk Bell. The people already on the roads pay for them, and for a week's work besides. An Office column walks one road a day, taking names; fighting it goes in the Office's book. Every notice board says what is on the roads today. Every line is [PROPOSED]: [`story/Game Layer/Phase 86 - New In-Game Text (for review).md`](story/Game%20Layer/Phase%2086%20-%20New%20In-Game%20Text%20(for%20review).md).

<table>
<tr>
<td width="50%"><img src="screenshots/p86-hiss.jpg" alt="The Hiss, a hound the size of a pony, on the Long Common at night in the rain"></td>
<td width="50%"><img src="screenshots/p86-bell.jpg" alt="The Sunk Bell, a great drone over the deepest pool in the Sunk Lanes, in a storm"></td>
</tr>
<tr>
<td>The Hiss, on the Long Common at night in the rain.</td>
<td>The Sunk Bell, in a storm.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p86-column.jpg" alt="The Office column on the road: an assessor, proctors, an outrider and a hushwarden"></td>
<td width="50%"><img src="screenshots/p86-fire.jpg" alt="The raft-hands' fire on the Stride at night, two raft-hands beside it"></td>
</tr>
<tr>
<td>The Office column, taking names.</td>
<td>The raft-hands' fire: sit until morning.</td>
</tr>
</table>

**Gear, matching sets and the first-person view (Phase 87).** Every weapon in your hand is painted in code, its own shape from the world it comes from: a bell-ringer's hammer, a tuning-fork spear, a quarry-hand's night-shift sledge with a Consortium tag and a red rag, a barrow's leaf-blade, a slab of knapped flint. Every piece you wear belongs to one of fourteen matching sets (Tanner's Row, the Hedge-weavers' Hush, the Synod Registry and Arsenal, the Carillon Legion, the Office's Proctors, the Cantors, the Siphon Corps, the Consortium Works, the Free Captains, the Drovers, the Barrow-Wardens, the Flume, the Old Reach): three pieces give a small bonus, the whole set its own. There is a sixth slot for a cape, fifty-two new pieces, six new ranged weapons with their own shot, and every calling starts in its own clothes with its own weapon. Every line is [PROPOSED]: [`story/Game Layer/Phase 87 - New In-Game Text (for review).md`](story/Game%20Layer/Phase%2087%20-%20New%20In-Game%20Text%20(for%20review).md).

<table>
<tr>
<td width="50%"><img src="screenshots/p87-sets-a.jpg" alt="Seven of the fourteen sets on the character card, front and back: Tanner's Row, the Hush, the Registry, the Arsenal, the Legion, the Proctors, the Cantors"></td>
<td width="50%"><img src="screenshots/p87-sets-b.jpg" alt="The other seven sets, front and back: the Siphon Corps, the Works, the Free Captains, the Drovers, the Barrow-Wardens, the Flume, the Old Reach"></td>
</tr>
<tr>
<td>Seven of the fourteen sets, front and back.</td>
<td>The other seven.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p87-ranged.jpg" alt="The ranged weapons in first person: the pistol, the two slings, the hand-crossbow, the crossbow, the Office carbine, the harpoon gun and the hornbow"></td>
<td width="50%"><img src="screenshots/p87-harpoon.jpg" alt="The Free Captains' harpoon gun held out in front on the harbour at Port Cantabile"></td>
</tr>
<tr>
<td>Every ranged weapon, painted in code.</td>
<td>The harpoon gun, on the harbour.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p87-pack.jpg" alt="The fifty-two new pieces' pack pictures"></td>
<td width="50%"><img src="screenshots/p87-pavise.jpg" alt="The Works pavise on the left arm in first person, a short sword in the right hand"></td>
</tr>
<tr>
<td>The new pieces in the pack.</td>
<td>The Works pavise.</td>
</tr>
</table>

**Weight, knocks and following (Phase 88).** Blocking costs fatigue, and with none left you cannot raise your guard. An enemy chasing you comes through the door after you. The weapon in your hand lags behind a turn and settles with its weight (a maul more than a knife). The shield jolts when you block and keeps its scratches and dents until you rest. The swing you drag is the swing you see, whatever the weapon. Every line is [PROPOSED]: [`story/Game Layer/Phase 88 - New In-Game Text (for review).md`](story/Game%20Layer/Phase%2088%20-%20New%20In-Game%20Text%20(for%20review).md).

<p align="center"><img src="screenshots/p88-knocks.jpg" alt="The Synod kite shield in first person, clean on the left, and after twelve blocks on the right: pale scratches and dents across the dead queen"></p>

**The whole continent (Phase 89, approved by the owner on 14 Nov).** All eight realms and the Organum, with as much lore about the places and the people as the books and bibles hold, and a great deal more marked [PROPOSED] where they are thin: five realms the game does not have yet (the Dawning Heights, Cinderhold, the Iron Peaks, the Shifting Dunes, the Rift), built in the spirit of Elden Ring and Dark Souls, with four great places in each (the city's heart, a huge underground, a spire, a magical place), a named keeper for each, lamps to rest at, shortcuts that loop back, and a cost for dying (the Piece). Each realm's great city is laid out by its own note with the owner's Cymatic City Engine. Nothing is built yet; the layouts of every place come next. [`story/Game Layer/Phase 89 - The Continent (lore and great cities, for ruling).md`](story/Game%20Layer/Phase%2089%20-%20The%20Continent%20(lore%20and%20great%20cities,%20for%20ruling).md).

<p align="center"><img src="screenshots/p89/continent-map-half.jpg" alt="The painted map of Aethelgard: the eight realms and the Organum, with every named place, the Tramway, the Kestrel's way, the Rift and the not-colour beyond it" width="96%"></p>

<p align="center"><img src="screenshots/p89/continent.jpg" alt="A chart of Aethelgard: the eight realms and the Organum, with the places the Master Reference gives coordinates for and the great cities placed near them" width="92%"></p>

**Every place, drawn as a plan (Phase 90, approved by the owner on 14 Nov).** Before any graphics: each great place room by room (lamps, the keeper's arena, the shortcut loop back to the first lamp, and what does not open), each great city at walking scale (500 steps across) with the heart's way in, and the Organum's 712 pipes set where the eight figures cross. 33 new great places, 258 rooms, 69 lamps, 65 smaller places sketched. [`story/Game Layer/Phase 90 - The Layouts (for ruling).md`](story/Game%20Layer/Phase%2090%20-%20The%20Layouts%20(for%20ruling).md).

<table>
<tr>
<td width="50%"><img src="screenshots/p90/places-heights.jpg" alt="The Dawning Heights' four great places as plans: the Umbral Tiers, the Anchorage, the Pilgrim Chain and the White Mile"></td>
<td width="50%"><img src="screenshots/p90/city-coast.jpg" alt="Port Cantabile at walking scale: the Salt Stair's six landings on the 639 Hz figure, the way in from the Mole to the sixth landing"></td>
</tr>
<tr>
<td>The Heights' great places, room by room.</td>
<td>Port Cantabile at walking scale.</td>
</tr>
</table>

<table>
<tr>
<td width="50%"><img src="screenshots/p89/eight-cities.jpg" alt="The eight great cities laid out by the Cymatic City Engine at 174, 285, 396, 417, 528, 639, 741 and 852 Hz"></td>
<td width="50%"><img src="screenshots/p89/city-heights.jpg" alt="Sol-Luminary's 528 Hz figure read as the face of the hanging city, with the Basilica, the line, the Foundry, the Umbral Tiers and the Keel Docks pinned"></td>
</tr>
<tr>
<td>The eight cities, each from its own note.</td>
<td>Sol-Luminary, read as the face of a city hung on a mountain.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p89/city-cinder.jpg" alt="Cinderhold's 285 Hz figure: eight fall-roads down the caldera to the Great Beat, the Houses on the rim"></td>
<td width="50%"><img src="screenshots/p89/city-fortis.jpg" alt="Bastion Fortis's 396 Hz figure on a square plate: terraces stepping down to the root-shaft, the Wall on the rim"></td>
</tr>
<tr>
<td>Cinderhold: eight fall-roads to the Great Beat.</td>
<td>Fortis: a square pit of terraces.</td>
</tr>
</table>

**The Souls rules, first in the Reach (Phase 91).** Lamps to rest at: stand by one and it is lit; use it and you are whole again, the place's ordinary foes get up where they first stood (its keeper too, once it has been down a week), and the game is saved. Five so far: the Antler Galleries' shaft foot and floorstone seam, the Dry Flume's adit and stair foot, and the Deep Grove's gap in Greenroot. Die in one of those places and you wake by the last of its lamps you lit. **Your Piece:** the coin you carried and what you had learned toward your next level wait where you fell, humming your note, seen only close as a lilac wisp; stand there and it comes home; die again first and it is gone. Gear is never lost. Two shortcuts opened from the far side: a chimney from the Flint-Back's den up to the shaft's foot, and an iron door barred on the Dry Flume's pump-hall side, so nobody has to time the sump twice. The hour-bead (120 sovereigns, one at a time) undoes a death on the spot; the hour-merchants who sell it come with the Dunes. Options: **Souls rules** (On; Off keeps the old cost of five coins).

<table>
<tr>
<td width="50%"><img src="screenshots/p91/p91-foot.jpg" alt="A lit hush-lamp on an iron post at the foot of the Antler Galleries' shaft, in white chalk"></td>
<td width="50%"><img src="screenshots/p91/p91-piece.jpg" alt="The Piece: a lilac wisp rising from a pale pool on the floor of the Flint-Back's den, with the chimney in the far wall"></td>
</tr>
<tr>
<td>A lamp, lit, at the Galleries' shaft foot.</td>
<td>Your Piece, where you fell.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p91/p91-chimney.jpg" alt="The chimney at the shaft's foot: a dark arched mouth in the chalk with a rope hanging down it"></td>
<td width="50%"><img src="screenshots/p91/p91-door.jpg" alt="The iron door in the Dry Flume's brick, barred across, seen from the pump-hall"></td>
</tr>
<tr>
<td>The chimney: tied off from below until you climb it from the den.</td>
<td>The iron door, barred on the pump-hall side.</td>
</tr>
</table>

**The Dawning Heights, part three: the Pilgrim Chain and the Altar (Phase 95).** An iron stair from Bardo's winch-room goes up to the old robing-room under the seventh anchor-house, where Perpetua Lisle keeps four hundred pilgrims' robes nobody wears. In a robe, the two Flambeaux at the winch let you out of the mouth onto the Pilgrim Chain: a kilometre of black link across the gulf, wholly in the Bleach, which takes you by the hour (worst by day, thinnest in the dead hour before dawn). The Tiers' rule is the way across: "Walk in the shade of the one ahead of you. If there is no one ahead of you, run." The Altar's clerics go out and back under black canopies; the cage, "the only roof on that whole chain" (Book Two), stands at the half-way mark; past it the Flambeaux of the Chain walk each in the shade of his own glass-fire. At the far end Brother-Captain Aurel Sant holds the great steps, and his fire is the only shade in the fight; when it goes out he kneels. From the Altar's rim you see the Altar and the Eye and never set foot there. Three lamps, the cage as a shortcut, and a seventeenth gear set (`js/pilgrim95.js`, `test/pilgrim95.test.js`).

| | |
|---|---|
| ![The chain, and the clerics' canopies](screenshots/p95/p95-chain.jpg) | ![The cage at the half-way mark](screenshots/p95/p95-cage.jpg) |
| ![A Flambeau of the Chain in his own shade](screenshots/p95/p95-flambeau.jpg) | ![Brother-Captain Aurel Sant on the lowest step](screenshots/p95/p95-sant.jpg) |
| ![The Altar's rim at the dawn office: the line, the choir, the Eye](screenshots/p95/p95-rim.jpg) | ![The Glass-Grown's slope and the chain's shadow](screenshots/p95/p95-slope.jpg) |

**The Dawning Heights, part four: the smaller places (Phase 96).** Each was read against the books before it was built, and the books changed every one. The Basilica school meets in a black room on the shade side of the iron wall, because the bench under the east window is in the sealed nave (`js/school96.js`). The plan's "Bell Yard" is the book's black square before the Basilica's west end, where the bell in the black tower silences the Tiers level on level (`js/blacksquare96.js`). Sun-Peak Vigil is a mountain house of twelve who keep a bell, with Abbess Coriel, who helps completely and will not be thanked (`js/vigil96.js`); below it the Chalk Cliffs, where shadow remnants climb at dusk and the Vigil's bell is the only thing that works (`js/cliffs96.js`). Three planned places were not built because the books do not allow them (the nine anchor-houses, the cloud deck, the valley farms), and the White Mile waits for the owner's ruling.

| | |
|---|---|
| ![The school's roll](screenshots/p96/p96-school.jpg) | ![The black square and the white dome](screenshots/p96/p96-blacksquare.jpg) |
| ![Sun-Peak Vigil: the tower and the garth](screenshots/p96/p96-vigil.jpg) | ![Abbess Coriel in her cell](screenshots/p96/p96-coriel.jpg) |
| ![The Vigil's gate and its bell](screenshots/p96/p96-gate.jpg) | ![The Chalk Cliffs at dusk](screenshots/p96/p96-cliffs.jpg) |

**The Dawning Heights, part five: the White Mile (Phase 97).** The owner chose the book's own mile. A doorway in the top wall of the Tiers leads into a gutted house, "a dark room with nothing in it", and a ladder goes up through its roof to a walkway of black planks where the shade stops "straight as a ruled line". Past the line everything is white, and the light takes you unless you cross "from shadow to shadow, the way you cross a river on stones": least in the dead hour before dawn, most by day, slower with black cloth round the face and black gloves on. Offerings lie on the line and are never taken. On the third tier the Unison walks its street, forty in four ranks of ten; they hear noise and nothing else, and they cannot be fought. On the fourth is the old Glassmarket, whose people still stand among the stalls, white and thin enough to see through: "Don't touch them." Across the market's widest gap, by night, the Tallyman counts them, and gives the eighteenth gear set, the Scavenger's Blacks. A drop-line let down from a noble garden is the short way back (`js/whitemile97.js`).

| | |
|---|---|
| ![The line: where the shade stops](screenshots/p97/p97-mile-line.jpg) | ![The two great houses and the carriage](screenshots/p97/p97-mile-houses.jpg) |
| ![The Unison, four ranks of ten](screenshots/p97/p97-mile-unison.jpg) | ![The Glassmarket: a woman with her hand out for a coin](screenshots/p97/p97-mile-market.jpg) |
| ![Two old men on a bench](screenshots/p97/p97-mile-bench.jpg) | ![The Tallyman in the arcade's shade](screenshots/p97/p97-mile-tallyman.jpg) |

**Read aloud, pointed at, and marked (Phase 97).** "Read everything aloud" speaks every line of the game in the device's voice, for a player who cannot read: F2 on and off, F3 or `[` says it again, F4 or `]` reads the whole screen (`js/reader97.js`). The compass shows quest markers as gold diamonds and side-quest markers as pale blue discs, and points at the door toward one on another map (`js/compass97.js`). Any place you read or hear of is marked on its map with a small picture of its kind (`js/places97.js`). Oakhaven's houses stand taller, with front doors over a person's head (`js/eaves78.js`).

| | |
|---|---|
| ![Oakhaven's houses, taller](screenshots/p97/p97-oakhaven-after.jpg) | ![Places and quest markers on the map](screenshots/p97/p97-map.jpg) |

**What was owed (Phase 98).** The last two of the first week's first-person paintings are painted in code, like every weapon since Phase 87: the bare fist, raised where a blade's hand is and wearing what you wear; the glass arm, raised on the left, where that arm is, its azure planes drawn one by one; and the two open hands a Song is cast from, the light between the palms. The hand that is not striking rests low at its own side, and a fist goes straight out (`js/fp87.js`, `js/body21.js`). The Reach's two keepers now leave what every keeper leaves, a trophy and one piece of gear in their realm's look, once: the Flint-Back a shell-plate and the Ridge-Flint, the Standing Note its reed and the Beam-Key (`js/keepers98.js`).

| | |
|---|---|
| ![Bare hands: the right fist raised, the glass fist resting](screenshots/p98/p98-hands-bare.jpg) | ![The glass arm, raised on the left](screenshots/p98/p98-hands-glass.jpg) |
| ![A Song cast from open hands](screenshots/p98/p98-hands-song.jpg) | ![The old pictures](screenshots/p98/p98-hands-before.jpg) |
| ![The Flint-Back's leavings](screenshots/p98/p98-flintback.jpg) | ![The Standing Note's leavings](screenshots/p98/p98-standingnote.jpg) |

**The visual sweep (Phase 106).** Every place photographed and looked at (`tools/dev/sweep106.js`, 404 pictures). Fixed: black ceilings in a dozen rooms in the 3D view, a pale void past the edge of hilly maps, road-walkers stepping out of the gate through you, and the Long Night orchard's frost standing up as cards. Record: [`story/Game Layer/Phase 106 - The visual sweep.md`](story/Game%20Layer/Phase%20106%20-%20The%20visual%20sweep.md).

![Phase 106, before and after](screenshots/p106-fixes.jpg)

**The best look everywhere, part one (Phase 107).** Creatures, foes, items and props close to you in the 3D view are drawn as crisply as the people (Options: "Sharp figures"), and timber rooms each have a ceiling of their own kind: sooty beams in the inns, limewash in the better houses, joists in ordinary ones, rafters under thatch in the mill and barn, smoke-black plaster in the tannery and bakery, boards in the stores. Record: [`story/Game Layer/Phase 107 - The best look everywhere.md`](story/Game%20Layer/Phase%20107%20-%20The%20best%20look%20everywhere.md).

![Phase 107: six rooms, six ceilings](screenshots/p107-ceilings.jpg)

**The best look everywhere, part two (Phase 107).** The Hanger's beeches are round, smooth and grey, with root flares and no bark. The Watch Downs, the drove roads and the low country no longer end in a stone-grey wall: they end in hedgerows whose height rises and falls, with the downs showing over the low stretches, and the Deep Grove in the edge of the wood (Options: "Natural edges"). Oakhaven keeps the Hedge, which is its own.

![Phase 107: the beeches and the edges, before and after](screenshots/p107-beeches-edges.jpg)

**Every town raised (Phase 108).** The other ten towns' houses now stand as Oakhaven's do: taller ground storeys and front doors taller than you, in a case with a step, each town in its own proportions. Record: [`story/Game Layer/Phase 108 - Every town raised.md`](story/Game%20Layer/Phase%20108%20-%20Every%20town%20raised.md).

![Phase 108: four towns, before and after](screenshots/p108-towns.jpg)

**The hands and arms, three options (Phase 109).** For the owner's choice, nothing in the game changed yet: today's hands beside three new ones drawn in code: sculpted and lit by the world, painted, and pixel art. Record: [`story/Game Layer/Phase 109 - The hands and arms, three options (for ruling).md`](story/Game%20Layer/Phase%20109%20-%20The%20hands%20and%20arms%2C%20three%20options%20(for%20ruling).md).

![Phase 109: today and the three options](screenshots/p109-options.jpg)
![Phase 109: the sculpted option by night](screenshots/p109-sculpted-night.jpg)

**The Rift Wall keeps its secret, and the tip (Phase 113).** The books overturned this phase's plan, so it was built another way, as the author ruled. At Tower Nine's foot is the old garrison's store and its Quartermaster, who cannot read and will not say what his errands are for: a crate from the cart, lamp-oil, a blanket, and his sister's letter, which he asks you to read to him aloud. At the third hour of the night, from the wall-walk between Towers Five and Six, you may see a lantern go out along the wall and something answer it from below; nobody names it. The wall is black at night now, and starless. Further along, a cart gate lets onto a sally-way under the wall and out to the tipping stage at the lip, where three half-sentences hang in the air and take you by the jaw until you can finish them from what was dropped on the way.

<table>
<tr>
<td width="50%"><img src="screenshots/p113a-store.jpg" alt="Phase 113: the old garrison's store, racks and crates under one lamp"></td>
<td width="50%"><img src="screenshots/p113a-night.jpg" alt="Phase 113: the wall at the third hour of the night, a far lantern and an answer from below"></td>
</tr>
<tr>
<td>The old garrison's store.</td>
<td>The third hour, from the wall-walk.</td>
</tr>
<tr>
<td><img src="screenshots/p113c-gate.jpg" alt="Phase 113: the cart gate in the obsidian wall, ruts running in under it"></td>
<td><img src="screenshots/p113c-stage.jpg" alt="Phase 113: the tipping stage at the lip, three breaths hanging over the baulk"></td>
</tr>
<tr>
<td>The cart gate.</td>
<td>The stage, and three breaths.</td>
</tr>
</table>

**The deep night sky (Phase 113).** Away from lamps, on a clear night with no moon, the band of star-dust the Reach calls the Chord is a river of stars with dark lanes through it and a bright core low in the east, and three far galaxies hang in the south. A town's lamps wash it out, a full moon softens it, and cloud hides it. Over the Rift there are no stars at all. Options, Graphics: "Deep night sky" (off in the Original and Low presets).

<table>
<tr>
<td width="50%"><img src="screenshots/p113b-chord.jpg" alt="Phase 113: the Chord as a river of stars over the Watch Downs"></td>
<td width="50%"><img src="screenshots/p113b-spiral.jpg" alt="Phase 113: a tilted spiral galaxy low in the south"></td>
</tr>
<tr>
<td>The Chord, from the Watch Downs.</td>
<td>A far galaxy.</td>
</tr>
<tr>
<td><img src="screenshots/p113b-town.jpg" alt="Phase 113: the same sky from a lamp-lit street in Oakhaven, nearly washed out"></td>
<td><img src="screenshots/p113b-classic.jpg" alt="Phase 113: the Chord in the classic view"></td>
</tr>
<tr>
<td>From a lamp-lit street.</td>
<td>The classic view.</td>
</tr>
</table>

**The Fold, and its stones (Phase 113).** The hill people of the Reach have an old faith of the stars: the sky is a fold, the stars are lamps, and eight Keepers stand along the Chord, one for each day of the week. Their stones stand about the world, each set to sight one figure: needle-stones with an eye, notch-stones for the far galaxies, pegs among the Grey Wethers for the five wandering stars, the door of Ewe Barrow for the moon. Stand at a stone's mark on a clear dark night and look through, and you are shown the figure close, with its name, why it is called that, and its story. Under cloud or lamplight you are shown the stone's own cup-marks. Over the Rift the stones are blind. Old Marrable, a lamp-teller, will tell you more by night.

<table>
<tr>
<td width="50%"><img src="screenshots/p113f-badger.jpg" alt="Phase 113: the view through a stone: the Badger, Rootday's Keeper, with its lines, its lamp and its story"></td>
<td width="50%"><img src="screenshots/p113f-farfold.jpg" alt="Phase 113: the Far Fold, a tilted spiral galaxy seen close through a notch-stone"></td>
</tr>
<tr>
<td>The Badger, through Rootday's stone.</td>
<td>The Far Fold, through a notch-stone.</td>
</tr>
<tr>
<td><img src="screenshots/p113f-needle.jpg" alt="Phase 113: a needle-stone outside the Hedge at night"></td>
<td><img src="screenshots/p113f-cupmarks.jpg" alt="Phase 113: too much light: the stone's cup-marks for the Tortoise"></td>
</tr>
<tr>
<td>A needle-stone outside the Hedge.</td>
<td>Too much light: the cup-marks instead.</td>
</tr>
</table>

**Faces of their own, the first three (Phase 124c).** Everyone added to the game since Book One has shown one of two borrowed portraits in the talk window. Three now have painted portraits of their own: Old Marrable, the Null-Watch trooper with roster number 132 (the long coat with lead plates, as Book Three has it), and the Tallyman of the White Mile. By the owner's ruling these are paintings made with a picture-making tool and added as picture files, as the first twenty-eight portraits were; everything else in the game is still drawn in code. Each later portrait is one picture file and one line in a table. Options: "Faces of their own" (off in the Original preset).

![Phase 124c: the talk window for Old Marrable, the trooper and the Tallyman, with the borrowed face for comparison](screenshots/p124-own.jpg)

**Faces of their own, the next six (Phase 124d).** Perpetua Lisle, Ada Pellow (at the book's fifty-one), Marrit Pell, Orrin Pale the sexton (one picture for his three entries), Brenna Loft and Dunna Sedge have portraits of their own. These were made on the owner's Hugging Face account (the Z-Image-Turbo Space), each prompt and seed written down in `story/Game Layer/Phase 124d - Faces of their own, the next six.md`. 246 entries still borrow a face.

![Phase 124d: the talk window for Orrin Pale and for Marrit Pell](screenshots/p124d-own.jpg)

**Faces of their own, the next five (Phase 124e).** Garrow Finch, Nessa Tolliver, Agnes Tull (the book's baker's wife, who "wept with exhaustion into the flour"), Ambrose Vettle and Sim Fletch. 241 entries still borrow a face; the prompts for all of them are in `tools/faces/`.

![Phase 124e: the five new portraits, large and at the game's size](screenshots/p124e-own.jpg)

**The optimisation (29 Nov).** The game was measured on a slowed machine and the largest costs taken out: the walking painted people had been repainting two pictures every frame for everyone within fog distance, seen or not. About twice the frames a second in a street, the woods and the quarry, and a fifth off the load. Nothing looks different. The measurement is `tools/dev/speed.js`; the record is `story/Game Layer/Optimisation of 29 Nov 2026.md`.

**The optimisation, part two: the graphics chip (29 Nov).** The True 3D view draws with the graphics chip; the Classic view paints every pixel on one processor core. A safety net was sending phones and laptops to Classic for good after four slow seconds at the start of play. Now the warm-up is let pass, a slow stretch first makes the 3D picture smaller (Options has a new row, "3D drawing size"), a phone begins at a small picture as phone games do, and a machine parked in Classic is tried once more. The Performance overlay says which view is drawing, at what size, and what the world's step costs. The world builds a fifth quicker. (Stepping far-off people less often was built too, measured at nothing, and taken out.) The record is `story/Game Layer/Optimisation of 29 Nov 2026, part two - the graphics chip.md`.

**The Rift keepers' gear (5 Dec, Phase 114d).** The Rift's two keepers now leave a weapon and a piece of armour made for the calling you play, from the land they hold. The Edge leaves lead and silence: a Lead Brother's hood, a lead-bound sword, a relief's well-aged carbine. Redoubt Zero leaves what the Amalgam swallowed: black tile, cannon brass, numbered lead coats. Both pairs can be had. The Cantor's two weapons are things she sings with: the Listening-Jar, held to the throat the way Cantors have tested themselves for three hundred years, and the Bell-Mouth, a swallowed cannon's brass that turns her song into the Watch's white noise. Record: `story/Game Layer/Phase 114d - The Rift keepers' gear (record).md`.

| The Edge's pairs | Redoubt Zero's pairs |
| --- | --- |
| ![The Edge's gear](screenshots/p114d-gear-edge.jpg) | ![Redoubt Zero's gear](screenshots/p114d-gear-redoubt.jpg) |

![The Listening-Jar, held](screenshots/p114d-jar.jpg)

**The sounds, as they should be (5 Dec, Phase 138).** Every sound was recorded from the game, measured, and set against the books. The Glass-Shot Pistol is a flintlock now, pan-flash and report, where it used to be a whistle. The bells ring with a bell's partials. The Cacophony are bowed wrong notes, and a hound dies like a violin tuned by someone furious (Vol II). A Quiet takes the world's sound away instead of hissing. The Steam Golem lets off steam. The drone under the world takes the note of the realm you stand in. The lamp's whistle and the harbour's reef no longer leak into silence. The floorboard's creak and breaking glass, never made before, are made. Sergeant Vause has a woman's voice, as the bible has her. Record: `story/Game Layer/Phase 138 - The sounds, as they should be (record).md`.

**Redoubt Zero, the Edge and the dawn Refusal (4 to 5 Dec, Phase 114).** The Rift's third part, read from the books first. **The dawn Refusal:** at the sixth hour Null-Watch fires forty batteries of white noise out over the edge of the world; you hear the chant, "Fire.", and the roar from the Talking Halls or the streets, and feel something very far down turn over and settle. The wall is the crews' at that hour, so nobody stands on it with glass, as the book needs. **The Edge:** out through Tower Six's postern onto thirty yards of grey rock, the Lead Brothers along the lip, and three invisible gravewells drifting among them; the midges show you where not to step, and Two-Oh-Eight's pegs mark them for the Brothers' reliefs. **Redoubt Zero:** by Kestrel to the closest built thing to the Maw: its yard and rotation board, its two taverns (Forty-Four still at his table), and its apron of black tiles. Look at the Maw from the top and you forget you were looking, and the Maw's immune response comes up over the lip: no fight, only seventy-five seconds to live through behind lead while the floor stops agreeing to be there. Options, "The dawn Refusal". Record: `story/Game Layer/Phase 114 - Redoubt Zero, the Edge and the dawn Refusal (record).md`.

| The Null-Amalgam on Redoubt Zero's apron (3D view, Cinematic) | The same at night: its halo and its brass give their own light |
|---|---|
| ![The keeper on the apron](screenshots/p114-redoubt-keeper.jpg) | ![At night](screenshots/p114-redoubt-keeper-night.jpg) |
| From the Redoubt's top: the gap the look made, and what came | |
| ![From the top](screenshots/p114-redoubt-top.jpg) | |
| A Lead Brother on the Edge | Tower Six's postern, and the masks on their nails |
| ![A Lead Brother](screenshots/p114-edge-brother.jpg) | ![Tower Six's postern](screenshots/p114-edge-postern.jpg) |
| Redoubt Zero's yard, from the mooring-mast | The Tally: Forty-Four at his table |
| ![The yard](screenshots/p114-redoubt-yard.jpg) | ![The Tally](screenshots/p114-redoubt-tally.jpg) |

**Rooms of their own height (4 Dec, Phase 137).** A place no longer has one ceiling for every room. In the Cloister of the Lost Choir the choir-room rises under its painted barrel vault ("high and narrow", as Book One has it) and the nine-foot Aegis stands under it at last, while the vestry stays a small low room; in the Malting the old malt-store where the presses stand is the tallest room and the archive is still "a long low room under the kiln". Both views draw it; every other place is unchanged, frame for frame and vertex for vertex. Options, "Rooms of their own height". Record: `story/Game Layer/Phase 137 - Rooms of their own height.md`.

| The Cloister's choir-room under its vault (3D view, Cinematic) | The low vestry, seen from the choir-room |
|---|---|
| ![The Cloister's choir-room](screenshots/p137-cloister-choir-3d.jpg) | ![The vestry doorway](screenshots/p137-cloister-vestry-3d.jpg) |
| From the Malting's raised clerks' hall, the low door to the archive (Classic) | Pressing Room I, the old malt-store |
| ![The Malting archive door](screenshots/p137-malting-archive.jpg) | ![The Malting pressing room](screenshots/p137-malting-press-3d.jpg) |

**The world built faster (4 Dec, Phase 135).** Starting or loading a game builds all 104 places first. That build is now a third faster, and starting a game on the slowed machine takes 13.5 seconds where it took 15.2 (two seconds of play included). The places come out the same to the last bit: every map is fingerprinted before and after (`tools/dev/mapprint.js`), and `test/build135` keeps it so. Record: `story/Game Layer/Phase 135 - The world built faster.md`.

**The title sooner (2 Dec).** Twenty of the newer places painted their pictures before the title could appear; they now do it while you are at the title and the character screens. On the slowed machine the title comes 2.2 seconds sooner (9.1 and 8.6 s before, 6.8 and 6.5 s after), with the very same pictures. Record: `story/Game Layer/Optimisation of 2 Dec 2026 - the title sooner.md`.

**The optimisation, a second look (1 Dec).** Measured again from nothing on a slowed machine. Three changes, each giving exactly the same picture (checked pixel for pixel over all 149 people with a moving painting): one picture of a moving painted person costs 28% less to paint, a person's model 32% less to build, and the page is no longer restyled every frame (six touch buttons had their "hidden" mark rewritten every frame). The first half-minute in Oakhaven, where the crowd is, ran at 25.8 frames a second on the slowed machine in Classic Low, from 18.8. Record: `story/Game Layer/Optimisation of 1 Dec 2026 - a second look.md`.

| The 3D view at a phone's screen size, on the automatic drawing size, with the overlay's new first line | The smallest size the ladder goes to (517 by 242) |
|---|---|
| ![The 3D view at a phone's size](screenshots/opt2-phone-auto.jpg) | ![The smallest drawing size](screenshots/opt2-phone-smallest.jpg) |

![The Options row for the 3D drawing size](screenshots/opt2-options.jpg)

**Owed, 30 Nov.** Two fresh games now paint the same people: the paintings used to be written in while the later scripts were still arriving, so on a slow line thirty-one recoloured townsfolk were made before the module that keeps their skin existed. In the Root-vault the third pump man changes places every forty strokes. After dark the Drift-Kestrel's four lift-tanks glow cobalt. The grass tufts are cut at twice the size. The record is `story/Game Layer/Owed, 30 Nov 2026 - two games alike, and five small pieces.md`.

| The Kestrel after dark (3D view) | The pumps at the change |
|---|---|
| ![The Kestrel after dark](screenshots/owed30-kestrel-night.jpg) | ![The pumps at the change](screenshots/owed30-pumps.jpg) |

![The grass tufts, before (top) and after](screenshots/owed30-tufts.jpg)

| Scene (classic view, Low, processor slowed four times) | Frames a second before | after |
| --- | --- | --- |
| Oakhaven street | 7 | 14 (20 to 24 once settled) |
| The tavern | 24 | 42 |
| The Deep Woods | 14 | 24 |
| The quarry | 20 | 40 |

**Faces of their own, the next six (Phase 124f).** Bethan Marl, Moll Fletch, Anselm Fenn, Dessa Quill, Reeve Mossbrook and Ines Tarn have painted portraits of their own in the talk window; 23 people do now.

![Phase 124f: six more faces](screenshots/p124f-faces.jpg)

**Faces of their own, the next six (Phase 124g).** Steward Merrin Oake, Reeds-Miner Tomas, Ilse Brennan, Lissa Merrow, Hob Wendle and Umber have painted portraits of their own in the talk window; 29 people do now.

![Phase 124g: six more faces](screenshots/p124g-faces.jpg)

**Lyra on the stool (Phase 134).** At the Rite Lyra now sits on the stool, as in the book, instead of standing beside it: a seated picture made in code from her own painting, with the book's plain stool under her. In Kaelen's boots you kneel close at her stool and look at her throat; at the first beat his glass hand lies flat on her neck ("thumb along the line of the muscle"), then it pinches as the needle goes in.

| Lyra on the stool | The glass hand flat on her neck | The needle at her throat |
|---|---|---|
| ![Seated](screenshots/p134-seated.jpg) | ![Flat](screenshots/p134-glass-flat.jpg) | ![Needle](screenshots/p134-needle.jpg) |

**Kaelen's pinch (Phase 133).** In Kaelen's boots at the needle the two plain fists are gone. His right hand holds the needle at its eye between finger and thumb, the copper wire falling from it; his glass hand waits at her throat with the thumb held off the finger, and when you hold Use the glass thumb closes ("caught a pinch of skin ... with the glass thumb", Book One). Both the pixel hands and the sculpted hands of the 3D view have the pinch.

| Before | Ready (the glass thumb off) | Pinching (Use held) | Sculpted hands, 3D view |
|---|---|---|---|
| ![Before](screenshots/p133-before.jpg) | ![Ready](screenshots/p133-pinch-ready.jpg) | ![Pinching](screenshots/p133-pinch-held.jpg) | ![Sculpted](screenshots/p133-pinch-sculpted.jpg) |

**The title's flight (Phase 132).** Behind the title a slow flight over six of the game's places now plays, made by the game itself on the Cinematic preset: the Deep Grove, Whisper-Grove's Sunken Court, Port Cantabile at sunset, Oakhaven at dusk, Kaelen's hut outside the Hedge, and the moon over the Hedge. It is silent, loops, stops the moment the title goes, and fills the screen on a phone held sideways. Options, "The title's flight" turns it off (it is off in the Original preset).

| Whisper-Grove | Port Cantabile at sunset | Oakhaven at dusk |
|---|---|---|
| ![Whisper-Grove](screenshots/p132-title-whisper.jpg) | ![Port Cantabile](screenshots/p132-title-cantabile.jpg) | ![Oakhaven](screenshots/p132-title-oakhaven.jpg) |

**The phone layout (Phase 131).** On a phone held sideways the picture fills the whole screen; what the stone bar showed comes back small over the top (the compass, health and the rest). The left thumb has the stick; the right has Strike, Block (hold it), Use and Sing (a tap sings the last song again; a long press opens the Song-book) in an arc at the bottom right, and turns the view anywhere else on the right. Buttons that come and go appear beside the arc when they apply; Menu holds what the bar's CHAR to SAVE buttons did, and "+" opens a small tray with Run, Throw, Weapon and the Song-book. The compass now carries a star for the main road's next step (Old Harrow, Lyra's house, the North Gate, Kaelen's hut, Depot Three, and on to the Kestrel's line), on a computer too. Old Harrow no longer shows three arms from behind. Options, Controls, "Phone layout" puts the old layout back.

| Before | After (the owner's phone, 3D view, Cinematic) |
|---|---|
| ![Before](screenshots/p131-before.jpg) | ![After](screenshots/p131-phone-3d.jpg) |

| The "+" tray open | The Menu sheet |
|---|---|
| ![Tray](screenshots/p131-phone-tray.jpg) | ![Menu](screenshots/p131-menu.jpg) |

**What was owed on the roads (Phase 130).** Greenroot is no longer empty: past the parish row that went quiet in 417, the rest of the hamlet stands shut at the north of the green, a face at a cracked shutter by day and a lamp by night, and Ketty Gorran will talk to you from her step and no further. On the Long Common the mail-cart rests halfway, its carter with a letter that "has been chasing" a skyship's captain "a fortnight" (Book One), until the Office's clerk takes it up the Kestrel's ladder. On the Watch Downs Abel Sedge has turf for the charcoal-burner's clamps.

| Greenroot: a watcher by day, a lamp by night, Ketty at her door | The mail-cart on the Long Common |
|---|---|
| ![Greenroot](screenshots/p130-greenroot.jpg) | ![The mail-cart](screenshots/p130-mailcart.jpg) |

**The Carrow Bore, hung (Phase 129).** The book has the Bore hang "in the middle of it on its chains", its head "buried in the Root to the collar", in a chamber whose walls go "away into the dark above". The Root-vault's roof is now 3.4 storeys up, and the Bore hangs from it on four chains with green-gold glass welling at its foot (Options: "The Carrow Bore on its chains"; off in the Original preset). Before, it stood under a cottage-height roof with its whole screw showing.

| Before | After (Classic view) | After (3D view) |
|---|---|---|
| ![Before](screenshots/p129-bore-before.jpg) | ![Classic](screenshots/p129-bore-classic.jpg) | ![3D](screenshots/p129-bore-3d.jpg) |

**The callings, part two: the quarry (Phase 127).** The Oakhaven quarry is at work (Options: "The quarry at work"): men at the faces, the drums and the spoil, the shift changing at six under the headframe, a clerk with a tally-book at the rim, and four hundred feet down the book's men at the pumps, "working the long iron handles in pairs, up and down, with a rhythm so perfect it looked like clockwork". A Quarry-Hand sees the sprung leg of a scaffold and the line a rock face will split on, and can shoulder a crate and be taken for one of the shift. A Catalogue Clerk reads the serial stamped in the bronze beside a Legionnaire's grille, and can copy the name the bell murmurs into their book.

![Phase 127: the quarry at work](screenshots/p127-work-day-3d.jpg)

![Phase 127: the shift under the headframe before six](screenshots/p127-work-rim-0620-3d.jpg)

![Phase 127: the Catalogue Clerk reads the stamp](screenshots/p127-clerk-stamps-3d.jpg)

![Phase 127: "Copy it into your book"](screenshots/p127-clerk-card.jpg)

![Phase 127: the Quarry-Hand at a scaffold](screenshots/p127-quarry-timber-3d.jpg)

![Phase 127: the line the rock would split on](screenshots/p127-quarry-seams-3d.jpg)

![Phase 127: the switch on, and off](screenshots/p127-off-3d.jpg)

**The roads filled, part one (Phase 128a, building).** Old Marrable, the lamp-teller at the Weekstones, was the smallest person in the game, 26 by 30 pixels. She is drawn again at twice the size.

![Phase 128a: Old Marrable, before and after](screenshots/p128a-marrable.jpg)

On the wall of the Null-Watch the book's brazier stands at the foot of Tower Six ("where the battery crew warmed their hands").

![Phase 128a: the brazier at the foot of Tower Six](screenshots/p128a-brazier.jpg)

**Cheap wins (26 Nov).** The skyship that crosses the sky over the Woods is now the book's *Kestrel*: "brass-ribbed and oak-planked, with a patched grey envelope and four lift-tanks slung beneath her keel". She had been drawn with masts, sails and pennants, which the book's ship does not have. And in a hero's boots the bottom bar names the hero.

![The Kestrel in the sky, before and after](screenshots/cw26-kestrel-sky.jpg)

![In a hero's boots the bar names the hero](screenshots/cw26-boots-hud.jpg)

And in Sable's boots her hand lies open on the crate's lid, as the book has it ("She put her good hand flat on the lid"), where it had been a fist.

![Sable's hand on the lid, before and after](screenshots/cw26-lid-hand.jpg)

**The callings, part one (Phase 126).** Your calling now notices things. Stand still for a moment and your trade's own sight comes up over the world (Options: "Your calling's sight", hidden / when you stand still / always). A Glass-Hand hears the bells: the pale lilac core inside every Legionnaire's bronze, the brass hand-press at a proctor's belt, the Factor's green lenses. Lay your glass hand on a Legionnaire's bell and the glass drinks its alarm; the tideline climbs, and for a minute your hand rings so that any bell near you hears it, and tells Vosk at her morning walk. A Cantor hears who is humming and how true: the night-hummers at the crossings, Bettany's wide wobble, Old Tam's short true note, every lit hush-lamp's thin whistle, the choir's unbroken line and the Pure Note lying over the town like a lid. A Cantor's murmur stays under the Narrow, above the Hush and below everything that listens, and can hum the tending note into a companion's hands, or the Root note into Hob Wendle's at the Grafters' round. A Corsair reads loads and lines: the Kestrel riding heavy at her mast, where a scaffold or a chandelier will land when its lashings go, and on a deck in the air which grapnel has bitten deepest; a hook can be slipped by hand, slowly and silently, where the axe is quick and loud, and on cargo night a Corsair can sign to Mags behind the clerk's back. Every other calling plays exactly as before. On cargo night it is Vane, as in the book, who says "Annet. You're going home."

![Phase 126: the Glass-Hand's sight in the quarry, two cores through the bronze (3D view)](screenshots/p126-glass-cores-3d.jpg)

![Phase 126: a proctor's hand-press, seen by the Glass-Hand](screenshots/p126-glass-press-3d.jpg)

![Phase 126: By the bell](screenshots/p126-glass-bell-card.jpg)

![Phase 126: the Cantor at a crossing at night: a night-hummer's thread and a lamp's whistle](screenshots/p126-cantor-night-3d.jpg)

![Phase 126: the choir's unbroken line on the road](screenshots/p126-cantor-choir-classic.jpg)

![Phase 126: the Corsair at the rim: the Kestrel's tanks and keel plumb](screenshots/p126-corsair-mast-classic.jpg)

![Phase 126: an air93 deck, hooked: a grapnel chain, the weights, the tanks, one weeping](screenshots/p126-corsair-air93-3d.jpg)

![Phase 126: the sight on, and off (the frame exactly as before)](screenshots/p126-off-3d.jpg)

**The six strangers (Phase 125a).** Your traveller is now their own person. Until now the six faces at the start were six people out of the books (Kaelen, Lyra, Vane, Sable, Rooke, Mags), each with that person's history written as "you", so a player could be Kaelen Vance and then walk out of the gate and meet him. The six pictures stay; each has a new name and a past that belongs to nobody in any book, drawn from the far countries the Series Bible gives: Ruan Hendy of the Iron Peaks, Kerra Ellery from above Wend's Ford, Esk Penhale of Driftwood Cay, Merryn Callis of the Organum, Piran Brackett of Slag-Town, Jenet Lowen of Mirage Rest. Two callings carried a hero's own title and are renamed: the **Glass-Hand** (a bore-hand glassed by raw seam glass; "the Dissonant Blade" is Kaelen) and the **Catalogue Clerk** (a conscripted Office clerk; "Archivist of the Veil" is Sable, the last Veil-sworn scribe). Every calling's history is rewritten from what the books give that trade. Old saves keep their traveller's name, calling and face.

![Phase 125a: the calling list with its two new names, and the six likenesses with their new names and pasts](screenshots/p125-strangers.jpg)

**In their boots (Phase 125b).** At six moments of Book One you step into the hero's own boots and do what they did, well or badly. As Kaelen you put the needle through a fold of Lyra's skin with the glass thumb, fast, because slow would look wrong, and keep still while the Inquisitor crouches a foot away; as Lyra you hold one hundred and seventy-four through the Hold and sing it down a whole fifth; as Kaelen again you take fifty-one seconds over eight bolts and seat the coil; as Vane you count One to Ten, take the axe at Five and cut at Ten; as Sable you read three entries back to Vane and never look at the Ledger; and as Lyra, between the willows past the last lamp, you sing her father's office until the coda is sung alone. The words on screen are the book's own. A slip is the grey Echo and never changes what happens. Your calling notices what it knows (a Cantor hears the note, a Corsair counts with Vane). Options: "Hands in a hero's boots", the hero's own or yours. The traveller no longer sings Lyra's coda or strikes the Wearer, and the Rite's eyeline and lenses games are gone: the book has none of them.

![Phase 125b: Kaelen's glass hand and the needle at the pinch](screenshots/p125b-needle.jpg)

![Phase 125b: the eight bolts, the spanner at the plate](screenshots/p125b-bolts.jpg)

![Phase 125b: One to Ten, Vane at the rail with the axe at Seven](screenshots/p125b-rope.jpg)

![Phase 125b: the three names, eyes on Vane](screenshots/p125b-names.jpg)

![Phase 125b: the coda, "Ten feet."](screenshots/p125b-coda.jpg)

**The recoloured townsfolk keep their skin (Phase 124b).** Thirty-six people in the game are the townsman's, the townswoman's or Hob's painted figure in other colours: the packman on the road, Oona Salt and the harbour's people, the Flume's dock-folk, the market's and the sheepwalk's. The recolour used to tint the whole painting, so a man in a blue coat had a blue face. Now only the cloth takes the dye: faces, hair, hands and the jar the townswoman carries keep the painting's own colours, and kerchiefs and caps are dyed with the rest. The Hollows, who are faded all over, are left exactly as they were. Options: "Recoloured people keep their skin" (off in the Original preset). The same survey found that Pennick, the Kestrel's engineer, has had no figure at all since he was added; he has one now, with his goggles pushed up on his cap.

![Phase 124b: eight recoloured people before and after, the packman and Oona Salt in the game, and a Hollow left as made](screenshots/p124-skin.jpg)

**Roofs for the later places (Phase 116).** Three places built after the older towns had walls and no roofs in the 3D view. Each now has its own, and its houses are raised as the older towns' were. **Sun-Peak Vigil:** pale stone slates, snow lying on the west pitches and bare wet slate on the lee side, a covered walk on the white pillars, a stone cap over the bell, and one thin smoke. **Null-Watch:** low roofs of dull grey lead with rolled seams and edges, black with the wall by night; nothing on the wall, its towers, batteries, cart gate or yard. **Cross Pool:** mossed slate standing out of the water, sagging ridges and slipped courses, and the weavers' long windows under the eaves. It follows the existing Options switch "Roofs, windows and eaves" (off in the Original preset).

![Phase 116: before and after at Sun-Peak Vigil, Null-Watch by day and night, and Cross Pool](screenshots/p116-roofs.jpg)

**The mooring mast, where the book has it (Phase 123).** Book One: "above the roofs to the north, where the Consortium's mooring mast stood over the quarry like a gallows, a skyship was riding at anchor." The mast has left the east side of Oakhaven's square and stands on the open ground over the quarry, beside the headframe, outside the North Gate: a hundred and twenty feet of riveted iron on four legs, with the mast-ladder up its face. From the square it shows over the roofs to the north with the *Drift-Kestrel* at its head, by day and by night. Everything that happened at the old mast happens at the new one (the ladder to the hold, cargo night, "Forty-eight."), and after the Greening the young oak stands up through its legs. The east side of the square is a carters' standing. The ship is repainted to the book as well: "a patched grey envelope", brass ribs, oak planks, "four lift-tanks slung beneath her keel glowing the faint cobalt of drift-glass". An old save made at the foot of the old mast loads at the foot of the new one.

![Phase 123: the mast from the square by day and night, from the North Gate, at its foot, the east side of the square, and after the Greening](screenshots/p123-mast.jpg)

**The sculpted hands, finished and the default (Phase 122).** In the 3D view your hands are now the sculpted ones unless you choose otherwise (Options: "Hands: In pixels / Sculpted"; the Original and Low presets keep the pixel hands). The bare fist was the weak picture and has been reworked: the nails are soft ovals, and the skin is the colour of the face you chose at the start. The sleeve no longer swells when you climb. The glass arm is as it was.

![Phase 122: the bare fists for three faces, the sleeve in a climb before and after, and the glass arm](screenshots/p122-hands.jpg)

**The text matched to the books (Phase 121).** The audit's first item. No "Thursday" is left (the Hollow's bread is for Hearthday; the Wick boys sing on Memoryday). Fourteen old contradictions are settled in the book's favour: Harrow has kept *a* gate eleven years and this one since the Hedge; Vane carried crates "twelve to a run"; nobody came to Kaelen's hut in seven years; the seventy-four thousand forgot themselves over a few days, not one night; Lyra still has a little of her voice at the end of Book One; the coin is the sovereign; "traveller" is spelt one way. Four names changed by the owner's order: the Library's old scribe is Smalt, the hush-gift child is Pipit, the tanner is Jabez Barker (his twins Ned and Wyn Barker), and the choir under the Mausoleum is the Unended Office. 126 recorded lines were made again in the same voices. Record: `story/Game Layer/Phase 121 - The text matched to the books.md`.

**The sculpted hands, lit by the world (Phase 112).** A second way to draw your own hands, in Options: "Hands: In pixels / Sculpted". The pixel hands stay the default. The sculpted hands are jointed and take the world's light each frame: the sun or the moon, the sky and the ground, a lamp near you, a Song's own colour between the open hands. They hold every weapon kind where the pixel hands hold it; the wrist cocks and snaps through a swing; the fingers open as a Song gathers; the arm behind a shield and the fists of a climb are sculpted too. They work in the 3D view; the classic view keeps the pixel hands.

![Phase 112: the option chosen, the pixel hands, and the sculpted hands by day, by night and by a street lamp](screenshots/p112-hands.jpg)

![Phase 112: every weapon kind, mail, swings, a lamp at night, behind a shield, a climb](screenshots/p112-kinds.jpg)

![Phase 112: a slash, a thrust and a Song](screenshots/p112-swing.gif)

**The pixel hands, touched up (Phase 111).** The arm behind a shield is pixel art now: the forearm comes up behind the shield and the fingers hook over its rim. Through a swing the arm runs out of the view (it used to end in the air at the edge of its picture). In the 3D view the hands keep their painted colours by day, so the glass arm is its approved deep azure and the gloves are leather brown; by night they darken, and warm by a lamp. A Song lights the hands in its own colour on the sides that face it. The bare palm has its pads and creases, the leather glove is no longer blotched, and a cloth sleeve's folds are drawn as creases.

![Phase 111: the approved sheet, the game before, and now by day and by night](screenshots/p111-hands.jpg)

![Phase 111: every weapon kind, the arm behind a shield, the climb, mid-swing, and night](screenshots/p111-kinds.jpg)

**The pixel-art hands, in the game (Phase 110).** The owner chose the pixel art: every weapon in the hand is now pixel art with a pixel hand on its grip, and so are the fists (each glove in its own colours), the glass arm, the Song's open hands and the climb (Options: "Pixel hands"). Record: [`story/Game Layer/Phase 110 - The pixel-art hands in the game.md`](story/Game%20Layer/Phase%20110%20-%20The%20pixel-art%20hands%20in%20the%20game.md).

![Phase 110: the pixel-art hands in the game](screenshots/p110-hands.jpg)

**Ground cover (Phase 105).** Grass tufts, clover, pebbles and fallen leaves near your feet outdoors in the 3D renderer, the same in the same place every visit (Options, "Ground cover"). Record: [`story/Game Layer/Phase 105 - Ground cover.md`](story/Game%20Layer/Phase%20105%20-%20Ground%20cover.md).

| Oakhaven's green (top off, bottom on) | The Deep Woods (top off, bottom on) |
| --- | --- |
| ![Phase 105, Oakhaven](screenshots/p105-oakhaven.jpg) | ![Phase 105, the Deep Woods](screenshots/p105-deepwoods.jpg) |

**Every character's own voice (Phase 104).** The shared answers are now said by each person in their own casting, the same voice, pitch and treatment as their own lines: 7,940 recordings for 160 people. The offline download is 453 MB. Record: [`story/Game Layer/Phase 104 - Every character's own voice for the shared answers.md`](story/Game%20Layer/Phase%20104%20-%20Every%20character%27s%20own%20voice%20for%20the%20shared%20answers.md).

**The answers anyone can give (Phase 103).** Ask anyone about Oakhaven, the Hedge or the Rite and their answer is spoken too, as are the gossips' rumours, a blunt tone's refusals and a polite answer's blessing. Each person answers in their own Kokoro voice (a group per voice, so the same answer is recorded once for everyone who shares that voice); children, the Hollows, Kaelen, the Aegis and Quist have voices of their own for it. French stays unvoiced. Record: [`story/Game Layer/Phase 103 - The answers anyone can give, voiced.md`](story/Game%20Layer/Phase%20103%20-%20The%20answers%20anyone%20can%20give%2C%20voiced.md).

**Every person speaks (Phase 102).** All 170 people's greetings and topic answers are spoken, 1,138 lines in voices of their own: Kokoro, rendered ahead of time, so nothing runs in your browser and it plays the same on a phone. Stage directions are not read, the silent stay silent, and General Ward's iron-cant is said aloud by Ninety-Four. Options > Graphics & access > Voices turns it off or down to grunts. Record: [`story/Game Layer/Phase 102 - Every person's dialogue, voiced (for review).md`](story/Game%20Layer/Phase%20102%20-%20Every%20person%27s%20dialogue%2C%20voiced%20(for%20review).md).

**Mutton on the newer menus (Phase 101).** Phase 22 put sheep in Wethercombe and mutton six ways on every inn's and food-seller's list there was in October. The places built since now carry it too, where the seller's own trade takes it: salt mutton from the smuggler on Stillwater's quay, whose barrels go down to Fortis; salt mutton and broth at Sol-Luminary's Keel Docks, out of what the Free Captains leave, and dear, because the Heights grow nothing; and the same at Null-Watch's issue-hatch, from the sutler. Oakhaven still sells only dear salt mutton (its flocks were eaten in the shut years), and no new flock was added: the books keep the Reach's hills empty but for Tamar's, and put the next flocks in the Iron Peaks, the Rust Coast and Fortis.

| | |
|---|---|
| ![Salt mutton and broth at the Keel Docks, Sol-Luminary](screenshots/p101/p101-keel-docks.jpg) | ![What the sutler left: Null-Watch's issue-hatch](screenshots/p101/p101-issue-hatch.jpg) |

**The Continental Rift, part one: Null-Watch (Phase 100).** The Kestrel flies two days east to the wall at the edge of the land: obsidian, lead and cable, a brass battery on every tower, and everybody on it talking, because on this wall the ones who go quiet are the ones who go. You are given a subject at the talk-roster and keep it up with the Murmur (N); stop for eight seconds and you walk for the edge, unless a manned battery rings its bell for you. In Magazine Four a Legionnaire has been saying three lines of a cradle-song for nine days, and cannot be put down by blows: find the fourth line and say it. Three talking-posts (the Souls rules), the battery rail as the shortcut, and the Watch's Issue, the nineteenth set. Record: [`story/Game Layer/Phase 100 - The Continental Rift, part one (text for review).md`](story/Game%20Layer/Phase%20100%20-%20The%20Continental%20Rift%2C%20part%20one%20(text%20for%20review).md).

| | |
|---|---|
| ![The mooring-yard under the wall](screenshots/p100/p100-mooring-yard.jpg) | ![The wall-walk and a battery tower](screenshots/p100/p100-wall-walk.jpg) |
| ![Over the coping: the rock, and then the land stops](screenshots/p100/p100-the-lip.jpg) | ![The Stray in Magazine Four](screenshots/p100/p100-magazine-four.jpg) |
| ![Tower Nine's foot](screenshots/p100/p100-tower-nine-foot.jpg) | ![The Talking Halls](screenshots/p100/p100-talking-halls.jpg) |

**The five old failing checks (Phase 99).** Five test suites had been failing since before Phase 96; four of the five were faults in the game. Joining a friend's game, a guest builds the host's whole world first and is silent while it does: the host took that for a lost connection, dropped the newcomer and took them back a few seconds later at its heels. A newcomer now has 15 seconds, and a guest whose connection really drops comes back where they stood. The guest sees one moored Kestrel, not two; being a guest writes nothing in your own save. A save is the same with "small life" on or off again (the docked ships were only in the world when its pictures were loaded). The picture sheets are packed tighter, and the logbook's sketch check reads every journal entry again. Running every suite afterwards found three more: the save-file loader's limit (512 KB) was under the size of the game's own uncompressed save and is now 2 MB; a place reached by the travel chart is marked without a word; and the map screen's list of places no longer pushes "Clear marks" out of view. Nothing was added to the world. Record: [`story/Game Layer/Phase 99 - The five old failing checks (for review).md`](story/Game%20Layer/Phase%2099%20-%20The%20five%20old%20failing%20checks%20(for%20review).md).

| |
|---|
| ![The map screen: the list of places takes the room left](screenshots/p99/p99-map-panel.jpg) |
| ![The Ridge-Flint](screenshots/p98/p98-ridge.jpg) | ![The Beam-Key](screenshots/p98/p98-beamkey.jpg) |

**The Dawning Heights, part two: the Anchorage (Phase 94).** A low iron door by the goods-cage's top leads into the inside of Sol-Luminary's frame, where the nine chains that hold the city come down through it "like the bones they are" (Book Two). Winchmaster Bardo (World Bible Vol II) keeps his winch there, with the tally of his nineteen lost men cut in the housing. You walk down the seventh chain itself, link by link, over its well. The nine chains toll one after another in a bell-ringers' change, and a card shows the row: when the seventh speaks, a link under you throws you and a pin holds you. Below are the tolling gallery, seven Glass-Grown who are never fought, the keel-weights of white stone, and the Winch-Deep, where the Nineteen still haul at the old capstan and make you weigh four times what you weigh. Three lamps, a shortcut cage, and a sixteenth gear set, the Chain-Yards (`js/anchorage94.js`, `test/anchorage94.test.js`). The book changed this place's plan: it had been drawn as shafts in the mountain, and Book Two has no rock under the city.

<table>
<tr>
<td width="50%"><img src="screenshots/p94/p94-bone.jpg" alt="The seventh chain going down into the dark as a walkway of links and pins, tallow lamps on the pins, a swarm ahead, and the change's card at the top of the screen"></td>
<td width="50%"><img src="screenshots/p94/p94-gallery.jpg" alt="The tolling gallery: great pillars of chain link coming down through the roof and the floor, one tallow lamp beyond them"></td>
</tr>
<tr>
<td>Down the seventh bone. The card shows the change.</td>
<td>The tolling gallery: all nine bones through one floor.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p94/p94-winch.jpg" alt="Winchmaster Bardo, grey-bearded in a black coat and harness, beside an iron winch drum with a brake-wheel and a long lever, nineteen tally strokes cut on its housing"></td>
<td width="50%"><img src="screenshots/p94/p94-nineteen.jpg" alt="Figures of blue-white voltage leaning together on one bar in a dark round chamber"></td>
</tr>
<tr>
<td>Winchmaster Bardo and the tally of nineteen.</td>
<td>The Nineteen, at the old capstan.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p94/p94-glassgrown.jpg" alt="Pale amber figures of glass standing in a dark iron room, faces turned up, a winchman's cap on the floor before them"></td>
<td width="50%"><img src="screenshots/p94/p94-weights.jpg" alt="Blocks of pale dressed stone as big as buildings, banded with iron, hanging close together in the dark"></td>
</tr>
<tr>
<td>The Glass-Grown, facing up toward the Spire.</td>
<td>The keel-weights.</td>
</tr>
</table>

**Flying and fighting in the air (Phase 93).** A long flight on the Kestrel's map table can be met in the air. It is chance, as in the books, and a switch in Options turns it off. An Office courier-cutter, the lead-grey forty-footer from Book One ch. 21, hunts her by its listening-horn. On the way to the Heights a Church packet may cross her course instead and carry word of her ahead, or a squall line may throw her about. The Kestrel stays unarmed, as the book leaves her. You work her stations in first person: you ask Vane for a height at the wheel, lash the hold so nothing knocks, help Pennick patch a weeping tank, hood the lamps, and throw weight over the side. The flight card shows height, lift, noise and the horn's four states. If the horn turns and the cutter comes down your line of sound, the grapnels come over the rail and four proctors with them. Cut the chains (three blows each) or fight. She is never lost: the worst is a forced landing and a repair. The way south to the Heights crosses the Valley of Velocity, where a weeping tank's jet pushes her round. The horn's states come from the owner's Forge engine (`js/air93.js`, `test/air93.test.js`).

<table>
<tr>
<td width="50%"><img src="screenshots/p93/p93-closing.gif" alt="From the Kestrel's deck: the flight card at the left while the lead-grey cutter with its brass horn comes out of the mist and alongside on its grapnels"></td>
<td width="50%"><img src="screenshots/p93/p93-hooked.jpg" alt="The cutter alongside, grapnel chains taut from the rail, grey proctors on the Kestrel's deck"></td>
</tr>
<tr>
<td>The horn turns; the cutter comes down the line of the sound.</td>
<td>Grapnels at the rail, and four proctors down the line.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p93/p93-packet.jpg" alt="A Church packet with a white sun-disc on its envelope crossing the Kestrel's course in grey air, the flight card showing the packet's lookout with a glass on you"></td>
<td width="50%"><img src="screenshots/p93/p93-squall.jpg" alt="Rain slanting across the Kestrel's deck in a squall, the flight card saying a gust throws her down"></td>
</tr>
<tr>
<td>A Church packet: its lookout has a glass on you.</td>
<td>The squall line.</td>
</tr>
</table>

**The Dawning Heights, part one: the Umbral Tiers (Phase 92).** The Kestrel's table now flies south to Sol-Luminary, the city that hangs from Mount Lumina on nine chains. Her ladder lands you on the Keel Docks, and the Umbral Tiers climb from there up the mountain's face to the Basilica's black wall, where the light stops. The ground plan is cut straight from the Cymatic City Engine's 528 Hz city: its streets are the walkways, its bold nodal lines the chain-walks, its buildings the hanging houses, and everything else is two thousand feet of dark air. Walk in the shade: patches of the Bleach eat at you, the chain-walks jerk on the chains' beat (stand still and you hold on), and the gulf is a long way down. Three shade-lamps to rest at; the Lamplighter of the Seventh Chain holds the hanging square with glass-fire; the seventh chain's goods-cage, knocked loose from the top, is the shortcut back to the docks. The Umbral folk speak in the Narrow and sell boots, a shade-cloak, a scavenger's cloth-pole and the only mirror in the Tiers, under a cloth.

<table>
<tr>
<td width="50%"><img src="screenshots/p92/p92-docks.jpg" alt="The Drift-Kestrel moored broadside at the edge of the Keel Docks, her ladder down to the dark planks"></td>
<td width="50%"><img src="screenshots/p92/p92-keeper.jpg" alt="The Lamplighter of the Seventh Chain on the hanging square with his lantern, two of its four chains rising, white light spilling over the black wall behind"></td>
</tr>
<tr>
<td>The Kestrel at the Keel Docks.</td>
<td>The Lamplighter on the hanging square; the Bleach over the line.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/p92/p92-lamp.jpg" alt="A lit shade-lamp on an iron post on the fourth tier, black-windowed hanging houses with small scratched signs, a sun and a bird"></td>
<td width="50%"><img src="screenshots/p92/p92-plan.jpg" alt="The Umbral Tiers' ground plan from the 528 Hz figure: tan walkways, orange chain-walks, dark houses over a navy gulf"></td>
</tr>
<tr>
<td>A shade-lamp at the cobbler's, fourth tier.</td>
<td>The plan, cut from the 528 Hz city.</td>
</tr>
</table>

**What comes next: the world plan.** The Greenroot road is the first of seven. The plan for the rest, for the owner to rule on, is [`story/Game Layer/Phase 81 - The World Plan.md`](story/Game%20Layer/Phase%2081%20-%20The%20World%20Plan.md): three countries with the *Drift-Kestrel* between them, six more roads, and four big places off them (a dungeon, a mine, a drowned old town and a wood where the path is never the same way twice). Each road is drawn from a real country with one wonder added. Nothing on this chart in ochre or red is built yet.

<p align="center"><img src="screenshots/world81/world-plan.jpg" alt="The world plan: the Reach, the Woods and the Coast, with the built Greenroot road in green and the proposed roads and big places in ochre and red" width="92%"></p>

More pictures of this build: [`screenshots/eaves78/`](screenshots/eaves78) and [`screenshots/eaves82/`](screenshots/eaves82) (every region's buildings), [`screenshots/paintfolk76/`](screenshots/paintfolk76), [`screenshots/walls77/`](screenshots/walls77), [`screenshots/road79/`](screenshots/road79), [`screenshots/world81/`](screenshots/world81).

## The world

<table>
<tr>
<td width="50%"><img src="screenshots/readme/spire.jpg" alt="The Sunken Court fountain under the Dawning Spire"></td>
<td width="50%"><img src="screenshots/readme/oakhaven-dusk.jpg" alt="A townswoman in Oakhaven's square at dusk"></td>
</tr>
<tr>
<td>Whisper-Grove, the drowned capital, in the afternoon light.</td>
<td>Oakhaven at the Listening Hour.</td>
</tr>
<tr>
<td><img src="screenshots/readme/harbour.jpg" alt="Port Cantabile's harbour, its lamps and moored barges"></td>
<td><img src="screenshots/readme/ring.jpg" alt="Lyra singing past the last lamp in the Deep Woods while the Wearer comes in behind her"></td>
</tr>
<tr>
<td>Port Cantabile, beyond Book One.</td>
<td>The ring of lamps in the Deep Woods: Lyra sings, and it comes in on the harmony.</td>
</tr>
</table>

<p align="center"><img src="screenshots/readme/area-cards.jpg" alt="Painted cards for Outside the Hedge, Whisper-Grove, Stillwater Landing and Greenroot" width="880"></p>
<p align="center"><i>A painted card for each area as you arrive.</i></p>

## Maps

<table>
<tr>
<td width="50%"><img src="screenshots/readme/automap.jpg" alt="The automap of Oakhaven, drawn where you have walked, with stamps for doors, quest givers, shops and danger"></td>
<td width="50%"><img src="screenshots/readme/worldmap.jpg" alt="The Resonant Reach travel map with gold marks for every known place"></td>
</tr>
<tr>
<td>The automap (M) draws what you have walked and stamps doors, quest givers, shops, danger, bosses and traps.</td>
<td>The world map (T): click a gold mark to travel. Journeys take time, and the road can be dangerous at night.</td>
</tr>
</table>

<p align="center"><img src="screenshots/readme/continent.jpg" alt="The Long Octave, the continent map of eight realms, with the Resonant Reach and the Spectral Woods marked" width="640"></p>
<p align="center"><i>The Long Octave: the eight realms around the Organum. Book One is the Reach and the Spectral Woods.</i></p>

## Mechanics

<table>
<tr>
<td width="50%"><img src="screenshots/readme/character.jpg" alt="The character sheet: attributes, vitals, the glassing gauge and the traveller's record"></td>
<td width="50%"><img src="screenshots/readme/songbook.jpg" alt="The song-book: Murmur, Tending Note, Falling Fifth and Root Note, with their voice costs"></td>
</tr>
<tr>
<td>Eight attributes, skills and level-ups. Your glass arm creeps as you use it.</td>
<td>Songs cost voice, and every one makes noise. F1 to F4 cast them.</td>
</tr>
<tr>
<td><img src="screenshots/readme/pickpocket.jpg" alt="A hand near the purse: the odds of lifting Bettany's purse unseen from behind"></td>
<td><img src="screenshots/readme/disguise.jpg" alt="The borrowed registry: Synod Clerk Robes cover you from distant patrols"></td>
</tr>
<tr>
<td>Pick pockets from behind, with the odds shown before you try.</td>
<td>Synod Clerk Robes fool distant patrols. Up close they look harder.</td>
</tr>
<tr>
<td><img src="screenshots/readme/watch.jpg" alt="The Oakhaven watch: pay the fine, go to the watch-house, bribe the constable or lean on him"></td>
<td><img src="screenshots/readme/storm.gif" alt="A storm over Oakhaven: driving rain and a gale"></td>
</tr>
<tr>
<td>Break the law and the watch comes: pay, serve the sentence, bribe, threaten or run.</td>
<td>Weather walks the world clock. A storm hides you from sight and makes the road slow and loud.</td>
</tr>
</table>

## The story and the interface

<table>
<tr>
<td width="50%"><img src="screenshots/readme/porch.jpg" alt="A card titled Lark: at the Cloister porch the fog speaks in Tobin's voice"></td>
<td width="50%"><img src="screenshots/readme/dialogue.jpg" alt="Talking with Hetty Bram of the Boar &amp; Dulcimer, with tone and topic choices"></td>
</tr>
<tr>
<td>The story follows the book. At the Cloister porch the fog speaks in voices you know.</td>
<td>Conversations in the Daggerfall manner: tone, topics, rumours and directions.</td>
</tr>
<tr>
<td><img src="screenshots/readme/logbook.jpg" alt="The logbook with a sketch beside each storyline"></td>
<td><img src="screenshots/readme/inventory.jpg" alt="The inventory with the painted paper doll"></td>
</tr>
<tr>
<td>The logbook keeps every thread, each with an ink sketch.</td>
<td>Five armour slots on a paper doll you can turn.</td>
</tr>
</table>

## What's in Book One

- **Four parts of the book.** Oakhaven inside the Hedge, the Greening and the escape on the Drift-Kestrel, Whisper-Grove and its catacombs, and the coda in the Deep Woods and the Mausoleum of Chords. The main story, "The Rite", runs alongside side quests.
- **The Rite, played** (Book One ch. 9–10). Walk with the column under the Pure Note while the town hums the Root note; stand in the Inquisitor's eyeline at the needle; keep the Factor's lenses on you while Kaelen undoes eight bolts; sing the falling fifth with Lyra; and spend Aldric's sixty seconds on the names of the men at the pumps.
- **The Greening, walked** (Book One ch. 11). Follow Lyra down into the drowning town; walk the line behind her circle of stillness from the well-head to the square, pulling people out of doorways and keeping the hounds off its tail; sing Orla down in her tree, or hold the square with Rooke; and stand at the North Gate while the Hedge calls the town by its dead and Ada Pellow answers.
- **Ash in the Hold, played** (Book One ch. 13). One night aboard the Kestrel between Parts Two and Three: the field hospital, the slate, Hob at the fourth hour, the seams before dawn, Tobiah at first light, the calling-song, and the names on the beam.
- **The forty-one nights** (Book One ch. 1 and 3). Find Lyra on the stone behind the cooperage at the dead hour, talking to the Hedge in her father's voice, and decide what to do about it.
- **The Church comes up the road, played** (Book One ch. 7). At sunrise on Dawnday, stand in the North Gate's gatehouse with Old Harrow while the Inquisitor, the choir and the Flambeaux come in singing; hear the herald read the warrant in the square, watch two Legionnaires take their places beside Lyra, and overhear Kaelen tell Ignatius Crane that it let go because they held. From then on the Pure Note hums over the town until the Rite.
- **Tamsin Reed and "Tell Mam"** (Book One ch. 5 and 7). The Legionnaire at Depot Three: fight it, take it by the bell (glassed), or read it its name (archivist); send her over the slag-slope or leave her for the Factor to find. At dawn the clearing says her name back. In Part Three, Sable reads her entry, and her mother is the woman with the jugs on the Bell Yard.
- **The slate and the bells** (Book One ch. 5 and 7). Talk where a Legionnaire can hear and you choose to say it aloud or write it on the slate. Factor Vosk walks her line every morning and hears back what the bells heard: her prices rise, Depot Three gets a second guard, and at the Rite her eye is already on you.
- **Manifest** (Book One ch. 16). In the Kestrel's hold Sable reads Vane three of the one thousand three hundred and forty-two: Corwin Aye, Mirren Salk, Annet Sowerby. "You are not lost. You are filed."
- **Cargo night** (Book One ch. 8). On Driftday night, keep the paymaster's clerk talking while Mags hides the Carders, and put your boot over a child's; at the dead hour Vane opens the third crate (WG-41,004), the engineer's slate says eighteen with the long gun over the side, and somebody tells Annet she is going home.
- **Tobiah's book and the Stage Nine kit** (Book One ch. 5). Tobiah carries K. Vance's book and asks according to your calling; after the Church comes he shows you the collar, the wire and the needle curved like a new moon.
- **The eight men at the pumps** (Book One ch. 19). In the Malting's archive the Arbiter tells you where they are: third shelf, grey spine. Tear the page out, and they go into your ledger.
- **The queue at the Malting** (Book One ch. 18). Reach people four days out of the Greening, sitting on the benches Sable designed under a board that says RELIEF STATION. Walk in the front with her and watch a pressing, go round to the kiln end, or walk the line telling people what is in the first room before the clerk notices.
- **A town that lives its day.** Oakhaven's people keep the hours: loaves sold in the square, washing hung, apples picked and pressed, shutters mended, garlands hung for the harvest, children playing Hush. They whisper as you pass, answer when you speak to them, go indoors at dusk, and leave the night to the watch.
- **The small places keep the hours too.** Wharf hands, an eel-catcher and Tobit Dree's buyers of news at Stillwater Landing; a salvager in the Low Rings; the Bell Yard's Hollows on their loops until they drift into the Sunken Court at dusk; the Hollow carrying water and airing blankets, and going indoors when the Grafters' wagon comes; and the quarry shifts crossing on the track outside the Hedge at six.
- **The Reedside Conservatory** (R5). Through the back of Ilse Brennan's Reading Room: the reed-hall where Lyra learned the tending note at eight, Ilse's line on the slate board, the reed-rack of four hundred pegs and forty reeds, and the reed orchard against the Hedge, where Cantors hum into the oldest tree on the Longest Night.
- **Hearthday at the Boar, played** (Book One ch. 4). Davin Hale stands up and sings; get the children behind the bar while Vane counts to ten, and when the hounds turn toward a child, decide who will be the loudest thing in the room.
- **The water-meadow, played** (Book One ch. 6). Crawl through the culvert after Lyra at the Listening Hour, whistle the falling fifth at the shape in her father's stoop until it learns it, and watch Old Tam walk out singing.
- **The Grafters' Rootday round, played** (Book One ch. 3). On Rootday morning walk the Hollow door to door with Surgeon-Grafter Rooke and a voiceless Lyra: Hob Wendle's toes under the hush-saw, Pim's hands under the lens, Orla Hale in her rooted chair, the green mark on her door, and Lissa Merrow on her step with her tin cup.
- **Grab the Line, played** (Book One ch. 12). Haul the Kestrel's winch drum with Mags while Vane counts the town onto the deck, or load the line with the Governor in the mud; meet the jitter at the rail; and stand through the count to ten while the line snags in a crown.
- **Still more small canon touches** (Book One). Walk Kaelen's charcoal clamps for coin and listen for the one that goes quiet; whistle the falling fifth in fog to find your companion (and hear what else has learned it); a sermon that comes round to the Consecrated; and a margin in your Ledger, where Sable will not let you comfort yourself.
- **More small canon touches** (Book One). The Hedge humming "Apples in the Rain", off-key on the fourth bar; a pebble that makes no sound at all in a hound's bed; Legionnaires at the greened quarry's gate with grass through their pewter feet; the reds that were redder once; and Hetty Bram's eyebrows: a drink at the Boar is a silent nod, and no toasts.
- **The town under the Pure Note, and a Cantor's costs** (Book One). Once the Church has come, wet cloth on the windows, wool in ears, children crying in the lanes, and short nights in Oakhaven under the note; a flat palm lifted at you when you are getting loud; a Cantor's clay jar for humming the tending note into the body; and the root-hair in the palm after a large mending, the blood slightly green.
- **The herald and the temptation, played** (Book One ch. 24). On Part Four's last morning, measure the tideline with Kaelen on the keel-block, stand in the ring while a herald reads the writ of grace, follow Kaelen and Lyra into the trees for "I'm taking it" (and see, grey, the thread where he does), and stand at Lyra's shoulder while she answers.
- **Ten Heartbeats, played** (Book One ch. 21). Out of Whisper-Grove eleven hundred pounds over: heave the water over the side, pack the crates in the hold like glass while the Office cutter's listening-horn hunts the murmur, and keep still for ten heartbeats while it goes over at three hundred feet. Then the grapnel, the proctors, "Don't cut it!", the willow-crown, and the courier made of light.
- **The Prologue, "The Cracked Bell", as an extra** (Book One, Prologue). From the title screen's Extras: be Solenne Aubade on the risers of the Siphon Foundry on the three hundredth sunrise of the Rite, with the wire in your throat, word for word from the book, until the Spire lets go.
- **Echo I, "The Thread Where She Answered", as an extra** (Book One, Echo I). From the title screen's Extras, in grey: the Tide-Weaver shows you the thread where Lyra went out on the forty-second night. Sit on the stone behind the cooperage and say no eleven times, word for word from the book, and then walk what comes back home in her boots.
- **Small canon touches** (Book One). The words of Hymn 9 when the Aegis is sung down; the Synod clerk's "Dissonant: self-inflicted. No further action." in the Gazette; the dead Queen's decree on the well-house, the paste still wet; Vane's "Forty-eight." to the hold at night; and OK-114, twice painted over, on the Kestrel's bow.
- **The epigraphs, as documents** (Book One). Nineteen of the chapter epigraphs lie where the book says they come from, to pick up and read word for word: Tobiah's battered K. Vance at the quarry, Catalogue Circular 12, Tobin's notebooks on Lyra's shelf, the Rubric in the chapel once the Church has come, the bill of lading in the Kestrel's hold, Form 9 and the archive's carriage notes and requisitions at the Malting, the Arbiterium's cover-sheet, the Free Captains' handbill, and the herald's writ. None appears before its chapter.
- **The Narrow.** Noise brings the hounds and silence brings the Hush. Sneak, wear a Synod disguise, pick pockets, hide bodies and throw distractions, under Oakhaven's law and its watch-house gaol.
- **Combat** with parries and blocks; the weapon goes the way you drag the mouse. Swords, axes, maces, spears, a steam-maul, a glass-shot pistol and a crossbow; armour across five slots.
- **Songs,** a magic system built on the Octave, cast with both hands raised.
- **Kaelen and Lyra,** who travel with you, talk on the road, flinch, limp and sing.
- **A world that moves:** weather and a sky on the world clock, smoking chimneys, crows, swinging bells, rising portcullises and water that reflects.
- **The Library of the Reach:** 65 books from inside the world, in four libraries.
- Loot tables for enemies and 50 strongboxes hidden around the world.
- An original orchestral score and recorded voices, a French translation, accessibility options, photo mode, a speedrun timer and data-only mod dungeons.
- Save slots, save codes and save files; offline play once installed; two-player co-op; a desktop build.

The full list is in **[docs/features.md](docs/features.md)**. Every milestone, with the pictures that shipped with it, is in **[docs/gallery.md](docs/gallery.md)**.

## Play locally

The game is plain HTML, CSS and JavaScript, with no build step. Serve the folder with any static web server:

```bash
# from the repository root
python3 -m http.server 8000
# then open http://localhost:8000 (or http://localhost:8000/?touch=1 to try the touch controls)
```

Opening `index.html` straight from disk usually works too, but some browsers block audio or file loading on `file://`, so a local server is the safer choice.

### Refresh the README pictures

With a local server running, and Playwright's Chromium and `ffmpeg` installed:

```bash
PREVIEW_URL=http://127.0.0.1:8000 node tools/readme/capture.js            # everything
PREVIEW_URL=http://127.0.0.1:8000 node tools/readme/capture.js phone ring  # just these
python3 tools/readme/qr.py                                                 # the QR code (needs segno)
```

If Playwright is installed outside this repository, set `PLAYWRIGHT_MODULE` to its module path. The script stages each scene with the game's own functions on a fresh disposable game and steps the loops frame by frame, so they come out smooth on any machine. It writes to `screenshots/readme/` and saves nothing. Look at every picture after a run. The older feature captures in `docs/gallery.md` come from `node test/screenshots.js` and the per-phase tests.

The game's fonts are bundled in `fonts/`, so captures render in the intended typefaces without any system fonts or network access.

### Host it on GitHub Pages

Go to **Settings → Pages** and set **Source** to "GitHub Actions". The workflow in `.github/workflows/pages.yml` publishes the game on every push to `main` (it checks the offline file list first; after changing game files, run `node tools/pwa/precache.js`). This repository is published at [pisspotpatsy.github.io/echoes-of-the-shattered-octave](https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/).

## Controls

| Action | Input |
|---|---|
| Move | W A S D · Shift runs · Caps Lock toggles always-run |
| Look | Click the view to capture the mouse, then move it freely (Esc gives it back; Options → Controls → Capture mouse turns this off) · without capture, move over the view and rest at a side edge to keep turning · right-drag · Q and arrow keys · Z levels your gaze |
| Full screen | Alt+Enter, or Options → Controls → Full screen |
| Attack | Left-click to thrust · hold and move the mouse to slash or chop · wheel or 1–9 changes weapon · F raises your guard: a quick parry turns a blow aside, a held block halves it |
| Use / Talk | E or Space, or click a bright name under the crosshair (the crosshair is the centre of the view, so look up or down to aim at something above or below you) |
| Pickpocket | Face a nearby Oakhaven adult, P to inspect · touch Purse / controller Y · Enter/Space or A attempts, Escape or B leaves |
| Disguise | Wear Synod Clerk Robes in Inventory · Y / touch Cover / controller Back shows status · Enter/A wears or removes, Escape/B leaves |
| Stables | Face the stable sign by the North Gate · 1/A hire for a day · 2/X return her · Escape/B leave |
| Law & Arrest | 1/A pay fine · 2/X enter prison · 3/Y bribe (Personality) · 4/Back threaten (Strength) · 5/Escape/B refuse and flee with grace · Prison: 1/A serve remaining sentence, 2/X pay, Escape/B return to cell |
| Bodies | Face nearby remains, G / touch Body / controller left-stick click · Enter/A drag or drop, H/X conceal at a recess, Escape/B leave |
| Distractions | Aim, then O / touch Throw / controller right-stick click · 1/A stone, 2/X empty bottle, Escape/B cancel |
| Songs | Tab opens the song-book · F1–F5 cast · N murmurs |
| Panels | I inventory · C character · L logbook · M map · T world map and travel · R rest · K ledger · Esc options and save |
| Journey needs | Esc options → Journey needs toggles hunger and sleep; switching it on starts you fed and rested |
| Hardcore | Esc options → Hardcore run asks to confirm; one save for the run, and death ends it |
| Weather | No input: the sky changes with the world clock, and C names it, its strength and how long it has left |
| Lantern | U lights or puts out your lantern (it matters most indoors and at night). Hold U to set it down, E to take it up again. On a phone, the Lantern button under +, tapped or held |
| Graphics | Esc options → Graphics & access: Original / Low / Medium / High, resolution 1x/2x, view distance, particles, upscaling, CRT curvature |
| Camera feel | Esc options → Graphics & access: Head bob Off/Gentle, Reduce motion, No flashes |
| Reading | Books and notes open full screen · ← → or PgUp/PgDn turn pages · + and − change the text size · touch arrows / controller shoulders or d-pad · Escape/B closes |
| Sound | V sound on/off · B music on/off · Esc options → Graphics & access → Voices: Voiced (default), Voiced + read aloud, Grunts, Off |
| Score | Esc options → Graphics & access → Score: Original (the recorded soundtrack, default) or Extended (adds composed area, boss and story-theme recordings) |
| Accessibility | Esc options → Graphics & access: text size, reduce motion, no flashes, high contrast, sound captions, language |
| Photo mode | \\ (backslash) or Esc options → Graphics & access → Photo mode · drag/arrows look, Q/E tilt, W A S D or wheel move a few paces · Save picture exports a PNG · Escape leaves |
| Speedrun timer | Esc options → Graphics & access → Speedrun timer: real and game time, with splits at each story milestone |
| Statistics | Esc options → Graphics & access → Statistics |
| Dungeons under the cities | Esc options, or Extras on the title: our five dungeons (Add, then Enter), and under *Made by others* import, enable and play data-only mod dungeons, or build one in the dungeon editor (see docs/mods.md) |
| Touch | Left thumb stick moves, right thumb drags to look, tap to use or strike · Songs, Run, Throw, Use and Strike buttons on the right · a phone or tablet starts with these, and the `?touch=1` link starts them on any touchscreen |

## Project layout

docs/             features.md (everything in Book One), gallery.md (each milestone), desktop.md, mods.md
tools/readme/     capture.js renders this page's pictures and loops from the game; qr.py draws the phone QR code
```
index.html        entry point
css/style.css     Daggerfall-style interface
js/assets.js      embedded textures, sprites and weapon art
js/data.js        canon: classes, NPCs, quests, items, weapons, armour, merchants, loot
js/maps.js        districts, interiors and dungeons
js/engine.js      raycaster renderer (flat path, and the relief path with per-pixel depth)
js/audio.js       sound effects and music director
js/grove.js       Part Three: Whisper-Grove story logic
js/coda.js        Part Four: the Deep Woods and the Mausoleum of Chords
js/wilds.js       Part Four: the Quiet Faith and the Arbiter's search party
js/party.js       Companions (prototype): Kaelen and Lyra
js/anim.js        Procedural animation and weather particles
js/travel.js      World map and travel
js/gfx.js         shared graphics switches for the modules below
js/sky.js         night stars, painted panoramas, Kestrel flyovers
js/post.js        soft fog, area mist, bloom, colour grades (post-processing)
js/water.js       water reflections and ripples
js/decals.js      wall decals and close-range detail
js/ceilings.js    painted ceilings
js/scenery.js     route-safe props (barrels, carts, statues, graves, bones)
js/flora.js       swaying, player-reactive grass and reeds
js/directions.js  procedural side and back views for enemies
js/lighting.js    emissive glow, dark interiors and the lantern
js/pathing.js     enemies route around cliffs, crags and terraces
js/presets.js     Original/Low/Medium/High presets, Graphics options, CRT
js/creature-life.js  enemy idle fidgets, alert startles, run strides
js/enemy-fx.js    hit flinches, Requiem shatter, Brood-Mother shedding
js/telegraphs.js  casting tells and collision-safe spawn entrances
js/fp-hands.js    first-person draw/holster/switch, casting and climbing hands
js/fp-feel.js     head bob, landing dip, hit shake, deafness, the Hush
js/doors.js       swinging doors, chest lids, levers
js/reading.js     full-screen held books and notes
js/companions.js  Kaelen and Lyra: hit reactions, limp, Root-note hum and pose, song rings, camp loops
js/townsfolk.js   talking gestures, daily routines, work loops
js/smalllife.js   crows, rats and the cat; the moored Kestrel; glinting Light-glass
js/firesmoke.js   chimney, campfire and golem smoke; splashes; torches and braziers
js/windbells.js   wind on signs and banners, area leaves, swinging bells
js/gates.js       rising gates and portcullises, the quarry cave-in
js/frames.js      carved-wood frames, brass corners, blackletter headings, font credits
js/icons.js       item icons and the painted paper doll
js/portraits.js   mood portraits in conversation
js/logmap.js      logbook sketches and automap stamps
js/screens.js     area loading cards, death and ending illustrations
css/fonts.css     the bundled fonts (fonts/, SIL Open Font License)
js/rumours.js     tavern rumours and the Synod Gazette
js/couriers.js    letters from the people you helped
js/dreams.js      rest dreams and Light-glass memory echoes
js/tobin.js       Tobin's journal pages and the logbook tracker
js/epilogue.js    Kaelen and Lyra epilogues; Organum, Iron Peaks and Rift teasers
js/spatial-audio.js  positional sound with wall muffling; rain, willow wind, thunder
js/voices.js      procedural grunts, the Voices setting; the in-game credits
js/voice-acting.js  plays the recorded lines in voices/ (manifest js/voice-lines.js; built by tools/voices/)
js/score.js       Extended score: recorded area, boss and story pieces (music/extended/, made by tools/music/), procedural fallback
js/ripples.js     directional on-screen sound ripples
js/painted.js     paintings in img/painted/ (made by tools/art/) with the procedural pictures as fallback
js/playtools.js   photo mode, speedrun timer, statistics
js/access.js      Accessibility block and the translation catalog (locales/)
js/mods.js        data-only mod schemas (schemas/), validator, the dungeons under the cities, dungeon editor
js/air227.js      what is heard and felt below: voices, a knock, the sand's swells
js/props227a.js   what lies under Oakhaven, drawn (props227b.js: Cinderhold and the Bazaar)
js/touchlink36.js the phone link: ?touch=1 (or a phone) starts the touch controls; the "turn sideways" hint
desktop/          Electron desktop shell and packaging (docs/desktop.md)
js/game.js        game logic, UI, combat, dialogue, trade, saving
music/            soundtrack (MP3)
img/              portraits, title, map and ending art
screenshots/      pictures: readme/ for this page (tools/readme/), the rest for docs/gallery.md
```
