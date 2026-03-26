import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { Clapperboard, Download, FilePenLine, MonitorPlay, RefreshCcw } from "lucide-react";

import { HELP_DEMO_SCENES } from "../helpGuideRegistry";
import { useNarrationAssetManifest } from "../useNarrationAssetManifest";
import { DemoPreviewStage } from "./DemoPreviewStage";
import { HelpGuideStudioCapturePanel } from "./HelpGuideStudioCapturePanel";
import { HelpGuideStudioMarkupPanel } from "./HelpGuideStudioMarkupPanel";
import { HelpGuideStudioTranscriptEditor } from "./HelpGuideStudioTranscriptEditor";
import type { DemoStudioVideoAsset } from "./demoStudioTypes";

const scriptPreamble = [
  "# Master Demo Script",
  "",
  "Breadcrumbs: docs > help > demo",
  "",
  "Use this transcript as the narration source for the Help Center demo. Each scene heading is intentionally stable so the audio-generation script can extract transcript text by anchor.",
  "",
].join("\n");

export function HelpGuideDemoStudio() {
  const { manifest, isLoading } = useNarrationAssetManifest();
  const [selectedSceneId, setSelectedSceneId] = useState(HELP_DEMO_SCENES[0]?.id ?? "");
  const [draftBySceneId, setDraftBySceneId] = useState<Record<string, string>>({});
  const [isDraftLoading, setIsDraftLoading] = useState(false);
  const [videoAsset, setVideoAsset] = useState<DemoStudioVideoAsset | null>(null);
  const previousVideoUrlRef = useRef<string>("");

  useEffect(() => {
    const previousUrl = previousVideoUrlRef.current;
    if (previousUrl && previousUrl !== videoAsset?.url) {
      window.URL.revokeObjectURL(previousUrl);
    }
    previousVideoUrlRef.current = videoAsset?.url ?? "";
  }, [videoAsset]);

  useEffect(() => {
    return () => {
      if (previousVideoUrlRef.current) {
        window.URL.revokeObjectURL(previousVideoUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!manifest.scenes.length) {
      return;
    }

    let isActive = true;
    setIsDraftLoading(true);

    Promise.all(
      manifest.scenes.map(async (scene) => {
        const response = await fetch(scene.transcriptUrl, { cache: "no-store" });
        const transcriptText = response.ok ? (await response.text()).trim() : "";
        return [scene.sceneId, transcriptText] as const;
      }),
    )
      .then((entries) => {
        if (!isActive) {
          return;
        }
        setDraftBySceneId(Object.fromEntries(entries));
      })
      .finally(() => {
        if (isActive) {
          setIsDraftLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [manifest.scenes]);

  const selectedScene = useMemo(
    () => HELP_DEMO_SCENES.find((scene) => scene.id === selectedSceneId) ?? HELP_DEMO_SCENES[0] ?? null,
    [selectedSceneId],
  );
  const selectedSceneTranscript = selectedScene ? draftBySceneId[selectedScene.id] ?? "" : "";
  function handleDraftChange(nextDraft: string) {
    if (!selectedScene) {
      return;
    }
    setDraftBySceneId((existingDrafts) => ({
      ...existingDrafts,
      [selectedScene.id]: nextDraft,
    }));
  }

  function handleDownloadDraft() {
    const markdown = [
      scriptPreamble,
      ...HELP_DEMO_SCENES.map((scene) => {
        const sceneTitle = manifest.scenes.find((entry) => entry.sceneId === scene.id)?.title ?? scene.title;
        const transcriptText = (draftBySceneId[scene.id] ?? "").trim();
        return `## Scene: ${sceneTitle}\n\n${transcriptText}`;
      }),
      "",
    ].join("\n");

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "master-demo-script.local.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(objectUrl);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#132847_0%,#081321_48%,#04101b_100%)] px-6 py-6 text-white">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/8 p-6 backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-4xl">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">Standalone Demo Studio</div>
              <h1 className="mt-2 text-4xl font-semibold text-white">Capture, edit, and rebuild walkthrough media outside the app shell</h1>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                This studio keeps demo production separate from the actual product experience. Use it to preview the deterministic showcase, edit local transcript drafts, export a new master script, and open the standalone capture surface for manual recording or scripted video generation.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/video-studio/frontend/index.html" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100">
                  <MonitorPlay className="h-4 w-4" />
                  Open standalone video studio
                </Link>
              <Link to="/studio/help-demo/capture?presentation=1" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100">
                <MonitorPlay className="h-4 w-4" />
                Open capture view
              </Link>
              <button type="button" onClick={handleDownloadDraft} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                <Download className="h-4 w-4" />
                Download transcript draft
              </button>
              <a href="/help-demo/video/master-product-presentation.mp4" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                <Clapperboard className="h-4 w-4" />
                Open current MP4
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[23rem_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Studio workflow</div>
              <div className="mt-4 space-y-4 text-sm leading-6 text-slate-200">
                <div className="rounded-2xl bg-white/8 px-4 py-3">
                  <div className="font-semibold text-white">1. Share the source you want</div>
                  <div className="mt-1">Open the capture view in a separate tab and use your screen recorder, or keep using the repo generator for a deterministic rebuild.</div>
                </div>
                <div className="rounded-2xl bg-white/8 px-4 py-3">
                  <div className="font-semibold text-white">2. Time the narration</div>
                  <div className="mt-1">Adjust the narration per scene here, then download the markdown draft and promote the copy you want into the checked-in source file.</div>
                </div>
                <div className="rounded-2xl bg-white/8 px-4 py-3">
                  <div className="font-semibold text-white">3. Export and reuse</div>
                  <div className="mt-1"><span className="mt-2 block whitespace-pre-wrap rounded-xl bg-[#06111d] px-3 py-3 font-mono text-xs leading-6 text-cyan-100">video-studio\\video-studio.bat audio-kokoro{"\n"}video-studio\\video-studio.bat video</span></div>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Scene editor</div>
                  <div className="mt-2 text-sm text-slate-300">Select a scene to preview its capture surface and revise the transcript draft.</div>
                </div>
                <button type="button" onClick={() => window.location.reload()} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">
                  <RefreshCcw className="h-3.5 w-3.5" />
                  Reload drafts
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {HELP_DEMO_SCENES.map((scene, sceneIndex) => (
                  <button key={scene.id} type="button" onClick={() => setSelectedSceneId(scene.id)} className={`w-full rounded-2xl border px-4 py-3 text-left ${scene.id === selectedSceneId ? "border-cyan-300/50 bg-white/12 text-white" : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"}`}>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] opacity-80">Scene {sceneIndex + 1}</div>
                    <div className="mt-2 text-sm font-semibold">{scene.title}</div>
                    <div className="mt-1 text-xs leading-5 opacity-80">{scene.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            <HelpGuideStudioCapturePanel
              videoAsset={videoAsset}
              onVideoAssetChange={setVideoAsset}
              captureSurfaceHref="/studio/help-demo/capture?presentation=1"
            />
          </aside>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Preview frame</div>
              {selectedScene ? (
                <div className="mt-4 space-y-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-white">{selectedScene.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{selectedScene.subtitle}</p>
                  </div>
                  <DemoPreviewStage scene={selectedScene} beat={selectedScene.beats[0]} variant="fullscreen" transitionMode="scene" />
                </div>
              ) : null}
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Transcript draft</div>
                  <div className="mt-2 text-sm text-slate-300">Local draft text for the selected scene. Export the combined markdown when you are ready to rebuild audio and video.</div>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-slate-100">
                  <FilePenLine className="h-3.5 w-3.5" />
                  {isLoading || isDraftLoading ? "Loading sidecars" : "Draft ready"}
                </div>
              </div>

              <div className="mt-4">
                <textarea
                  value={selectedSceneTranscript}
                  onChange={(event) => handleDraftChange(event.target.value)}
                  rows={16}
                  className="min-h-[22rem] w-full rounded-[24px] border border-white/15 bg-[#06111d] px-4 py-4 text-sm leading-7 text-slate-100 outline-none transition focus:border-cyan-300/60"
                  placeholder="Edit the narration draft for this scene."
                />
              </div>
            </div>

            <HelpGuideStudioTranscriptEditor videoAsset={videoAsset} />

            <HelpGuideStudioMarkupPanel videoAsset={videoAsset} />
          </div>
        </div>
      </div>
    </div>
  );
}