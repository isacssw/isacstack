"""Kokoro TTS: synthesize paragraphs with one model load and join them with a pause.

usage: speak.py <model_dir> <voice> <lang> <speed> <pause_s> <paragraphs.json> <out.wav>
"""

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

model_dir, voice, lang, speed, pause, src, out = sys.argv[1:8]
model_dir = Path(model_dir)
kokoro = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
paragraphs = json.loads(Path(src).read_text())
chunks, rate = [], 24000
for i, text in enumerate(paragraphs):
    audio, rate = kokoro.create(text, voice=voice, speed=float(speed), lang=lang)
    chunks.append(audio)
    if i < len(paragraphs) - 1:
        chunks.append(np.zeros(int(rate * float(pause)), dtype=audio.dtype))
sf.write(out, np.concatenate(chunks), rate)
