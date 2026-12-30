# Phase 228: new in-game text, for review

Everything a player can read that is new or changed, by who wrote it down. All of it is [PROPOSED] unless a book's line is named beside it in the record. None has French.

## The slag-ghast, and the Wall

Three of the six are women and all wear one face, so no line says he of a slag-ghast; Muty says why.

### The Wall (tools/cymatic/under/wall.mjs, pack under_cinderhold 2.1.0)

#### New
- An iron key as long as your forearm, square at the end. The grip is worn to one hand. It is held out to you.
- A hook with a flat tip, greasy with tallow, and a twist of rope still in it. It is held out to you.
- A brass rule no longer than a finger, with one notch filed near the top and painted red. It is held out to you.
- A can with a spout like a heron's neck. It is carried with the spout down, so that nobody should walk into it. It is held out to you.
- A tin dipper, its strap taken up to the last hole for somebody small. There is a mouthful left in it. It is held out to you.
- An iron hook on two links, too heavy to carry far. The links are still swinging. It is held out to you.
- You will see them. Black, and red in the cracks, and all with the one face, the way the slag took it. I know them by what they carry. One will hold a tool out to you. Take it. That is all they want. Do not stand in the road, and do not walk off and leave one holding it. You would not do it to a man.
- I heard that. That was one of mine. They only had it out to you. Never mind. You were not to know.
- The key goes up, and stays.

(The key has the shorter line when its bearer was killed. Muty: "One will hold a tool out to you", not "One of them": the line may be 300 letters, and is.)

#### Gone (they belong to GHASTS = false)
- A long square key
- An iron key as long as your forearm, square at the end, lying on the floor by itself. The grip is worn to one hand. It is warm.
- A flat-tipped hook
- A hook with a flat tip, greasy with tallow, and a twist of rope still in it. It is warm.
- A brass rule
- A brass rule no longer than a finger, with one notch filed near the top and painted red. It is on a ledge at the height of an eye. It is warm.
- A long-spouted can
- A can with a spout like a heron's neck, set down with the spout to the wall, so that nobody should trip. It is warm.
- A tin dipper on a strap
- A tin dipper, its strap taken up to the last hole for somebody small. It is warm. There is a mouthful left in it.
- A hook on two links
- An iron hook on two links, too heavy to carry far. It is warm, and the links are still swinging.
- Boots. On the four. They go out to where they worked, and they come back. There is never anybody. But follow a pair to the end, and there is a tool put down there, and it is warm.

### The fight (js/slag228.js, TX; none was in the game before this phase)
- prompt: E: take it
- again: The tool is held out to you.
- took: It looks at its empty hand, and goes back to work.
- over: The hammer comes down to its side, and it goes back to work.
- plain: You take it out of its hand.
- left: You walk off, and leave it holding the tool.
- road: You are standing in its road.
- noharm: That does it no harm. It goes on with its round.
- angry: It puts the hammer up, and begins to count.
- teach: On four the hammer comes down where you stood at three.
- hand: Its other hand is still held out to you.
- count: One. Two. Three.
- under: The hammer comes down on you.
- miss: The hammer comes down where you were.
- hot: It is red-hot. Your blow sinks in, and half is lost.
- dark: It has gone dark. All of that one counted.
- singe: The slag singes your hand.
- last: The red goes out of it, hands first. What is left is only slag.

### The def (js/data.js) and its remains (js/figs228.js)
- desc: A worker killed in a thermal inversion, and made again out of the slag as it cooled. It walks the shift it died on. Come near, and it will try to hand you a tool.
- What is left of it
- Nothing here that anybody would want taken.

A co-op guest who brings one down is no longer told "You destroy the slag-ghast." (js/partner19.js); the dying line reaches the guest instead.

## The slag-ghast in the Hunters' book

