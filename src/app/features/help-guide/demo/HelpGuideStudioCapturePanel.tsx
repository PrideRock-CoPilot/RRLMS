import type { ChangeEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { CircleStop, FolderUp, MonitorPlay, Radio, Trash2 } from "lucide-react";

import type { DemoStudioVideoAsset } from "./demoStudioTypes";

type HelpGuideStudioCapturePanelProps = {
  videoAsset: DemoStudioVideoAsset | null;
  onVideoAssetChange: (asset: DemoStudioVideoAsset | null) => void;
  title?: string;
  description?: string;
  captureSurfaceHref?: string | null;
  captureSurfaceLabel?: string;
};

export function HelpGuideStudioCapturePanel({
  videoAsset,
  onVideoAssetChange,
  title = "Screen recording",
  description = "Capture a live demo from the local app, or import an existing recording to add captions and transcript timing later.",
  captureSurfaceHref = "/studio/help-demo/capture?presentation=1",
  captureSurfaceLabel = "Open clean capture surface",
}: HelpGuideStudioCapturePanelProps) {
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Start a recording and the browser will open a picker similar to Teams so you can choose a browser tab, app window, or full screen.");

  useEffect(() => {
    return () => {
      recorderRef.current?.stop?.();
      stopStream(streamRef.current);
    };
  }, []);

  async function handleStartRecording() {
    if (!("mediaDevices" in navigator) || !("getDisplayMedia" in navigator.mediaDevices)) {
      setStatusMessage("This browser does not support screen recording. Use a Chromium-based browser locally.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          frameRate: 30,
        },
        audio: true,
      });
      const mimeType = getBestRecordingMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const recordedBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "video/webm",
        });
        const objectUrl = window.URL.createObjectURL(recordedBlob);
        onVideoAssetChange({
          name: `rrlms-demo-${new Date().toISOString().replaceAll(":", "-")}.webm`,
          url: objectUrl,
          mimeType: recordedBlob.type || "video/webm",
          sourceLabel: "Recorded in studio",
        });
        setStatusMessage("Recording saved locally. Review the video below, then add timed cues or export a WebVTT file.");
        setIsRecording(false);
        stopStream(streamRef.current);
        streamRef.current = null;
        recorderRef.current = null;
        chunksRef.current = [];
      };

      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      });

      recorder.start(1000);
      setIsRecording(true);
      setStatusMessage("Recording in progress. Switch to the app tab or capture route, then stop when the walkthrough is done.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Unable to start screen recording.");
    }
  }

  function handleStopRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      return;
    }
    recorder.stop();
  }

  function handleImportedVideo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const objectUrl = window.URL.createObjectURL(file);
    onVideoAssetChange({
      name: file.name,
      url: objectUrl,
      mimeType: file.type || "video/mp4",
      sourceLabel: "Imported local file",
    });
    setStatusMessage("Imported local video. You can now set cue timing and export captions tied to the recording.");
    event.currentTarget.value = "";
  }

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">{title}</div>
          <div className="mt-2 text-sm leading-6 text-slate-300">{description}</div>
        </div>
        {captureSurfaceHref ? (
          <a href={captureSurfaceHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
            <MonitorPlay className="h-4 w-4" />
            {captureSurfaceLabel}
          </a>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/8 px-4 py-3 text-sm leading-6 text-slate-200">
          <div className="font-semibold text-white">Browser tab</div>
          <div className="mt-1">Choose a tab when you want to narrate a browser workflow or a web-based prototype.</div>
        </div>
        <div className="rounded-2xl bg-white/8 px-4 py-3 text-sm leading-6 text-slate-200">
          <div className="font-semibold text-white">Application window</div>
          <div className="mt-1">Choose an app window to record a desktop tool, local document, or live operator walkthrough.</div>
        </div>
        <div className="rounded-2xl bg-white/8 px-4 py-3 text-sm leading-6 text-slate-200">
          <div className="font-semibold text-white">Entire screen</div>
          <div className="mt-1">Choose the full screen when the story moves across multiple windows and you need a broader recording canvas.</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={handleStartRecording} disabled={isRecording} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60">
          <Radio className="h-4 w-4" />
          {isRecording ? "Recording" : "Start screen recording"}
        </button>
        <button type="button" onClick={handleStopRecording} disabled={!isRecording} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <CircleStop className="h-4 w-4" />
          Stop recording
        </button>
        <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
          <FolderUp className="h-4 w-4" />
          Import recorded video
        </button>
        <button type="button" onClick={() => onVideoAssetChange(null)} disabled={!videoAsset} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <Trash2 className="h-4 w-4" />
          Clear video
        </button>
        <input ref={fileInputRef} type="file" accept="video/*" onChange={handleImportedVideo} className="hidden" title="Import a locally recorded demo video" />
      </div>

      <div className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm leading-6 text-slate-200">{statusMessage}</div>

      {videoAsset ? (
        <div className="mt-4 rounded-2xl bg-[#06111d] px-4 py-4 text-sm text-slate-100">
          <div className="font-semibold text-white">Loaded video</div>
          <div className="mt-2">{videoAsset.name}</div>
          <div className="mt-1 text-xs uppercase tracking-[0.14em] text-cyan-200">{videoAsset.sourceLabel}</div>
        </div>
      ) : null}
    </div>
  );
}

function getBestRecordingMimeType() {
  const options = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return options.find((option) => MediaRecorder.isTypeSupported(option)) ?? "";
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}