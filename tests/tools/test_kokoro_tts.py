"""Unit tests for the Kokoro TTS tool (no model files needed)."""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from tools.audio.kokoro_tts import KokoroTTS, split_for_pauses
from tools.base_tool import ToolStatus


def test_pauses_are_longer_after_questions_and_paragraphs():
    pieces = split_for_pauses("You're born. You grow up?\n\nYears pass. Gone.", 0.3, 0.55)
    assert pieces == [
        ("You're born.", 0.3),
        ("You grow up?", 0.55),
        ("Years pass.", 0.3),
        ("Gone.", 0.0),
    ]


def test_empty_text_gives_no_pieces():
    assert split_for_pauses("   \n\n ", 0.3, 0.55) == []


def test_unavailable_without_model_files(tmp_path, monkeypatch):
    monkeypatch.setenv("KOKORO_MODEL_DIR", str(tmp_path))
    assert KokoroTTS().get_status() == ToolStatus.UNAVAILABLE
    result = KokoroTTS().execute({"text": "Hello."})
    assert not result.success
    assert "kokoro" in result.error.lower()


def test_is_free_and_offline():
    tool = KokoroTTS()
    assert tool.estimate_cost({"text": "x"}) == 0.0
    assert tool.supports["offline"] is True
    assert tool.supports["voice_cloning"] is False
