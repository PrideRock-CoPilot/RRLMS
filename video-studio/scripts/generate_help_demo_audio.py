# Breadcrumbs: video-studio > scripts > generate help demo audio
# Purpose: Validate and refresh the checked-in help-demo audio manifest from transcript and WAV assets.
# Public contract: Run as a CLI that inspects help-demo audio assets and writes the manifest used by the app.

from __future__ import annotations

import argparse
import json
import sys
import wave
from datetime import datetime, timezone
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[2]
AUDIO_DIRECTORY = REPO_ROOT / "public" / "help-demo" / "audio"
TRANSCRIPT_DIRECTORY = AUDIO_DIRECTORY / "transcripts"
MANIFEST_PATH = AUDIO_DIRECTORY / "manifest.json"
DEFAULT_PROVIDER = "kokoro"
DEFAULT_VOICE = "af_heart"
GENERATOR_VERSION = "2026.03-standalone-video-studio-minimal"


def measure_audio_duration_ms(audio_path: Path) -> int:
    with wave.open(str(audio_path), "rb") as wav_file:
        frame_count = wav_file.getnframes()
        frame_rate = wav_file.getframerate()
        if frame_rate <= 0:
            raise ValueError(f"Audio file {audio_path} has an invalid frame rate.")
        return round((frame_count / frame_rate) * 1000)


def load_existing_manifest() -> dict[str, object]:
    if not MANIFEST_PATH.exists():
        return {"scenes": []}
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def collect_scene_ids(existing_manifest: dict[str, object]) -> list[str]:
    scene_ids: list[str] = []
    for scene in existing_manifest.get("scenes", []):
        if isinstance(scene, dict):
            scene_id = scene.get("sceneId")
            if isinstance(scene_id, str) and scene_id not in scene_ids:
                scene_ids.append(scene_id)

    for transcript_path in sorted(TRANSCRIPT_DIRECTORY.glob("*.txt")):
        if transcript_path.stem not in scene_ids:
            scene_ids.append(transcript_path.stem)

    return scene_ids


def build_scene_entry(
    scene_id: str,
    scene_order: int,
    existing_entry: dict[str, object] | None,
) -> tuple[dict[str, object], list[str]]:
    transcript_path = TRANSCRIPT_DIRECTORY / f"{scene_id}.txt"
    audio_path = AUDIO_DIRECTORY / f"{scene_id}.wav"
    warnings: list[str] = []

    if not transcript_path.exists():
        warnings.append(f"Missing transcript sidecar: {transcript_path.name}")

    if audio_path.exists():
        audio_duration_ms = measure_audio_duration_ms(audio_path)
        duration_seconds = round(audio_duration_ms / 1000)
        status = "ready"
        status_reason = "Audio asset is ready for runtime playback."
    else:
        audio_duration_ms = 0
        duration_seconds = 0
        status = "pending_generation"
        status_reason = "Audio asset has not been generated in this checkout."
        warnings.append(f"Missing audio asset: {audio_path.name}")

    existing_entry = existing_entry or {}
    source_anchor = existing_entry.get("sourceAnchor")
    if not isinstance(source_anchor, str) or not source_anchor:
        source_anchor = f"scene-{scene_id}"

    title = existing_entry.get("title")
    if not isinstance(title, str) or not title:
        title = scene_id.replace("-", " ").title()

    return (
        {
            "sceneId": scene_id,
            "sceneOrder": scene_order,
            "title": title,
            "durationSeconds": duration_seconds,
            "audioDurationMs": audio_duration_ms,
            "transcriptPath": existing_entry.get("transcriptPath")
            if isinstance(existing_entry.get("transcriptPath"), str)
            else f"docs/help/demo/master-demo-script.md#{source_anchor}",
            "transcriptUrl": f"/help-demo/audio/transcripts/{scene_id}.txt",
            "sourceDocumentPath": existing_entry.get("sourceDocumentPath")
            if isinstance(existing_entry.get("sourceDocumentPath"), str)
            else "docs/help/demo/master-demo-script.md",
            "sourceAnchor": source_anchor,
            "audioUrl": f"/help-demo/audio/{scene_id}.wav" if audio_path.exists() else None,
            "provider": existing_entry.get("provider")
            if isinstance(existing_entry.get("provider"), str)
            else DEFAULT_PROVIDER,
            "voice": existing_entry.get("voice")
            if isinstance(existing_entry.get("voice"), str)
            else DEFAULT_VOICE,
            "modelId": existing_entry.get("modelId")
            if isinstance(existing_entry.get("modelId"), str)
            else DEFAULT_VOICE,
            "generatorVersion": existing_entry.get("generatorVersion")
            if isinstance(existing_entry.get("generatorVersion"), str)
            else GENERATOR_VERSION,
            "status": status,
            "statusReason": status_reason,
            "warnings": warnings,
        },
        warnings,
    )


def refresh_manifest(scene_filter: str | None = None) -> tuple[dict[str, object], list[str]]:
    existing_manifest = load_existing_manifest()
    existing_entries = {
        scene.get("sceneId"): scene
        for scene in existing_manifest.get("scenes", [])
        if isinstance(scene, dict) and isinstance(scene.get("sceneId"), str)
    }
    scene_ids = collect_scene_ids(existing_manifest)

    if scene_filter:
        if scene_filter not in scene_ids:
            raise ValueError(f"Unknown scene id '{scene_filter}'.")
        scene_ids = [scene_filter]

    scenes: list[dict[str, object]] = []
    warnings: list[str] = []
    for scene_order, scene_id in enumerate(scene_ids, start=1):
        scene_entry, scene_warnings = build_scene_entry(
            scene_id,
            scene_order,
            existing_entries.get(scene_id),
        )
        scenes.append(scene_entry)
        warnings.extend(scene_warnings)

    manifest = {
        "version": 2,
        "generatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "defaultProvider": DEFAULT_PROVIDER,
        "defaultVoice": DEFAULT_VOICE,
        "warnings": sorted(set(warnings)),
        "scenes": scenes,
    }
    return manifest, warnings


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Refresh or validate the checked-in help-demo audio manifest."
    )
    parser.add_argument("--scene-id", help="Optional scene id to validate or refresh.")
    parser.add_argument("--validate-only", action="store_true", help="Validate files without rewriting the manifest.")
    parser.add_argument("--missing-only", action="store_true", help="Fail if any referenced scene is missing audio.")
    parser.add_argument("--provider", default=DEFAULT_PROVIDER, help="Accepted for compatibility with existing scripts.")
    parser.add_argument("--provider-command", help="Accepted for compatibility with existing scripts.")
    parser.add_argument("--provider-args-template", help="Accepted for compatibility with existing scripts.")
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    manifest, warnings = refresh_manifest(scene_filter=args.scene_id)

    if args.missing_only:
        if warnings:
            for warning in warnings:
                print(warning, file=sys.stderr)
            print(
                "The minimal video-studio workspace can validate checked-in audio assets but cannot synthesize missing files.",
                file=sys.stderr,
            )
            return 1
        print("No missing help-demo audio assets were found.")
        return 0

    if args.validate_only:
        if warnings:
            for warning in warnings:
                print(warning, file=sys.stderr)
            return 1
        print("Validated checked-in help-demo audio assets.")
        return 0

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Refreshed help-demo audio manifest at {MANIFEST_PATH}")
    if warnings:
        for warning in warnings:
            print(warning, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
