"""Unit tests for the Chatterbox TTS tool's script planning (no model needed)."""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from tools.audio.chatterbox_tts import ChatterboxTTS, plan_chunks
from tools.base_tool import ToolStatus


def test_emphasis_gets_its_own_intense_chunk():
    chunks = plan_chunks("The scariest thing in your house? Your *father*.")
    assert [c["text"] for c in chunks] == ["The scariest thing in your house?", "Your father."]
    calm, punch = chunks
    assert punch["exaggeration"] > calm["exaggeration"]
    assert punch["cfg_weight"] < calm["cfg_weight"]
    assert "*" not in punch["text"]
    assert calm["pause_after"] > 0.3  # a beat before the punch line


def test_short_calm_sentences_are_grouped():
    chunks = plan_chunks("No ship. No knife. No name.")
    assert len(chunks) == 1
    assert chunks[0]["text"] == "No ship. No knife. No name."


def test_explicit_pause_is_exact_and_splits_chunks():
    chunks = plan_chunks("He locks you out. [pause 1.2] Remember that night.")
    assert [c["text"] for c in chunks] == ["He locks you out.", "Remember that night."]
    assert chunks[0]["pause_after"] == 1.2
    assert chunks[-1]["pause_after"] == 0.0


def test_paragraph_break_gives_a_long_pause():
    chunks = plan_chunks("You grow up.\n\nYears pass.")
    assert chunks[0]["pause_after"] >= 0.65


def test_long_runs_are_split():
    text = " ".join(["You walk along the harbour wall again tonight."] * 6)
    chunks = plan_chunks(text)
    assert len(chunks) > 1
    assert all(len(c["text"].split()) <= 24 for c in chunks)


def test_pause_jitter_is_seeded():
    text = "One. Two? Three!\n\nFour."
    assert plan_chunks(text, seed=3) == plan_chunks(text, seed=3)


def test_unavailable_without_venv(tmp_path, monkeypatch):
    monkeypatch.setenv("CHATTERBOX_PYTHON", str(tmp_path / "missing" / "python"))
    tool = ChatterboxTTS()
    assert tool.get_status() == ToolStatus.UNAVAILABLE
    result = tool.execute({"text": "Hello."})
    assert not result.success
    assert "chatterbox" in result.error.lower()
