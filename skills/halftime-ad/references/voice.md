# Voice

The voice comes from the shots. Each film gets its own.

## 1. Read the shots

Open the frames where each line is spoken, and the ones around them. For each speaker, write in `casting.md`:

- **Body:** size, age, material, face.
- **Place:** how near the camera is and how big the room is. A close-up wants a quiet voice.
- **Moment:** what the viewer feels just before, and what the line must do.
- **Match or contrast:** a voice that doesn't fit the body can be the joke.
- **Time:** seconds until the next cut or reaction.

Decide whether a character or a narrator speaks the end card.

If the story lands without words, say so. Leave `lines` and `voices` empty in `cast.json` and still run `mix`, which sets the loudness.

## 2. Write the briefs

Three to five for each speaker, truly different, one against type. In two or three sentences each: age, sex, accent, pitch, texture, distance from the microphone, pace, and the attitude behind the words. Give each a short name.

Describe a character, never a real person, and never use a recording of anyone. Start from this film, not from an earlier film's briefs.

## 3. Hear them in the film

`cast.json`, in the film folder:

```json
{
  "lines": [
    {"id": "opening", "text": "...", "at": 4.2, "max": 3.6, "room": 0.15},
    {"id": "tagline", "text": "...", "at": 27.0, "max": 2.0}
  ],
  "voices": {"first-name": "<brief>", "second-name": "<brief>"},
  "casts": {"both": {"opening": "first-name", "tagline": "second-name"}}
}
```

`at` is when the line starts, `max` how many seconds it may last, `room` how much echo (0 to 1). `casts` is optional and splits the lines between voices.

```bash
V="$SKILL_DIR/scripts/voice.sh"
"$V" take cast.json                               # several takes each; keeps the best
"$V" mix cast.json --film rough.mp4 --bed bed.wav # one film per voice, plus voices/compare.mp4
```

`voices/report.json` has each line's length and what a transcriber heard. If every take misses the same word, respell it in `text`. A product name may only be misspelled by the transcriber, so ask the user to listen. If a line runs too long, shorten it, ask for a faster pace or move the cut. Never stretch, squeeze or distort the recording.

## 4. Let the user choose

Send `voices/compare.mp4` with a line on each voice and your pick, with its reason from the shots. If they like two, offer one per part and a blend.

The chosen `voices/<name>.wav` is the film's soundtrack. Check that movements and reactions still land on the words.

The voices come from Qwen3-TTS VoiceDesign (Apache-2.0), run locally. Some platforms want AI voices labelled.
