"""Contract tests for the life-story pipeline and its LifeStory renderer wiring."""

import sys
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from lib.pipeline_loader import get_stage_order, load_pipeline
from schemas.artifacts import validate_artifact
from styles.playbook_loader import load_playbook
from tools.video.video_compose import VideoCompose

LORE_DIR = PROJECT_ROOT / "remotion-composer" / "src" / "lore"


def test_manifest_stage_order():
    manifest = load_pipeline("life-story")
    assert manifest["name"] == "life-story"
    assert get_stage_order(manifest) == [
        "research",
        "proposal",
        "script",
        "scene_plan",
        "assets",
        "edit",
        "compose",
        "publish",
    ]


def test_every_stage_and_required_skill_exists():
    manifest = load_pipeline("life-story")
    skills = {stage["skill"] for stage in manifest["stages"]}
    skills |= set(manifest["required_skills"])
    for skill in skills:
        assert (PROJECT_ROOT / "skills" / f"{skill}.md").is_file(), skill


def test_recommended_playbook_loads():
    manifest = load_pipeline("life-story")
    for name in manifest["compatible_playbooks"]["recommended"]:
        assert load_playbook(name)["identity"]["name"]


def test_renderer_family_maps_to_registered_composition():
    assert VideoCompose._get_composition_id("life-story") == "LifeStory"
    root = (PROJECT_ROOT / "remotion-composer" / "src" / "Root.tsx").read_text(encoding="utf-8")
    assert 'id="LifeStory"' in root
    assert (LORE_DIR / "LifeStory.tsx").is_file()


def _edit_decisions(life_story):
    return {
        "version": "1.0",
        "renderer_family": "life-story",
        "render_runtime": "remotion",
        "cuts": [{"id": "c1", "source": "shot-1", "in_seconds": 0, "out_seconds": 2.5}],
        "life_story": life_story,
    }


def test_edit_decisions_accepts_life_story_block():
    validate_artifact(
        "edit_decisions",
        _edit_decisions(
            {
                "chapters": [
                    {"numeral": "I", "title": "Harbour Town", "shots": [{"duration": 2.5, "set": "street"}]}
                ],
                "narration": "assets/narration.wav",
                "musicVolume": 0.18,
            }
        ),
    )


def test_edit_decisions_rejects_shot_without_duration():
    with pytest.raises(Exception):
        validate_artifact(
            "edit_decisions",
            _edit_decisions({"chapters": [{"numeral": "I", "title": "x", "shots": [{"set": "street"}]}]}),
        )


def test_life_story_media_is_staged(tmp_path):
    voice = tmp_path / "voice.wav"
    body = tmp_path / "body.png"
    face = tmp_path / "smile.png"
    for f in (voice, body, face):
        f.write_bytes(b"\x00" * 16)
    tree = {
        "narration": str(voice),
        "chapters": [
            {
                "shots": [
                    {
                        "puppets": [
                            {
                                "figure": {
                                    "body": str(body),
                                    "head": str(body),
                                    "faces": [{"expression": "smile", "src": str(face)}],
                                }
                            }
                        ]
                    }
                ]
            }
        ],
    }
    staged = VideoCompose._stage_remotion_media(tree, tmp_path / "public")
    assert staged == 3
    figure = tree["chapters"][0]["shots"][0]["puppets"][0]["figure"]
    assert not tree["narration"].startswith(str(tmp_path))
    assert figure["body"] == figure["head"]
    assert (tmp_path / "public" / figure["faces"][0]["src"]).is_file()


def test_life_story_render_requires_chapters(tmp_path, monkeypatch):
    monkeypatch.setattr("shutil.which", lambda _name: "/usr/bin/npx")
    result = VideoCompose()._remotion_render(
        {
            "edit_decisions": {"renderer_family": "life-story", "cuts": []},
            "output_path": str(tmp_path / "out.mp4"),
        }
    )
    assert not result.success
    assert "life_story" in result.error
