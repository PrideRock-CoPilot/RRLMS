import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";

import type { HelpDemoVideoPresentation } from "../helpGuideTypes";

type RecordedHelpGuideDemoPlayerProps = {
  variant: "embedded" | "fullscreen";
  presentation: HelpDemoVideoPresentation;
  warnings: string[];
  isLoading: boolean;
};

export function RecordedHelpGuideDemoPlayer({
  variant,
  presentation,
  warnings,
  isLoading,
}: RecordedHelpGuideDemoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [showTranscript, setShowTranscript] = useState(variant === "embedded");
  const [transcriptText, setTranscriptText] = useState("");
  const [transcriptErrorMessage, setTranscriptErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    if (!presentation.transcriptUrl) {
      setTranscriptText("");
      setTranscriptErrorMessage("Transcript is not available for this presentation.");
      return () => {
        isActive = false;
      };
    }

    fetch(presentation.transcriptUrl, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load transcript (${response.status}).`);
        }
        return response.text();
      })
      .then((value) => {
        if (!isActive) {
          return;
        }
        setTranscriptText(value);
        setTranscriptErrorMessage("");
      })
      .catch((error) => {
        if (!isActive) {
          return;
        }
        setTranscriptText("");
        setTranscriptErrorMessage(error instanceof Error ? error.message : "Unable to load transcript.");
      });

    return () => {
      isActive = false;
    };
  }, [presentation.transcriptUrl]);

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }
    const { textTracks } = videoRef.current;
    for (let index = 0; index < textTracks.length; index += 1) {
      textTracks[index].mode = captionsEnabled ? "showing" : "hidden";
    }
  }, [captionsEnabled, presentation.captions]);

  const durationLabel = useMemo(
    () => formatDuration(presentation.durationSeconds),
    [presentation.durationSeconds],
  );
  const shellClassName = variant === "fullscreen"
    ? "min-h-screen bg-[radial-gradient(circle_at_top,#143357_0%,#081321_42%,#04101b_100%)] text-white"
    : "space-y-6 rounded-[32px] border border-[color:var(--brand-border)] bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-6 shadow-[0_30px_80px_rgba(16,35,67,0.10)]";
  const transcriptStatusMessage = transcriptText
    ? `${transcriptText.split(/\r?\n/).filter(Boolean).length} transcript lines available.`
    : transcriptErrorMessage || (isLoading ? "Loading transcript..." : "Transcript will appear when the presentation manifest is ready.");

  return (
    <div className={shellClassName}>
      <div className={variant === "fullscreen" ? "mx-auto flex min-h-screen max-w-[1440px] flex-col px-6 py-6" : ""}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>End-to-end demo</div>
            <h1 className={`mt-2 font-semibold ${variant === "fullscreen" ? "text-4xl md:text-5xl" : "text-2xl text-[color:var(--brand-ink)]"}`}>{presentation.title}</h1>
            <p className={`mt-3 max-w-4xl text-sm leading-6 ${variant === "fullscreen" ? "text-slate-300" : "text-slate-600"}`}>
              {presentation.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {variant === "embedded" ? (
              <Link to="/help/demo/fullscreen" className="inline-flex items-center gap-2 rounded-full bg-[color:var(--brand-ink)] px-4 py-2 text-sm font-semibold text-white hover:bg-[color:var(--brand-ink)]">
                Open fullscreen demo
              </Link>
            ) : (
              <Link to="/help" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
                Back to Help Center
              </Link>
            )}
            <button
              type="button"
              data-testid="help-demo-captions-toggle"
              onClick={() => setCaptionsEnabled((value) => !value)}
              disabled={!presentation.captions.length}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}
            >
              {captionsEnabled ? "Hide closed captions" : "Show closed captions"}
            </button>
            <button
              type="button"
              data-testid="help-demo-transcript-toggle"
              onClick={() => setShowTranscript((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${variant === "fullscreen" ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"}`}
            >
              {showTranscript ? "Hide transcript" : "Show transcript"}
            </button>
          </div>
        </div>

        <div className={`mt-6 grid gap-6 ${variant === "fullscreen" ? "flex-1 xl:grid-cols-[minmax(0,1.35fr)_24rem]" : "xl:grid-cols-[minmax(0,1.15fr)_22rem]"}`}>
          <div className="space-y-4">
            <div className={`rounded-[28px] border p-4 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-white"}`}>
              <div className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Recorded presentation</div>
              <video
                ref={videoRef}
                data-testid="help-demo-video-player"
                className={`aspect-video w-full rounded-[24px] border object-cover ${variant === "fullscreen" ? "border-white/10 bg-[#020814]" : "border-[color:var(--brand-border)] bg-[#04101b]"}`}
                src={presentation.videoUrl ?? undefined}
                poster={presentation.posterUrl ?? undefined}
                controls
                playsInline
                preload="metadata"
              >
                {presentation.captions.map((caption) => (
                  <track
                    key={`${caption.srclang}-${caption.src}`}
                    kind={caption.kind}
                    label={caption.label}
                    srcLang={caption.srclang}
                    src={caption.src}
                    default={caption.default}
                  />
                ))}
              </video>
            </div>

            {showTranscript ? (
              <div className={`rounded-[28px] border p-5 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-[linear-gradient(180deg,#fbfcff_0%,#ffffff_100%)]"}`}>
                <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Transcript</div>
                <p className={`mt-3 text-sm leading-6 ${variant === "fullscreen" ? "text-slate-300" : "text-slate-600"}`}>{transcriptStatusMessage}</p>
                <div className={`mt-4 max-h-[24rem] overflow-y-auto rounded-3xl border px-4 py-4 text-sm leading-7 ${variant === "fullscreen" ? "border-white/10 bg-[#06182a] text-slate-100" : "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-slate-700"}`}>
                  {transcriptText || transcriptErrorMessage || "Transcript is loading."}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="space-y-4">
            <div className={`rounded-[28px] border p-5 ${variant === "fullscreen" ? "border-white/10 bg-white/8 backdrop-blur" : "border-[color:var(--brand-border)] bg-white"}`}>
              <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${variant === "fullscreen" ? "text-cyan-200" : "text-[color:var(--brand-primary)]"}`}>Playback details</div>
              <div className="mt-4 space-y-3 text-sm leading-6">
                <InfoRow label="Runtime" value={durationLabel} variant={variant} />
                <InfoRow label="Video" value={presentation.videoUrl ?? "Not generated"} variant={variant} />
                <InfoRow label="Captions" value={presentation.captions.length ? `${presentation.captions[0].label} (${presentation.captions[0].srclang})` : "Not available"} variant={variant} />
                <InfoRow label="Transcript" value={presentation.transcriptUrl || "Not available"} variant={variant} />
                <InfoRow label="Source" value={presentation.sourceDocumentPath} variant={variant} />
              </div>
            </div>

            {presentation.statusReason ? (
              <NoticePanel variant={variant} tone="info">
                {presentation.statusReason}
              </NoticePanel>
            ) : null}

            {warnings[0] ? (
              <NoticePanel variant={variant} tone="warning">
                {warnings[0]}
              </NoticePanel>
            ) : null}

            {presentation.warnings?.[0] ? (
              <NoticePanel variant={variant} tone="warning">
                {presentation.warnings[0]}
              </NoticePanel>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, variant }: { label: string; value: string; variant: "embedded" | "fullscreen" }) {
  return (
    <div className={`rounded-2xl px-4 py-3 ${variant === "fullscreen" ? "bg-white/8 text-slate-200" : "bg-[color:var(--brand-page-alt)] text-slate-700"}`}>
      <div className={`text-xs font-semibold uppercase tracking-[0.12em] ${variant === "fullscreen" ? "text-slate-300" : "text-slate-500"}`}>{label}</div>
      <div className={`mt-1 break-all text-sm font-semibold ${variant === "fullscreen" ? "text-white" : "text-[color:var(--brand-ink)]"}`}>{value}</div>
    </div>
  );
}

function NoticePanel({ children, tone, variant }: { children: string; tone: "info" | "warning"; variant: "embedded" | "fullscreen" }) {
  const className = tone === "warning"
    ? variant === "fullscreen"
      ? "border-amber-300/40 bg-amber-300/10 text-amber-100"
      : "border-amber-200 bg-amber-50 text-amber-900"
    : variant === "fullscreen"
      ? "border-cyan-300/30 bg-cyan-300/10 text-cyan-50"
      : "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-slate-700";

  return (
    <div className={`rounded-[28px] border px-4 py-4 text-sm leading-6 ${className}`}>
      {children}
    </div>
  );
}

function formatDuration(durationSeconds: number) {
  const totalSeconds = Math.max(0, Math.round(durationSeconds));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}