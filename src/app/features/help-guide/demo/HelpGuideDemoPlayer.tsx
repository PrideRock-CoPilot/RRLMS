import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Link } from "react-router";

import { Progress } from "../../../components/ui/progress";
import { HELP_DEMO_SCENES } from "../helpGuideRegistry";
import { useHelpDemoVideoManifest } from "../useHelpDemoVideoManifest";
import { useNarrationAssetManifest } from "../useNarrationAssetManifest";
import { DemoPreviewStage } from "./DemoPreviewStage";
import { RecordedHelpGuideDemoPlayer } from "./RecordedHelpGuideDemoPlayer";
import { useHelpGuideDemoPlayer } from "./useHelpGuideDemoPlayer";

export function HelpGuideDemoPlayer({
  variant,
}: {
  variant: "embedded" | "fullscreen";
}) {
  const { manifest: videoManifest, isLoading: isVideoManifestLoading } = useHelpDemoVideoManifest();
  const { manifest, isLoading, errorMessage, sceneAssetsById, warnings: manifestWarnings } = useNarrationAssetManifest();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatusMessage, setAudioStatusMessage] = useState("");
  const sceneDurationLookup = useMemo(
    () => Object.fromEntries(manifest.scenes.map((scene) => [scene.sceneId, scene.audioDurationMs || scene.durationSeconds * 1000])),
    [manifest.scenes],
  );
  const {
    containerRef,
    currentBeat,
    currentBeatIndex,
    currentScene,
    currentSceneIndex,
    completedDurationMs,
    isFullscreen,
    isPlaying,
    progressPercent,
    sceneDurationMs,
    totalDurationMs,
    goToBeat,
    goToScene,
    handleNext,
    handlePrevious,
    handleRestart,
    setIsPlaying,
    toggleFullscreen,
  } = useHelpGuideDemoPlayer({
    autoStart: variant === "fullscreen",
    sceneDurationLookup,
  });

  const currentAsset = currentScene ? sceneAssetsById[currentScene.id] ?? null : null;
  const sceneDurationLabel = useMemo(
    () => formatDuration(sceneDurationMs),
    [sceneDurationMs],
  );
  const totalDurationLabel = useMemo(
    () => formatDuration(totalDurationMs),
    [totalDurationMs],
  );
  const progressDurationLabel = useMemo(
    () => formatDuration(Math.min(totalDurationMs, completedDurationMs)),
    [completedDurationMs, totalDurationMs],
  );

  useEffect(() => {
    setAudioStatusMessage("");
  }, [currentScene?.id]);

  useEffect(() => {
    if (!audioRef.current) {
      return;
    }
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    if (isPlaying && currentAsset?.audioUrl && currentAsset.status === "ready") {
      audioRef.current.play().catch(() => {
        // The demo should keep running as a timed presentation even if browser audio autoplay is blocked.
      });
    }
  }, [currentAsset?.audioUrl, currentAsset?.status, currentScene?.id, isPlaying]);

  useEffect(() => {
    if (!audioRef.current || currentAsset?.status !== "ready") {
      return;
    }
    if (isPlaying) {
      audioRef.current.play().catch(() => {
        // The demo should keep running as a timed presentation even if browser audio autoplay is blocked.
      });
      return;
    }
    audioRef.current.pause();
  }, [currentAsset?.status, isPlaying]);

  if (videoManifest.presentation.status === "ready" && videoManifest.presentation.videoUrl) {
    return (
      <RecordedHelpGuideDemoPlayer
        variant={variant}
        presentation={videoManifest.presentation}
        warnings={videoManifest.warnings ?? []}
        isLoading={isVideoManifestLoading}
      />
    );
  }

  if (!currentScene || !currentBeat) {
    return null;
  }

  const shellClassName = variant === "fullscreen"
    ? "min-h-screen bg-[radial-gradient(circle_at_top,#143357_0%,#081321_42%,#04101b_100%)] text-white"
    : "space-y-6 rounded-[32px] border border-[color:var(--brand-border)] bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-6 shadow-[0_30px_80px_rgba(16,35,67,0.10)]";

  return (
    <div ref={containerRef} className={shellClassName}>
      <div className={variant === "fullscreen" ? "mx-auto flex min-h-screen max-w-[1440px] flex-col px-6 py-6" : ""}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>End-to-end demo</div>
            <h1 className={`mt-2 font-semibold ${variant === "fullscreen" ? "text-4xl md:text-5xl" : "text-2xl text-[color:var(--brand-ink)]"}`}>Master product presentation</h1>
            <p className={`mt-3 max-w-4xl text-sm leading-6 ${variant === "fullscreen" ? "text-slate-300" : "text-slate-600"}`}>
              Fullscreen mode runs the seeded cross-role story from intake through administration with timed scene beats, animated hotspots, and transcript-first narration.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {variant === "embedded" ? (
              <Link to="/help/demo/fullscreen" className="inline-flex items-center gap-2 rounded-full bg-[color:var(--brand-ink)] px-4 py-2 text-sm font-semibold text-white hover:bg-[color:var(--brand-ink)]">
                <Maximize2 className="h-4 w-4" />
                Open fullscreen demo
              </Link>
            ) : (
              <Link to="/help" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                Back to Help Center
              </Link>
            )}
            <button type="button" onClick={() => setIsPlaying((value) => !value)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "bg-white text-[color:var(--brand-ink)] hover:bg-slate-100" : "bg-[color:var(--brand-primary)] text-white hover:bg-[color:var(--brand-primary-dark)]"}`}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? "Pause demo" : currentSceneIndex === 0 && currentBeatIndex === 0 ? "Start demo" : "Resume demo"}
            </button>
            <button type="button" onClick={handleRestart} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}>
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>
            <button type="button" onClick={toggleFullscreen} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              {isFullscreen ? "Exit browser fullscreen" : "Use browser fullscreen"}
            </button>
          </div>
        </div>

        <div className={`mt-6 grid gap-4 ${variant === "fullscreen" ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
          <PlayerStat title="Scene" value={`${currentSceneIndex + 1} of ${HELP_DEMO_SCENES.length}`} variant={variant} />
          <PlayerStat title="Beat" value={`${currentBeatIndex + 1} of ${currentScene.beats.length}`} variant={variant} />
          <PlayerStat title="Actor" value={currentScene.actorLabel} variant={variant} />
          <PlayerStat title="Route" value={currentScene.routePath} variant={variant} />
          {variant === "fullscreen" ? <PlayerStat title="Progress" value={`${progressDurationLabel} / ${totalDurationLabel}`} variant={variant} /> : null}
        </div>

        <div className="mt-5">
          <Progress value={progressPercent} className={variant === "fullscreen" ? "bg-white/10 [&_[data-slot=progress-indicator]]:bg-cyan-300" : "bg-[color:var(--brand-surface)] [&_[data-slot=progress-indicator]]:bg-[color:var(--brand-primary)]"} />
        </div>

        <div className={`mt-6 grid gap-6 ${variant === "fullscreen" ? "flex-1 xl:grid-cols-[minmax(0,1.3fr)_24rem]" : "xl:grid-cols-[minmax(0,1fr)_20rem]"}`}>
          <div className="space-y-4">
            <DemoPreviewStage scene={currentScene} beat={currentBeat} variant={variant} />

            <div className={`rounded-[28px] border p-5 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-[linear-gradient(180deg,#fbfcff_0%,#ffffff_100%)]"}`}>
              <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Narration beat</div>
              <h2 className={`mt-3 text-xl font-semibold ${variant === "fullscreen" ? "text-white" : "text-[color:var(--brand-ink)]"}`}>{currentBeat.title}</h2>
              <p className={`mt-3 text-sm leading-7 ${variant === "fullscreen" ? "text-slate-200" : "text-slate-700"}`}>{currentBeat.body}</p>
              <div className={`mt-5 rounded-2xl px-4 py-3 text-sm ${variant === "fullscreen" ? "bg-white/10 text-slate-200" : "bg-[color:var(--brand-page-alt)] text-slate-600"}`}>
                <div className={`font-semibold ${variant === "fullscreen" ? "text-white" : "text-[color:var(--brand-ink)]"}`}>Voice and timing</div>
                <div className="mt-1">Provider: {currentAsset?.provider ?? manifest.defaultProvider ?? "kokoro"}</div>
                <div className="mt-1">Voice: {currentAsset?.voice ?? manifest.defaultVoice ?? "af_heart"}</div>
                <div className="mt-1">Scene timing: {sceneDurationLabel}</div>
                <div className="mt-1">Audio: {currentAsset?.audioUrl ?? "transcript-first fallback"}</div>
                <div className="mt-1">Transcript: {currentAsset?.transcriptUrl ?? "not available"}</div>
                {currentAsset?.modelId ? <div className="mt-1">Model: {currentAsset.modelId}</div> : null}
              </div>
              {errorMessage ? (
                <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${variant === "fullscreen" ? "border-amber-300/40 bg-amber-300/10 text-amber-100" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                  {errorMessage}
                </div>
              ) : null}
              {manifestWarnings.length ? (
                <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${variant === "fullscreen" ? "border-amber-300/40 bg-amber-300/10 text-amber-100" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                  {manifestWarnings[0]}
                </div>
              ) : null}
              {!isLoading && currentAsset?.status !== "ready" ? (
                <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${variant === "fullscreen" ? "border-cyan-300/30 bg-cyan-300/10 text-cyan-50" : "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-slate-700"}`}>
                  {currentAsset?.statusReason ?? "Audio for this scene is not generated yet. The demo will continue with beat-based transcript timing until offline Kokoro or Piper assets are prepared."}
                </div>
              ) : null}
              {currentAsset?.warnings?.length ? (
                <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${variant === "fullscreen" ? "border-amber-300/40 bg-amber-300/10 text-amber-100" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                  {currentAsset.warnings[0]}
                </div>
              ) : null}
              {audioStatusMessage ? (
                <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${variant === "fullscreen" ? "border-amber-300/40 bg-amber-300/10 text-amber-100" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                  {audioStatusMessage}
                </div>
              ) : null}
            </div>
          </div>

          <aside className="space-y-4">
            <div className={`rounded-[28px] border p-5 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-white"}`}>
              <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Scene rail</div>
              <div className="mt-4 space-y-3">
                {HELP_DEMO_SCENES.map((scene, sceneIndex) => (
                  <button key={scene.id} type="button" onClick={() => goToScene(sceneIndex)} className={`w-full rounded-3xl border px-4 py-4 text-left transition-colors ${sceneIndex === currentSceneIndex ? variant === "fullscreen" ? "border-cyan-300/50 bg-white/12 text-white" : "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-[color:var(--brand-ink)]" : variant === "fullscreen" ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10" : "border-transparent bg-[color:var(--brand-page-alt)] text-slate-700 hover:border-[color:var(--brand-border)]"}`}>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] opacity-80">Scene {sceneIndex + 1}</div>
                    <div className="mt-2 text-sm font-semibold">{scene.title}</div>
                    <div className="mt-1 text-sm leading-6 opacity-80">{scene.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className={`rounded-[28px] border p-5 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-white"}`}>
              <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Scene beats</div>
              <div className="mt-4 space-y-2">
                {currentScene.beats.map((beat, beatIndex) => (
                  <button key={beat.id} type="button" onClick={() => goToBeat(beatIndex)} className={`w-full rounded-2xl border px-4 py-3 text-left transition-colors ${beatIndex === currentBeatIndex ? variant === "fullscreen" ? "border-cyan-300/50 bg-white/12 text-white" : "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-[color:var(--brand-ink)]" : variant === "fullscreen" ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10" : "border-transparent bg-[color:var(--brand-page-alt)] text-slate-700 hover:border-[color:var(--brand-border)]"}`}>
                    <div className="text-sm font-semibold">{beat.title}</div>
                    <div className="mt-1 text-xs leading-5 opacity-80">{beat.body}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handlePrevious} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}>
                <SkipBack className="h-4 w-4" />
                Previous
              </button>
              <button type="button" onClick={handleNext} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}>
                Next
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={currentAsset?.audioUrl ?? undefined}
        preload="none"
        onEnded={() => setAudioStatusMessage("Scene audio finished. The timed demo will continue to the next beats using the current player state.")}
        onError={() => setAudioStatusMessage("Scene audio could not be played. The demo stayed in transcript-first mode for this scene.")}
      />
    </div>
  );
}

function PlayerStat({
  title,
  value,
  variant,
}: {
  title: string;
  value: string;
  variant: "embedded" | "fullscreen";
}) {
  return (
    <div className={`rounded-3xl border p-4 ${variant === "fullscreen" ? "border-white/10 bg-white/8 text-white backdrop-blur" : "border-[#e3ecf9] bg-[#fbfcff]"}`}>
      <div className={`text-xs font-semibold uppercase tracking-[0.12em] ${variant === "fullscreen" ? "text-slate-300" : "text-slate-500"}`}>{title}</div>
      <div className={`mt-2 text-sm font-semibold ${variant === "fullscreen" ? "text-white" : "text-[color:var(--brand-ink)]"}`}>{value}</div>
    </div>
  );
}

function formatDuration(durationMs: number) {
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
