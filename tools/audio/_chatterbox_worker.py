"""Chatterbox synthesis worker.

Runs inside Chatterbox's own virtualenv (its pinned torch/transformers clash
with OpenMontage's requirements), launched by tools/audio/chatterbox_tts.py:

    <venv>/bin/python _chatterbox_worker.py job.json

job.json = {
  "chunks": [{"text": str, "exaggeration": float, "cfg_weight": float, "pause_after": float}],
  "voice_prompt": str | null,   # reference clip for the voice; null = built-in voice
  "seed": int,
  "output": str,                # .wav path
  "device": "cpu" | "cuda" | "mps" | null
}

Each chunk is generated, trimmed of its own leading/trailing silence, and
joined with exactly `pause_after` seconds of silence, so pauses are set by the
script rather than left to the model. Prints one JSON line with the result.
"""

import json
import sys


def main() -> int:
    job = json.load(open(sys.argv[1], encoding="utf-8"))

    import librosa
    import numpy as np
    import soundfile as sf
    import torch
    from chatterbox.tts import ChatterboxTTS

    device = job.get("device") or ("cuda" if torch.cuda.is_available() else "cpu")
    model = ChatterboxTTS.from_pretrained(device=device)
    sr = model.sr
    prompt = job.get("voice_prompt")
    seed = int(job.get("seed", 7))

    pieces = []
    for i, chunk in enumerate(job["chunks"]):
        torch.manual_seed(seed + i)
        wav = model.generate(
            chunk["text"],
            audio_prompt_path=prompt,
            exaggeration=float(chunk["exaggeration"]),
            cfg_weight=float(chunk["cfg_weight"]),
        )
        audio = wav.squeeze(0).detach().cpu().numpy().astype(np.float32)
        audio, _ = librosa.effects.trim(audio, top_db=40)
        # 15 ms fades so trimmed edges never click.
        fade = min(len(audio) // 2, int(0.015 * sr))
        if fade:
            ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
            audio[:fade] *= ramp
            audio[-fade:] *= ramp[::-1]
        pieces.append(audio)
        pause = float(chunk.get("pause_after", 0.0))
        if pause > 0:
            pieces.append(np.zeros(int(sr * pause), dtype=np.float32))

    out = np.concatenate(pieces) if pieces else np.zeros(1, dtype=np.float32)
    sf.write(job["output"], out, sr)
    print(json.dumps({"ok": True, "output": job["output"], "seconds": round(len(out) / sr, 2), "sample_rate": sr, "device": device}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
