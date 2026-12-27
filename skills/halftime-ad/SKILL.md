---
name: halftime-ad
description: Make a Super Bowl-level ad (20–45 second MP4) for any product as an animated 3D short film with Bloodshot. An original story with a twist found in the product, characters that act, and a new voice designed for the film's shots. Use when the user asks for a Super Bowl-level, Hollywood-level, blockbuster or cinematic ad, or a story-driven commercial. For quick UI and kinetic-type product videos, use launch-video.
---

# Halftime ad

A tiny film people would watch if it weren't an ad. The path is the same every time. The story, look, characters and voice never are.

`SKILL_DIR` is this file's directory. The film folder is `~/halftime-ads/<slug>/` unless the user names another. Never use the product's repo.

## 1. Research

- From the product's own sources: what it does in one plain line, who it is for, its real link, logo, colours and font. No logo means plain type, not an invented one. If the user doesn't own the product, flag anything its maker might object to.
- Read `references/story.md`, then study three or four loved ads in this category or tone. Note what each makes the viewer wait for. Borrow structure, never scenes, characters or lines.

## 2. Story, then stop

In `story.md`, write three one-paragraph ideas in different genres. Test them against `references/story.md` and pick one. Under them add its logline, twist, timed shot table (picture, action, sound, spoken line), end card, and a source for every product claim.

**Show it and wait for a go**, unless the user said to go straight through.

## 3. Rough cut

```bash
"$SKILL_DIR/scripts/setup.sh" <film folder>
```

This installs Bloodshot, a denoiser and a voice model, none of it globally. The first download is several gigabytes, so say so first.

Read `<film folder>/bloodshot/skills/bloodshot/SKILL.md`, the references it names for your shots, and `references/bloodshot.md`.

Get stills of the characters right first. Then make the whole film move, small and grainy, with sound effects and music. Render the soundtrack without voices as `bed.wav`. The cut must work muted.

## 4. Cast the voice

Follow `references/voice.md`: look at the shots where someone speaks, design three to five new voices for each speaker, put them in the rough cut, and let the user pick from one reel. If told to go straight through, pick one and give them the reel at the end.

Never reuse a voice from another film. A story that needs no voice gets none.

Do this before the final render, so a move or a cut can still shift to fit the reading.

## 5. Cold review

Give the rough cut, its frames and the transcript to a fresh agent that knows nothing about the story. It says what happens, what the product is, where it got lost and what looks broken. If it can't retell the story, fix the story before the polish. Repeat until it can.

## 6. Final render

Time ten full-quality frames and multiply. Tell the user how long it will take and that the computer will be slow, and ask when to run it, unless told to go straight through. `scripts/render.sh` resumes where it stopped, so stop whenever they ask.

## 7. Check and deliver

```bash
"$SKILL_DIR/scripts/qa.sh" <film folder> <film.mp4>
```

Fix every FAIL and give a reason for every LOOK. Then a fresh agent watches the final film and returns PASS, FAIL or INCONCLUSIVE.

Deliver the film, a poster and the voice reel. Say what was checked, what is weakest, that you can't hear audio, and that the voices are AI-made. Ask the user to listen before posting.

## Rules

- Never post, upload or share the film.
- No real person's voice or face, and no existing characters, music or footage.
- No personal details in the film or its files: no real usernames, hostnames, home paths or private data.
- Scary is fine, gory isn't. Never more than three flashes a second.
- Leave no render running.
