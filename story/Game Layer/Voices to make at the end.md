# Recordings to make again (Phase 229, 30 December 2026)

Fourteen lines. Thirteen are spoken by one person each; one (Whisper-Grove) is spoken by 150 people, so it is **163 recordings** in all. Nothing has been downloaded or rendered.

## What to ask the owner

The repo's voice tool is `tools/voices/build.py`. The voices are Kokoro-82M. It needs, and this machine does not have:

| What | Where from | Size | Licence |
|---|---|---|---|
| `kokoro-v1.0.int8.onnx` (the model) | https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 | 88 MB, as the release page says | Kokoro-82M: Apache-2.0 (as `build.py` says; the release page names none) |
| `voices-v1.0.bin` (the voices) | the same page | **not stated on the page, and not checked** | the same |
| `kokoro-onnx` 0.7.0 | PyPI | 0.03 MB, and what it asks for (its own dependencies were not looked up) | PyPI gives none; not checked |
| `soundfile` 0.14.0 | PyPI | 1.3 MB | BSD 3-Clause |
| `pedalboard` 0.9.26 (Spotify's effects) | PyPI | 4.8 MB | GPL v3: only used to make the MP3s, not put in the game |

Versions are PyPI's newest today; the tool names none. Already here: `numpy` 2.5.3, `onnxruntime` 1.29.0, `ffmpeg`.

Then: put the new words into `voices/script.json` (and, for Whisper-Grove, `tools/voices/shared.json`), and run
`python3 tools/voices/build.py --model DIR --only engineer,aldric_tube,vane,sable,lyra_ruined,tam,kaelen`, then a plain run. It makes again only what changed. (`tools/voices/extract.py` has no help: any run of it rewrites the script.)

## The thirteen single lines

"Silent" = the screen has the new words and the old clip is not played. "Still plays" = screen and voice both have the old words until this is made; the screen's words must then be changed with it.

| Id | Speaker (Kokoro voice, speed, pitch) | Now | New words |
|---|---|---|---|
| `engineer.rope.down` | Pennick (`am_michael`, 1.04, +1) | silent | Captain, we are at **eighteen** souls and the crates and we are going down. Not slow. Look at the trees. Look at the trees, Captain... |
| `aldric_tube.rite.iknow` | Aldric, by the tube (`bm_george`, 0.92, -2) | silent | I know what it will do. I've got **old Tam's grandson** on the day shift on the third terrace, and I have to choose between a hole and a town. Get to the cage, boy. I'm counting. |
| `vane.cutter.water` | Vane (`am_puck`, 1.0, -1) | still plays | Water over the side. All of it. And the tackle, **and anything else that isn't breathing.** |
| `sable.cutter.mausoleum` | Sable (`af_nicole`, 0.9, -1) | still plays | The Mausoleum of Chords. The old Veil-house. Eleven hundred years of records, **once**. |
| `lyra.h66.nineteen` | Lyra, voice ruined (`af_heart`, 0.82, -3) | silent | **Sixteen** days ago you were going to go down a shaft on your own and break a bore with your hands. Then you were going to sign a paper so the Hollow wouldn't burn. |
| `vane.h66.ninedays` | Vane | silent | I've been thinking about it since the herald started, which is longer than I usually think about anything. Nine days, he said. That's a column on the Tramway with a Justiciar at the head of it, and they'll be at this clearing **by Hearthday week**, and the Kestrel can't fly on three tanks. |
| `sable.h66.cure` | Sable | silent | He is a hundred and forty years old and **laced through with glass** and he will not last another twenty years, and he has just offered you a cure, a desk, and an education. |
| `lyra.h66.lastnight` | Lyra, voice ruined | silent | Last night I killed the last place my father's voice existed, and **yesterday morning** a thing in a fog told me what you did, kindly, and let me sit down, and both of those are in me now and they are not coming out. |
| `tam.t.d75c4b` | Old Tam (`bm_lewis`, 0.8, -4) | still plays | My Essa. Forty years dead, near enough; the pox took her the year the old king **of the Peaks** went into the glass. She used to call me Tammy. (the rest as it was) |
| `sable.t.881c81` | Sable | still plays | Two hundred and six Hollows in the Sunken Court. I read twenty names a night. Ten years and **a hundred and thirty-one** days to finish, and then you start again, because by then the first ones have stopped answering to them. |
| `sable.manifest.annet` | Sable | silent | Entry forty-one thousand and six. Annet Sowerby. Six years old. Daughter of **Lamorna** and Tam Sowerby of the Cloister road. |
| `sable.manifest.mirren3` | Sable | silent | She is in the stack behind you. **This consignment. The eleventh.** |
| `kaelen.companion.chat4` (new tonight) | Kaelen (`am_fenrir`, 0.86, -3) | silent | Lyra taught me the Root note, **on a stile. I was eleven, and hopeless at it.** I still hum it when the arm's bad. Don't tell her. |

## The one that everybody says

`*.shared.whisper-grove.high`, 150 speakers, each in the voice he has in `tools/voices/cast.py` or `cast_auto.json`. Still plays.
New words: "The capital of the Spectral Woods, sunk **two feet** under its own lit water. Seven forty-one is the Memory note. ..." (the rest as it was; 262 letters, 39,300 in all). If that is too much for one word, the thirteen can be made without it.
