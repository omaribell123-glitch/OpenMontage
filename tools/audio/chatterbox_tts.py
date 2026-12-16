"""Chatterbox local text-to-speech provider tool (expressive narration).

Chatterbox (Resemble AI, MIT licence) is a free open model with an
"exaggeration" control, which makes it the most natural-sounding free option
for storytelling narration. It runs in its own virtualenv because its pinned
torch/transformers versions clash with OpenMontage's; this tool parses the
script and hands a job to tools/audio/_chatterbox_worker.py in that venv.

Script markup (plain text otherwise):
  *word*          emphasis: the line containing it is delivered with more
                  intensity (Chatterbox stresses whole lines, not single words)
  [pause]         a 0.6 s beat;  [pause 1.2]  a beat of that many seconds
  blank line      paragraph break (longer pause)
  ...             a hesitation, left to the model

The voice comes from a short reference clip (`voice_prompt`). Use a synthetic
clip (e.g. a Kokoro voice) or a recording of someone who has agreed to it,
never a clip of a real person taken without consent.
"""

from __future__ import annotations

import json
import os
import random
import re
import subprocess
import tempfile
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

WORKER = Path(__file__).with_name("_chatterbox_worker.py")

# Pause (seconds) after a sentence, by how it ends.
# Tuned so delivery lands near the format's ~157 wpm without slowing the
# voice itself (a lower cfg_weight slows speech but slurs words).
PAUSES = {".": 0.45, "?": 0.65, "!": 0.55, "…": 0.6}
PARAGRAPH_PAUSE = 1.0
DEFAULT_BEAT = 0.6
MAX_CHUNK_WORDS = 24

# Delivery defaults, chosen by measuring takes of the same script: these gave
# the widest pitch movement (most engaging) with every word still transcribed
# correctly, at ~154 wpm. Higher exaggeration started to slur words.
DEFAULT_EXAGGERATION = 0.72
DEFAULT_EMPHASIS_EXAGGERATION = 1.0
DEFAULT_CFG_WEIGHT = 0.4
DEFAULT_EMPHASIS_CFG_WEIGHT = 0.3

_TOKEN_RE = re.compile(r"\[pause(?:\s+([0-9]*\.?[0-9]+))?\]", re.I)
_SENTENCE_RE = re.compile(r"(?<=[.?!…])\s+")


def plan_chunks(
    text: str,
    exaggeration: float = DEFAULT_EXAGGERATION,
    emphasis_exaggeration: float = DEFAULT_EMPHASIS_EXAGGERATION,
    cfg_weight: float = DEFAULT_CFG_WEIGHT,
    emphasis_cfg_weight: float = DEFAULT_EMPHASIS_CFG_WEIGHT,
    seed: int = 7,
) -> list[dict[str, Any]]:
    """Turn marked-up narration into synthesis chunks with explicit pauses.

    Consecutive calm sentences are grouped (up to MAX_CHUNK_WORDS) so short
    fragments keep their flow; an emphasised sentence always gets its own
    chunk so its intensity does not spill into its neighbours. Pauses get a
    small seeded jitter so the rhythm does not sound metronomic.
    """
    rng = random.Random(seed)
    jitter = lambda p: max(0.0, round(p * rng.uniform(0.85, 1.15), 3))  # noqa: E731

    # 1. Flatten into (sentence, emphasised, pause_after) units.
    units: list[list[Any]] = []
    paragraphs = [p for p in re.split(r"\n\s*\n", text) if p.strip()]
    for paragraph in paragraphs:
        flat = " ".join(paragraph.split())
        # Explicit beats split the paragraph into segments.
        pos = 0
        segments: list[tuple[str, float | None]] = []
        for m in _TOKEN_RE.finditer(flat):
            segments.append((flat[pos:m.start()], float(m.group(1)) if m.group(1) else DEFAULT_BEAT))
            pos = m.end()
        segments.append((flat[pos:], None))
        for segment, beat in segments:
            sentences = [s.strip() for s in _SENTENCE_RE.split(segment) if s.strip()]
            for s in sentences:
                emphasised = "*" in s
                clean = s.replace("*", "")
                units.append([clean, emphasised, jitter(PAUSES.get(clean[-1], 0.25))])
            if beat is not None:
                if units:
                    units[-1][2] = beat
        if units:
            units[-1][2] = jitter(PARAGRAPH_PAUSE)
    if units:
        units[-1][2] = 0.0

    # 2. Group calm sentences into chunks.
    chunks: list[dict[str, Any]] = []
    current: list[str] = []
    for sentence, emphasised, pause in units:
        if emphasised:
            if current:
                chunks[-1]["text"] = " ".join(current)
                current = []
            chunks.append({"text": sentence, "exaggeration": emphasis_exaggeration, "cfg_weight": emphasis_cfg_weight, "pause_after": pause})
            continue
        words = len(" ".join(current + [sentence]).split())
        if not current or words > MAX_CHUNK_WORDS:
            if current:
                chunks[-1]["text"] = " ".join(current)
            current = [sentence]
            chunks.append({"text": sentence, "exaggeration": exaggeration, "cfg_weight": cfg_weight, "pause_after": pause})
        else:
            # The model voices the in-chunk sentence breaks itself.
            current.append(sentence)
            chunks[-1]["pause_after"] = pause
        if pause >= DEFAULT_BEAT and current:
            # Long beats and paragraph ends close the chunk so the silence is exact.
            chunks[-1]["text"] = " ".join(current)
            current = []
    if current:
        chunks[-1]["text"] = " ".join(current)
    return chunks


