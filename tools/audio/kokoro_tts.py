"""Kokoro local text-to-speech provider tool.

Kokoro-82M (Apache-2.0) through the kokoro-onnx runtime: free, offline and far
more natural than Piper. Speaks sentence by sentence so narration gets real
pauses (longer after questions and paragraph breaks), which is what makes
long-form storytelling narration sound human.
"""

from __future__ import annotations

import os
import re
import time
from pathlib import Path
from typing import Any

from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolStatus,
    ToolTier,
)

MODEL_FILE = "kokoro-v1.0.onnx"
VOICES_FILE = "voices-v1.0.bin"
DEFAULT_VOICE = "am_fenrir"
DEFAULT_SPEED = 0.8

_SENTENCE_RE = re.compile(r"(?<=[.?!…])\s+")


def split_for_pauses(text: str, sentence_silence: float, long_silence: float) -> list[tuple[str, float]]:
    """Split narration into (sentence, pause_after_seconds) pairs.

    Blank lines mark paragraph breaks; questions and paragraph ends get the
    long pause, other sentences the short one.
    """
    pieces: list[tuple[str, float]] = []
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    for p_index, paragraph in enumerate(paragraphs):
        sentences = [s.strip() for s in _SENTENCE_RE.split(" ".join(paragraph.split())) if s.strip()]
        for s_index, sentence in enumerate(sentences):
            last_in_paragraph = s_index == len(sentences) - 1
            last_overall = last_in_paragraph and p_index == len(paragraphs) - 1
            if last_overall:
                pause = 0.0
            elif last_in_paragraph or sentence.endswith("?"):
                pause = long_silence
            else:
                pause = sentence_silence
            pieces.append((sentence, pause))
    return pieces


class KokoroTTS(BaseTool):
    name = "kokoro_tts"
    version = "0.1.0"
    tier = ToolTier.VOICE
    capability = "tts"
    provider = "kokoro"
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.DETERMINISTIC
    runtime = ToolRuntime.LOCAL

    dependencies = ["python:kokoro_onnx", "python:soundfile"]
    install_instructions = (
        "Install Kokoro TTS (free, offline):\n"
        "  pip install kokoro-onnx soundfile\n"
        "Then download the model files into ~/.kokoro (or $KOKORO_MODEL_DIR):\n"
        "  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx\n"
        "  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin\n"
        "Or run: make install-life-story"
    )
    agent_skills = ["text-to-speech"]

    capabilities = ["text_to_speech", "offline_generation"]
    supports = {
        "voice_cloning": False,
        "multilingual": True,
        "offline": True,
        "native_audio": True,
    }
    best_for = [
        "free natural-sounding long-form narration",
        "storytelling voiceover with sentence pauses",
        "offline production",
    ]
    not_good_for = ["voice clone matching", "emotion tags or per-word direction"]

    input_schema = {
        "type": "object",
        "required": ["text"],
        "properties": {
            "text": {"type": "string", "description": "Narration. Blank lines mark paragraph breaks (longer pause)."},
            "voice": {
                "type": "string",
                "default": DEFAULT_VOICE,
                "description": "Kokoro voice id, e.g. am_fenrir, am_michael (US male), bm_george, bm_fable (UK male).",
            },
            "speed": {"type": "number", "default": DEFAULT_SPEED, "minimum": 0.5, "maximum": 2.0},
            "lang": {"type": "string", "description": "Defaults to en-gb for b* voices, en-us otherwise."},
            "sentence_silence": {"type": "number", "default": 0.3},
            "long_silence": {"type": "number", "default": 0.55, "description": "Pause after questions and paragraphs."},
            "output_path": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(cpu_cores=2, ram_mb=1500, vram_mb=0, disk_mb=360, network_required=False)
    retry_policy = RetryPolicy(max_retries=1, retryable_errors=[])
    idempotency_key_fields = ["text", "voice", "speed", "lang", "sentence_silence", "long_silence"]
    side_effects = ["writes audio file to output_path"]
    user_visible_verification = ["Listen to generated audio for naturalness and pacing"]

    _engine = None

    @staticmethod
    def model_dir() -> Path:
        return Path(os.environ.get("KOKORO_MODEL_DIR", Path.home() / ".kokoro"))

    def _files_present(self) -> bool:
        d = self.model_dir()
        return (d / MODEL_FILE).is_file() and (d / VOICES_FILE).is_file()

    def get_status(self) -> ToolStatus:
        try:
            import kokoro_onnx  # noqa: F401
            import soundfile  # noqa: F401
        except ImportError:
            return ToolStatus.UNAVAILABLE
        return ToolStatus.AVAILABLE if self._files_present() else ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        return 0.0

    def _load(self):
        if KokoroTTS._engine is None:
            from kokoro_onnx import Kokoro

            d = self.model_dir()
            KokoroTTS._engine = Kokoro(str(d / MODEL_FILE), str(d / VOICES_FILE))
        return KokoroTTS._engine

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        if self.get_status() != ToolStatus.AVAILABLE:
            return ToolResult(success=False, error="Kokoro TTS not available. " + self.install_instructions)
        start = time.time()
        try:
            result = self._generate(inputs)
        except Exception as exc:
            return ToolResult(success=False, error=f"Kokoro TTS generation failed: {exc}")
        result.duration_seconds = round(time.time() - start, 2)
        return result

    def _generate(self, inputs: dict[str, Any]) -> ToolResult:
        import numpy as np
        import soundfile as sf

        voice = inputs.get("voice", DEFAULT_VOICE)
        speed = float(inputs.get("speed", DEFAULT_SPEED))
        lang = inputs.get("lang") or ("en-gb" if voice.startswith("b") else "en-us")
        engine = self._load()
        if voice not in engine.get_voices():
            return ToolResult(success=False, error=f"Unknown Kokoro voice {voice!r}. Available: {sorted(engine.get_voices())}")

        pieces = split_for_pauses(
            inputs["text"],
            float(inputs.get("sentence_silence", 0.3)),
            float(inputs.get("long_silence", 0.55)),
        )
        if not pieces:
            return ToolResult(success=False, error="No text to speak")

        chunks = []
        sample_rate = 24000
        for sentence, pause in pieces:
            audio, sample_rate = engine.create(sentence, voice=voice, speed=speed, lang=lang)
            chunks.append(np.asarray(audio, dtype=np.float32))
            if pause > 0:
                chunks.append(np.zeros(int(sample_rate * pause), dtype=np.float32))
        audio = np.concatenate(chunks)

        output_path = Path(inputs.get("output_path", "tts_output.wav"))
        output_path.parent.mkdir(parents=True, exist_ok=True)
        sf.write(str(output_path), audio, sample_rate)

        return ToolResult(
            success=True,
            data={
                "provider": self.provider,
                "voice": voice,
                "speed": speed,
                "lang": lang,
                "sentences": len(pieces),
                "audio_seconds": round(len(audio) / sample_rate, 2),
                "text_length": len(inputs["text"]),
                "output": str(output_path),
                "format": "wav",
            },
            artifacts=[str(output_path)],
            model=f"kokoro-v1.0:{voice}",
        )
