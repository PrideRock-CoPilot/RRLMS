import { Link, useSearchParams } from "react-router";

import { HELP_DEMO_SCENES } from "../helpGuideRegistry";
import { useNarrationAssetManifest } from "../useNarrationAssetManifest";
import { DemoPreviewStage } from "./DemoPreviewStage";
import { useHelpGuideDemoPlayer } from "./useHelpGuideDemoPlayer";

type HelpGuidePresentationRuntimeProps = {
  backLinkTo?: string;
  backLinkLabel?: string;
  runtimeLabel?: string;
  runtimeTitle?: string;
  runtimeDescription?: string;
};

function formatDuration(durationMs: number) {
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function HelpGuidePresentationRuntime({
  backLinkTo = "/help",
  backLinkLabel = "Back to Help Center",
  runtimeLabel = "Presentation Runtime",
  runtimeTitle = "Deterministic Demo Timeline",
  runtimeDescription = "This runtime uses the seeded demo scenes directly so video capture stays aligned to the narration timeline without live route or loading drift.",
}: HelpGuidePresentationRuntimeProps = {}) {
  const [searchParams] = useSearchParams();
  const isCaptureMode = searchParams.get("capture") === "1";
  const { manifest, isLoading } = useNarrationAssetManifest();
  const sceneDurationLookup = Object.fromEntries(
    manifest.scenes.map((scene) => [scene.sceneId, scene.audioDurationMs || scene.durationSeconds * 1000]),
  );
  const {
    currentBeat,
    currentBeatIndex,
    currentScene,
    currentSceneIndex,
    completedDurationMs,
    isPlaying,
    progressPercent,
    totalDurationMs,
    handleRestart,
    setIsPlaying,
  } = useHelpGuideDemoPlayer({
    autoStart: !isLoading,
    sceneDurationLookup,
  });

  if (!currentScene || !currentBeat) {
    return null;
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#132847_0%,#081321_48%,#04101b_100%)] text-white">
      <div data-testid="presentation-runtime-ready" className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col px-6 py-6">
        {isCaptureMode ? (
          <div className="pointer-events-none absolute inset-x-6 top-5 z-20 flex items-start justify-between">
            <div className="rounded-full border border-white/15 bg-[#071423]/72 px-4 py-2 backdrop-blur">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">
                Master Product Presentation
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                Scene {currentSceneIndex + 1} of {HELP_DEMO_SCENES.length}: {currentScene.title}
              </div>
            </div>
            <div className="rounded-full border border-white/15 bg-[#071423]/72 px-4 py-2 text-sm font-semibold text-slate-100 backdrop-blur">
              {formatDuration(completedDurationMs)} / {formatDuration(totalDurationMs)}
            </div>
          </div>
        ) : (
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">
                {runtimeLabel}
              </div>
              <h1 className="mt-2 text-4xl font-semibold text-white">{runtimeTitle}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                {runtimeDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={backLinkTo} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                {backLinkLabel}
              </Link>
              <button type="button" onClick={() => setIsPlaying((value) => !value)} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100">
                {isPlaying ? "Pause presentation" : "Resume presentation"}
              </button>
              <button type="button" onClick={handleRestart} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                Restart timeline
              </button>
            </div>
          </div>
        )}

        <div className={isCaptureMode ? "pt-16" : ""}>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-cyan-300 transition-[width] duration-300 ease-out" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className={isCaptureMode ? "mt-4 flex-1" : "mt-6 grid flex-1 gap-6 xl:grid-cols-[minmax(0,1.22fr)_24rem]"}>
          <div className="min-h-0">
            <DemoPreviewStage scene={currentScene} beat={currentBeat} variant="fullscreen" transitionMode={isCaptureMode ? "none" : "scene"} />
          </div>

          {isCaptureMode ? null : (
            <aside className="space-y-4">
              <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Current scene</div>
                <h2 className="mt-3 text-2xl font-semibold text-white">{currentScene.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{currentScene.subtitle}</p>
                <div className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm text-slate-200">
                  <div className="font-semibold text-white">Beat {currentBeatIndex + 1}</div>
                  <div className="mt-2 text-sm leading-6">{currentBeat.body}</div>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Timeline</div>
                <div className="mt-4 space-y-3">
                  {HELP_DEMO_SCENES.map((scene, sceneIndex) => (
                    <div key={scene.id} className={`rounded-2xl border px-4 py-3 ${sceneIndex === currentSceneIndex ? "border-cyan-300/50 bg-white/12 text-white" : "border-white/10 bg-white/5 text-slate-200"}`}>
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] opacity-80">Scene {sceneIndex + 1}</div>
                      <div className="mt-2 text-sm font-semibold">{scene.title}</div>
                      <div className="mt-1 text-xs leading-5 opacity-80">{scene.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}