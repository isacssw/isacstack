# Bloodshot: what its manual doesn't say

Bloodshot changes fast, so `setup.sh` pins a version. `BLOODSHOT_REF=main` gets the newest.

## Build

- The film must live in the checkout, at `src/examples/flagship/<name>.blood`. Keep the source in the film folder, copy it in, then run `./scripts/bloodshot build <name>` there.
- Paint text for 3D objects as PNG textures.
- The sound can be Bloodshot's own or a WAV made elsewhere.

## Look

- Use 24 frames a second with motion blur.
- Keep at least 24 rays per shutter sample, or blurred edges speckle.
- Change poses on whole frames, or motion blur shows both.
- Check dark shots as small muted stills. Give the character an edge light.
- Check the first and last frame of every shot for a camera inside a wall, a detached limb or a missing prop.
- Soften lightning or put it on a cut. It is what fails the flash check.

## Order

1. Each character with three expressions.
2. One still per shot.
3. The whole film small, with few rays. Read it with `uv run "$SKILL_DIR/scripts/sheet.py" film.mp4 sheet.jpg`.
4. Fixes, voice, cold review.
5. Full size, once.

## Render

Build first, then:

```bash
"$SKILL_DIR/scripts/render.sh" <film folder> <name> <frames> out.mp4 sound.wav 1920x1080
```

- `TAPS=2 RAYS=32` are shutter samples and rays at full quality. Lower them for previews.
- `FAST="370-372 512-515"` gives those frames four times the shutter samples, 16 at most.
- Finished frames are kept. To redo some, move them out of the frames folder. After a source change, use a new `FRAMES_DIR`.
