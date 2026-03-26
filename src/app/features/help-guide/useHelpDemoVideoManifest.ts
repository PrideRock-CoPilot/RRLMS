import { useEffect, useState } from "react";

import type { HelpDemoVideoManifest, HelpDemoVideoPresentation } from "./helpGuideTypes";

const emptyPresentation: HelpDemoVideoPresentation = {
  presentationId: "master-product-presentation",
  title: "Master product presentation",
  summary: "Recorded end-to-end walkthrough with synchronized voiceover, captions, and transcript access.",
  durationSeconds: 0,
  videoUrl: null,
  posterUrl: null,
  transcriptPath: "docs/help/demo/master-demo-script.md",
  transcriptUrl: "",
  sourceDocumentPath: "docs/help/demo/master-demo-script.md",
  sourceAnchor: "scene-workspace-orientation",
  captions: [],
  status: "pending_generation",
  statusReason: "Recorded presentation asset has not been generated yet.",
  warnings: [],
};

const emptyManifest: HelpDemoVideoManifest = {
  version: 1,
  generatedAt: "",
  warnings: [],
  presentation: emptyPresentation,
};

export function useHelpDemoVideoManifest() {
  const [manifest, setManifest] = useState<HelpDemoVideoManifest>(emptyManifest);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    fetch("/help-demo/video/manifest.json", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 404) {
          return emptyManifest;
        }
        if (!response.ok) {
          throw new Error(`Unable to load recorded demo manifest (${response.status}).`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isActive) {
          return;
        }
        setManifest(normalizeHelpDemoVideoManifest(data));
        setErrorMessage("");
      })
      .catch((error) => {
        if (!isActive) {
          return;
        }
        setManifest(emptyManifest);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load recorded demo manifest.");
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

  return {
    manifest,
    isLoading,
    errorMessage,
  };
}

function normalizeHelpDemoVideoManifest(value: unknown): HelpDemoVideoManifest {
  if (!isRecord(value)) {
    return {
      ...emptyManifest,
      warnings: ["Recorded demo manifest payload was not an object. Falling back to the scene player."],
    };
  }

  const presentation = isRecord(value.presentation)
    ? normalizePresentation(value.presentation)
    : emptyPresentation;

  return {
    version: typeof value.version === "number" ? value.version : emptyManifest.version,
    generatedAt: typeof value.generatedAt === "string" ? value.generatedAt : "",
    warnings: Array.isArray(value.warnings) ? value.warnings.filter((warning): warning is string => typeof warning === "string") : [],
    presentation,
  };
}

function normalizePresentation(value: Record<string, unknown>): HelpDemoVideoPresentation {
  return {
    presentationId: typeof value.presentationId === "string" ? value.presentationId : emptyPresentation.presentationId,
    title: typeof value.title === "string" ? value.title : emptyPresentation.title,
    summary: typeof value.summary === "string" ? value.summary : emptyPresentation.summary,
    durationSeconds: typeof value.durationSeconds === "number" ? value.durationSeconds : 0,
    videoUrl: typeof value.videoUrl === "string" && value.videoUrl ? value.videoUrl : null,
    posterUrl: typeof value.posterUrl === "string" && value.posterUrl ? value.posterUrl : null,
    transcriptPath: typeof value.transcriptPath === "string" && value.transcriptPath ? value.transcriptPath : emptyPresentation.transcriptPath,
    transcriptUrl: typeof value.transcriptUrl === "string" ? value.transcriptUrl : "",
    sourceDocumentPath: typeof value.sourceDocumentPath === "string" && value.sourceDocumentPath ? value.sourceDocumentPath : emptyPresentation.sourceDocumentPath,
    sourceAnchor: typeof value.sourceAnchor === "string" ? value.sourceAnchor : undefined,
    captions: Array.isArray(value.captions)
      ? value.captions.filter(isRecord).map((caption) => ({
        kind: caption.kind === "subtitles" ? "subtitles" : "captions",
        label: typeof caption.label === "string" && caption.label ? caption.label : "English",
        srclang: typeof caption.srclang === "string" && caption.srclang ? caption.srclang : "en",
        src: typeof caption.src === "string" ? caption.src : "",
        default: caption.default === true,
      })).filter((caption) => Boolean(caption.src))
      : [],
    status: value.status === "ready" ? "ready" : "pending_generation",
    statusReason: typeof value.statusReason === "string" ? value.statusReason : undefined,
    warnings: Array.isArray(value.warnings) ? value.warnings.filter((warning): warning is string => typeof warning === "string") : [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}