class ChatterboxTTS(BaseTool):
    name = "chatterbox_tts"
    version = "0.1.0"
    tier = ToolTier.VOICE
    capability = "tts"
    provider = "chatterbox"
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.SEEDED
    runtime = ToolRuntime.LOCAL

    dependencies = []
    install_instructions = (
        "Install Chatterbox in its own virtualenv (free, offline after the first model download):\n"
        "  python3 -m venv ~/.chatterbox-venv\n"
        "  ~/.chatterbox-venv/bin/pip install chatterbox-tts 'setuptools<81'\n"
        "Or run: make install-life-story\n"
        "Set CHATTERBOX_PYTHON to use a different interpreter."
    )
    agent_skills = ["text-to-speech"]

    capabilities = ["text_to_speech", "offline_generation", "expressive_narration"]
    supports = {
        "voice_cloning": True,
        "multilingual": False,
        "offline": True,
        "native_audio": True,
    }
    best_for = [
        "free expressive storytelling narration",
        "natural pauses and emphasis from script markup",
        "long-form voiceover that should not sound robotic",
    ]
    not_good_for = ["fast turnaround on CPU (about 4x slower than real time)", "single-word emphasis inside a calm line"]

    input_schema = {
        "type": "object",
        "required": ["text"],
        "properties": {
            "text": {"type": "string", "description": "Narration with optional *emphasis*, [pause] / [pause 1.2] and blank-line paragraphs."},
            "voice_prompt": {
                "type": "string",
                "description": "Reference clip for the voice (5-15 s). Defaults to ~/.chatterbox/narrator_prompt.wav, else the built-in voice. Must be synthetic or used with the speaker's consent.",
            },
            "exaggeration": {"type": "number", "default": DEFAULT_EXAGGERATION, "minimum": 0.25, "maximum": 2.0},
            "emphasis_exaggeration": {"type": "number", "default": DEFAULT_EMPHASIS_EXAGGERATION, "minimum": 0.25, "maximum": 2.0},
            "cfg_weight": {"type": "number", "default": DEFAULT_CFG_WEIGHT, "minimum": 0.0, "maximum": 1.0, "description": "Lower = slower, more deliberate delivery."},
            "emphasis_cfg_weight": {"type": "number", "default": DEFAULT_EMPHASIS_CFG_WEIGHT, "minimum": 0.0, "maximum": 1.0},
            "seed": {"type": "integer", "default": 7},
            "device": {"type": "string", "enum": ["cpu", "cuda", "mps"]},
            "output_path": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(cpu_cores=4, ram_mb=6000, vram_mb=0, disk_mb=6500, network_required=False)
    retry_policy = RetryPolicy(max_retries=0, retryable_errors=[])
    idempotency_key_fields = ["text", "voice_prompt", "exaggeration", "emphasis_exaggeration", "cfg_weight", "emphasis_cfg_weight", "seed"]
    side_effects = ["writes audio file to output_path"]
    user_visible_verification = ["Listen for natural pacing, pauses and emphasis"]

    @staticmethod
    def python_path() -> Path:
        return Path(os.environ.get("CHATTERBOX_PYTHON", Path.home() / ".chatterbox-venv" / "bin" / "python"))

    @staticmethod
    def default_prompt() -> Path:
        return Path.home() / ".chatterbox" / "narrator_prompt.wav"

    def get_status(self) -> ToolStatus:
        py = self.python_path()
        if not py.is_file():
            return ToolStatus.UNAVAILABLE
        # Cheap check: the package directory exists in that venv.
        lib = py.parent.parent / "lib"
        if any(lib.glob("python3*/site-packages/chatterbox/tts.py")):
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        return 0.0

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        if self.get_status() != ToolStatus.AVAILABLE:
            return ToolResult(success=False, error="Chatterbox TTS not available. " + self.install_instructions)
        chunks = plan_chunks(
            inputs["text"],
            exaggeration=float(inputs.get("exaggeration", DEFAULT_EXAGGERATION)),
            emphasis_exaggeration=float(inputs.get("emphasis_exaggeration", DEFAULT_EMPHASIS_EXAGGERATION)),
            cfg_weight=float(inputs.get("cfg_weight", DEFAULT_CFG_WEIGHT)),
            emphasis_cfg_weight=float(inputs.get("emphasis_cfg_weight", DEFAULT_EMPHASIS_CFG_WEIGHT)),
            seed=int(inputs.get("seed", 7)),
        )
        if not chunks:
            return ToolResult(success=False, error="No text to speak")

        prompt = inputs.get("voice_prompt")
        if prompt and not Path(prompt).is_file():
            return ToolResult(success=False, error=f"voice_prompt not found: {prompt}")
        if not prompt and self.default_prompt().is_file():
            prompt = str(self.default_prompt())

        output_path = Path(inputs.get("output_path", "tts_output.wav")).resolve()
        output_path.parent.mkdir(parents=True, exist_ok=True)
        job = {
            "chunks": chunks,
            "voice_prompt": prompt,
            "seed": int(inputs.get("seed", 7)),
            "output": str(output_path),
            "device": inputs.get("device"),
        }
        start = time.time()
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump(job, f)
            job_path = f.name
        try:
            proc = subprocess.run(
                [str(self.python_path()), "-I", str(WORKER), job_path],
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=max(600, 30 * len(chunks)),
            )
        finally:
            Path(job_path).unlink(missing_ok=True)
        if proc.returncode != 0:
            return ToolResult(success=False, error=f"Chatterbox worker failed (exit {proc.returncode}): {proc.stderr[-2000:]}")
        last = [line for line in proc.stdout.splitlines() if line.startswith("{")]
        info = json.loads(last[-1]) if last else {}
        if not output_path.is_file():
            return ToolResult(success=False, error=f"Chatterbox output missing: {output_path}")

        return ToolResult(
            success=True,
            data={
                "provider": self.provider,
                "chunks": len(chunks),
                "emphasised_chunks": sum(1 for c in chunks if c["exaggeration"] > float(inputs.get("exaggeration", DEFAULT_EXAGGERATION))),
                "voice_prompt": prompt,
                "audio_seconds": info.get("seconds"),
                "device": info.get("device"),
                "output": str(output_path),
                "format": "wav",
            },
            artifacts=[str(output_path)],
            model="chatterbox",
            duration_seconds=round(time.time() - start, 2),
        )
