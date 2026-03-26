import { useEffect, useState } from "react";

import { HELP_DEMO_SCENES } from "./helpGuideRegistry";
import type { NarrationAssetManifest } from "./helpGuideTypes";

const emptyManifest: NarrationAssetManifest = {
  version: 2,
  generatedAt: "",
  defaultProvider: "kokoro",
  defaultVoice: "af_heart",
  warnings: [],
  scenes: [],
};

const EXPECTED_SCENE_IDS = HELP_DEMO_SCENES.map((scene) => scene.id);

export function useNarrationAssetManifest() {
  const [manifest, setManifest] = useState<NarrationAssetManifest>(emptyManifest);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    fetch("/help-demo/audio/manifest.json", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load narration asset manifest (${response.status}).`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isActive) {
          return;
        }
        setManifest(normalizeNarrationManifest(data));
        setErrorMessage("");
      })
      .catch((error) => {
        if (!isActive) {
          return;
        }
        setManifest(emptyManifest);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load narration assets.");
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const sceneAssetsById = Object.fromEntries(manifest.scenes.map((scene) => [scene.sceneId, scene]));
  const missingSceneIds = EXPECTED_SCENE_IDS.filter((sceneId) => !sceneAssetsById[sceneId]);
  const unexpectedSceneIds = manifest.scenes
    .map((scene) => scene.sceneId)
    .filter((sceneId) => !EXPECTED_SCENE_IDS.includes(sceneId));
  const warnings = [
    ...(manifest.warnings ?? []),
    ...(missingSceneIds.length ? [`Manifest is missing ${missingSceneIds.length} expected demo scene entries.`] : []),
    ...(unexpectedSceneIds.length ? [`Manifest contains ${unexpectedSceneIds.length} scene entries that do not exist in the current demo registry.`] : []),
  ];

  return {
    manifest,
    isLoading,
    errorMessage,
    sceneAssetsById,
    missingSceneIds,
    unexpectedSceneIds,
    warnings,
  };
}

function normalizeNarrationManifest(value: unknown): NarrationAssetManifest {
  if (!isRecord(value)) {
    return {
      ...emptyManifest,
      warnings: ["Narration manifest payload was not an object. Falling back to transcript-only playback."],
    };
  }

  const rawScenes = Array.isArray(value.scenes) ? value.scenes : [];
  const warnings: string[] = [];
  const version = typeof value.version === "number" ? value.version : emptyManifest.version;
  if (version !== 2) {
    warnings.push(`Narration manifest version ${String(value.version ?? "unknown")} loaded. Runtime expected version 2 and normalized the payload.`);
  }

  return {
    version,
    generatedAt: typeof value.generatedAt === "string" ? value.generatedAt : "",
    defaultProvider: value.defaultProvider === "piper" ? "piper" : "kokoro",
    defaultVoice: typeof value.defaultVoice === "string" && value.defaultVoice ? value.defaultVoice : "af_heart",
    warnings,
    scenes: rawScenes
      .filter(isRecord)
      .map((scene, index) => normalizeNarrationEntry(scene, index))
      .sort((left, right) => left.sceneOrder - right.sceneOrder),
  };
}

function normalizeNarrationEntry(value: Record<string, unknown>, index: number) {
  const sceneId = typeof value.sceneId === "string" ? value.sceneId : `unknown-scene-${index + 1}`;
  const durationSeconds = typeof value.durationSeconds === "number" ? value.durationSeconds : 20;
  const audioDurationMs = typeof value.audioDurationMs === "number" ? value.audioDurationMs : durationSeconds * 1000;
  const transcriptPath = typeof value.transcriptPath === "string" ? value.transcriptPath : "";
  const sourceDocumentPath = typeof value.sourceDocumentPath === "string"
    ? value.sourceDocumentPath
    : transcriptPath.split("#")[0] ?? "";
  const sourceAnchor = typeof value.sourceAnchor === "string"
    ? value.sourceAnchor
    : transcriptPath.split("#")[1] ?? "";

  return {
    sceneId,
    sceneOrder: typeof value.sceneOrder === "number" ? value.sceneOrder : index + 1,
    title: typeof value.title === "string" ? value.title : sceneId,
    durationSeconds,
    audioDurationMs,
    transcriptPath,
    transcriptUrl: typeof value.transcriptUrl === "string" && value.transcriptUrl
      ? value.transcriptUrl
      : `/help-demo/audio/transcripts/${sceneId}.txt`,
    sourceDocumentPath,
    sourceAnchor,
    audioUrl: typeof value.audioUrl === "string" && value.audioUrl ? value.audioUrl : null,
    provider: value.provider === "piper" ? "piper" : "kokoro",
    voice: typeof value.voice === "string" && value.voice ? value.voice : "af_heart",
    modelId: typeof value.modelId === "string" ? value.modelId : undefined,
    generatorVersion: typeof value.generatorVersion === "string" ? value.generatorVersion : undefined,
    status: value.status === "ready" ? "ready" : "pending_generation",
    statusReason: typeof value.statusReason === "string" ? value.statusReason : undefined,
    warnings: Array.isArray(value.warnings) ? value.warnings.filter((warning): warning is string => typeof warning === "string") : [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