| Where | Old | New |
|---|---|---|
| js/data.js, ENEMIES.slagghast, name | - | A slag-ghast |
| js/data.js, ENEMIES.slagghast, desc (the Hunters' book) | - | A worker killed in a thermal inversion, and made again out of the slag as it cooled. He walks the shift he died on. Come near, and he will try to hand you a tool. |
| js/figs228.js, what is left of him: title | - | What is left of him |
| the same, lead | - | Slag, and a leather apron. It is still a little warm. |
| the same, empty | - | Nothing here that he would want taken. |
| the same, label | - | Cold slag (search) |
| mods/cymatic, the Wall's yard and the Warm Wall, the crate's name | A crate | Crates |

## The low door

| Where | New line |
|---|---|
| Within 3 cells of the door, once a game | Something under the turf is humming, low. You feel it in your boots before you hear it. |
| The name under the crosshair | A low door |
| Pressed, before Orrin is asked | A low door, iron on old oak. Somebody has pulled it to, and banked salt against it. It hums. |
| Orrin's subject, once it is found | The low door |
| His answer (graves, paths, chapel) | You felt it, then. In the boots first. The salt is mine, and I will see it moved. The door was never locked. Go down at any hour you like. I shall be at the foot of the stair, with a lamp. |
| Set before it, while he feigns sleep for the Gazette | He does not open his eyes. |
| Open, when the place takes longer than 0.7 s to come | It gives, slowly. |
| No network, never installed | It does not give. What is behind it has not reached this device yet. Try again when you are online. |
| No room (browser storage, or twelve packs) | It does not give. There is no room in this browser to keep what is behind it. Take something out of "Dungeons under the cities" first. |
| Coming up | You come up among the graves, and pull the door to behind you. |
| The guest presses it when open | Not without your companion. Where they go, you go. (the game's own line, js/sync19.js) |

Changed, How to play (js/data.js):
- old: DUNGEONS UNDER THE CITIES  five places to go down to, outside the story: Options (Esc), or Extras on the title
- new: DUNGEONS UNDER THE CITIES  five places to go down to, outside the story: Options (Esc), or Extras on the title. One of them also has a door in Oakhaven.

Said as before, not changed: "Not while the town is in danger.", "You cannot go anywhere while in custody.", "Your companion does not have this dungeon ...", "The dungeon you were in is not installed or has changed, so you wake at its entrance."

## The Unended Office

js/unended226.js, TX (old, then new; "none" is a new line)

1. old: The first part, for the one who is gone. It draws you in. Get a pillar between you.
   new: The first part, for the one who is gone. Wherever you have stood, the floor opens. Keep walking, and do not turn back.
2. old: The second part, for the one who is left. The bell turns from you to Lyra. Stand in its way.
   new: The second part, for the one who is left. It goes to Lyra's voice, the loudest in the room. Stand in its way.
3. old: The third part. The naming. One name, four times, and a stride at each. Give ground.
   new: The third part. The naming. One name, four times, once to each pillar. Keep out of its way, and stand where it has been.
4. old: The first part, over again. It draws you in.
   new: The first part, over again. Keep walking, and do not turn back.
5. old: The second part. The bell turns to Lyra, and its back to you.
   new: It leaves the second part out, and turns its back. Strike now.
6. old: The third part. One name, four times. Give ground.
   new: The third part. One name, four times. Stand where it has been.
7. old: It bends its bell to Lyra and sings her the second part. She does not answer it.
   new: (gone)
8. old: none
   new: Cold hands come up out of the floor and take you by the boots. Swing, and they let go.
9. old: none (the name of what hurts you: "A cold hand hits you for 3.")
   new: A cold hand
10. old: none
    new: You are in its road, and its hands trail after it.
11. old: It is singing in harmony with Lyra. Your blow goes through it like a hand through a voice. Keep it busy. (in js/coda.js; for the second part only. For the others see 14)
    new: It is listening to Lyra. Your blow goes through it like a hand through a voice.

js/coda.js, at thirty bars only (that is in the second part)

12. old: Lyra sings. 30 more bars. It is singing with her, a fifth below, in harmony, and nothing you do touches it. Keep it off her.
    new: Lyra sings. 30 more bars. It has stopped singing, to listen to her, and nothing you do touches it. Keep it off her.

js/coda.js, at forty, twenty and ten bars

13. old: Lyra sings. {0} more bars. It is singing with her, a fifth below, in harmony, and nothing you do touches it. Keep it off her.
    new: Lyra sings. {0} more bars. It is singing with her, a fifth below, in harmony, and nothing you do touches it.

js/coda.js, a blow at it while she sings (all parts but the second)

14. old: It is singing in harmony with Lyra. Your blow goes through it like a hand through a voice. Keep it busy.
    new: It is singing in harmony with Lyra. Your blow goes through it like a hand through a voice. Nothing counts until she sings the coda.

## The Stray, and a Wearer

### The Stray (js/stray226.js, TX)
| When | Old | New |
|---|---|---|
| line one, it sets off | The halberd goes back, a long way back. Step out of its reach. | It walks its beat, with the shaft level before it. It will not go round you. There is room at its left shoulder. |
| walked down | (none) | The shaft takes you in the chest and puts you back. |
| line two, before a turn | The halberd goes up over its head. Step aside. | The halberd goes down on its right shoulder and out behind it. It is going to turn about. |
| struck in the turn | The halberd comes round into you. / The halberd comes down on you, and stops a hand above the stone. | The halberd comes round from behind it and into you. |
| fallen in | (none) | It makes room for you on its left, and says nothing about it. |
| kegs close behind you | It looks past you at the kegs, and does not swing. | It looks past you at the kegs, and stops where it is. |
| too near the kegs | (none) | It is too near the kegs to turn. It marks time. |
| line three | The blow stops half-way, as if it had thought of something. | It stops with one foot in the air, as if it had thought of something. |
| gone | The blade stops a hand above the stone. / The halberd goes past in front of you. / Two paces of the old patrol, and it forgets. | (cut) |
| its entry (js/rift100.js, strayDesc) | A Carillon Legionnaire, left with the Watch to guard the powder. Nine days ago it stopped in the middle of its patrol. It lets nobody into the magazine, and it says a cradle-song, three lines of it, over and over. | A Carillon Legionnaire, left with the Watch to guard the powder. Nine days ago it stopped in the middle of its patrol. Now it walks it to three lines of a cradle-song, over and over, and stops at the same place. It lets nobody into the magazine. |

### A Wearer (js/wearer226.js, TX)
| When | Old | New |
|---|---|---|
| its entry | It has eaten somebody whole, and it has the voice still. It goes to a sound, and it never forgets one. | It has eaten somebody whole, and it has the voice still. The voice is never where it is, and it never forgets a sound. |
| it listens | It stops dead, and listens. It will go to where the sound was made, and not to you. | It stops dead, and turns its head to the sound, and listens. |
| it comes (once) | (none) | It is not where the voice is. It is on the other side of you, and coming. Step across, or turn and strike it. |
| it misses | It goes through the place where the sound was, and nobody is in it. | It goes by you, to where the voice was. |
| you meet it | (none) | You meet it, and it breaks off. |
| it knows that blow | (none) | It knows the sound of that, and comes on through it. |

"To your left, somebody says: ..." stands, but names the side of the voice, and no longer the side it is on.
No French for any of these.
