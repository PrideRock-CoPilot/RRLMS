import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Captions, Clock3, Download, FolderUp, PauseCircle, PlayCircle, Plus, Save, Scissors, TimerReset, Volume2 } from "lucide-react";

import type { DemoStudioTranscriptCue, DemoStudioVideoAsset, DemoStudioVoiceSettings } from "./demoStudioTypes";

import {
  createCueId,
  defaultVoiceSettings,
  downloadTextFile,
  formatCueTimestamp,
  formatPlaybackTime,
  normalizeVoiceSettings,
  parseWebVtt,
  previewVoice,
} from "../../../lib/demoStudioTranscriptUtils";

type HelpGuideStudioTranscriptEditorProps = {
  videoAsset: DemoStudioVideoAsset | null;
};

export function HelpGuideStudioTranscriptEditor({ videoAsset }: HelpGuideStudioTranscriptEditorProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const vttInputRef = useRef<HTMLInputElement | null>(null);
  const projectInputRef = useRef<HTMLInputElement | null>(null);
  const [cues, setCues] = useState<DemoStudioTranscriptCue[]>([]);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<DemoStudioVoiceSettings>(defaultVoiceSettings);
  const [selectedCueId, setSelectedCueId] = useState<string>("");
  const [currentTimeLabel, setCurrentTimeLabel] = useState("0:00.000");
  const [statusMessage, setStatusMessage] = useState("Load or record a video, then add or import caption cues.");
  const hasSpeechSynthesis = typeof window !== "undefined" && "speechSynthesis" in window;

  const storageKey = useMemo(() => {
    const identity = videoAsset?.name || videoAsset?.sourceLabel || "default";
    return `rrlms.demo-studio.cues.${identity}`;
  }, [videoAsset?.name, videoAsset?.sourceLabel]);

  useEffect(() => {
    if (!videoAsset) {
      setCues([]);
      setVoiceSettings(defaultVoiceSettings);
      setSelectedCueId("");
      setStatusMessage("Load or record a video, then add or import caption cues.");
      return;
    }

    try {
      const stored = window.localStorage.getItem(storageKey);
      if (!stored) {
        setCues([]);
        setSelectedCueId("");
        setStatusMessage("Video loaded. Add cues manually or import an existing WebVTT/project file.");
        return;
      }

      const parsed = JSON.parse(stored) as { cues?: DemoStudioTranscriptCue[]; voiceSettings?: Partial<DemoStudioVoiceSettings> };
      const nextCues = Array.isArray(parsed.cues) ? parsed.cues : [];
      setCues(nextCues);
      setVoiceSettings(normalizeVoiceSettings(parsed.voiceSettings));
      setSelectedCueId(nextCues[0]?.id ?? "");
      setStatusMessage("Recovered locally saved cue timing and voice settings for this video.");
    } catch {
      setCues([]);
      setVoiceSettings(defaultVoiceSettings);
      setSelectedCueId("");
      setStatusMessage("Video loaded, but stored cue timing could not be restored. Start fresh or import a file.");
    }
  }, [storageKey, videoAsset]);

  useEffect(() => {
    if (!videoAsset) {
      return;
    }
    window.localStorage.setItem(storageKey, JSON.stringify({ cues, voiceSettings }));
  }, [cues, storageKey, videoAsset, voiceSettings]);

  useEffect(() => {
    if (!hasSpeechSynthesis) {
      return;
    }

    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const nextVoices = synth.getVoices();
      setAvailableVoices(nextVoices);
      if (!voiceSettings.voiceURI && nextVoices[0]?.voiceURI) {
        setVoiceSettings((existing) => ({
          ...existing,
          voiceURI: nextVoices[0].voiceURI,
        }));
      }
    };

    syncVoices();
    synth.addEventListener("voiceschanged", syncVoices);
    return () => {
      synth.removeEventListener("voiceschanged", syncVoices);
      synth.cancel();
    };
  }, [hasSpeechSynthesis, voiceSettings.voiceURI]);

  const selectedCue = useMemo(
    () => cues.find((cue) => cue.id === selectedCueId) ?? cues[0] ?? null,
    [cues, selectedCueId],
  );
  const selectedVoice = useMemo(
    () => availableVoices.find((voice) => voice.voiceURI === voiceSettings.voiceURI) ?? availableVoices[0] ?? null,
    [availableVoices, voiceSettings.voiceURI],
  );

  function handleAddCue() {
    const currentTimeMs = Math.max(0, Math.round((videoRef.current?.currentTime ?? 0) * 1000));
    const nextCue: DemoStudioTranscriptCue = {
      id: createCueId(),
      startMs: currentTimeMs,
      endMs: currentTimeMs + 3000,
      text: "",
    };
    setCues((existingCues) => [...existingCues, nextCue]);
    setSelectedCueId(nextCue.id);
    setStatusMessage("Cue added at the current playback position.");
  }

  function handleCueChange(cueId: string, field: "text" | "startMs" | "endMs", value: string | number) {
    setCues((existingCues) => existingCues.map((cue) => {
      if (cue.id !== cueId) {
        return cue;
      }
      if (field === "text") {
        return { ...cue, text: String(value) };
      }
      return { ...cue, [field]: Number(value) };
    }));
  }

  function handleSetCueBoundary(cueId: string, boundary: "startMs" | "endMs") {
    const currentTimeMs = Math.max(0, Math.round((videoRef.current?.currentTime ?? 0) * 1000));
    handleCueChange(cueId, boundary, currentTimeMs);
  }

  function handleJumpToCue(cue: DemoStudioTranscriptCue) {
    if (!videoRef.current) {
      return;
    }
    videoRef.current.currentTime = cue.startMs / 1000;
    void videoRef.current.play().catch(() => {
      // Browser may block autoplay — safe to ignore for cue navigation.
    });
    setSelectedCueId(cue.id);
  }

  function handleDeleteCue(cueId: string) {
    setCues((existingCues) => existingCues.filter((cue) => cue.id !== cueId));
    setSelectedCueId((existingId) => existingId === cueId ? "" : existingId);
    setStatusMessage("Cue removed from the local timing set.");
  }

  function handleVoiceSettingChange(field: keyof DemoStudioVoiceSettings, value: string | number) {
    setVoiceSettings((existing) => ({
      ...existing,
      [field]: field === "voiceURI" ? String(value) : Number(value),
    }));
  }

  function handlePreviewSelectedCue() {
    if (!selectedCue?.text.trim()) {
      setStatusMessage("Choose a cue with caption text before previewing the voice.");
      return;
    }
    previewVoice(selectedCue.text, selectedVoice, voiceSettings);
    setStatusMessage("Previewing the selected cue with the current voice settings.");
  }

  function handlePreviewAllCues() {
    const combinedText = cues
      .slice()
      .sort((left, right) => left.startMs - right.startMs)
      .map((cue) => cue.text.trim())
      .filter(Boolean)
      .join(" ");

    if (!combinedText) {
      setStatusMessage("Add cue text before previewing the full narration.");
      return;
    }

    previewVoice(combinedText, selectedVoice, voiceSettings);
    setStatusMessage("Previewing the combined cue narration with the current voice settings.");
  }

  function handleStopVoicePreview() {
    if (!hasSpeechSynthesis) {
      return;
    }
    window.speechSynthesis.cancel();
    setStatusMessage("Stopped the browser voice preview.");
  }

  function handleExportVtt() {
    const sortedCues = [...cues].sort((left, right) => left.startMs - right.startMs);
    const vtt = [
      "WEBVTT",
      "",
      ...sortedCues.flatMap((cue) => [
        `${formatCueTimestamp(cue.startMs)} --> ${formatCueTimestamp(cue.endMs)}`,
        cue.text.trim() || "[Add caption text]",
        "",
      ]),
    ].join("\n");

    downloadTextFile(vtt, "master-demo-captions.local.vtt", "text/vtt;charset=utf-8");
    setStatusMessage("Exported local WebVTT captions.");
  }

  function handleExportTranscript() {
    const transcript = cues
      .slice()
      .sort((left, right) => left.startMs - right.startMs)
      .map((cue) => `${formatCueTimestamp(cue.startMs)} ${cue.text.trim()}`)
      .join("\n");
    downloadTextFile(`${transcript}\n`, "master-demo-timed-transcript.local.txt", "text/plain;charset=utf-8");
    setStatusMessage("Exported local timed transcript.");
  }

  function handleExportProject() {
    if (!videoAsset) {
      return;
    }
    const project = {
      version: 1,
      savedAt: new Date().toISOString(),
      video: {
        name: videoAsset.name,
        sourceLabel: videoAsset.sourceLabel,
        mimeType: videoAsset.mimeType,
      },
      voiceSettings,
      cues,
    };
    downloadTextFile(JSON.stringify(project, null, 2), "master-demo-cues.local.json", "application/json;charset=utf-8");
    setStatusMessage("Exported local timing project JSON.");
  }

  async function handleImportVtt(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const text = await file.text();
    const importedCues = parseWebVtt(text);
    setCues(importedCues);
    setSelectedCueId(importedCues[0]?.id ?? "");
    setStatusMessage(`Imported ${importedCues.length} cue(s) from WebVTT.`);
    event.currentTarget.value = "";
  }

  async function handleImportProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { cues?: DemoStudioTranscriptCue[]; voiceSettings?: Partial<DemoStudioVoiceSettings> };
      const importedCues = Array.isArray(parsed.cues) ? parsed.cues : [];
      setCues(importedCues);
      setVoiceSettings(normalizeVoiceSettings(parsed.voiceSettings));
      setSelectedCueId(importedCues[0]?.id ?? "");
      setStatusMessage(`Imported ${importedCues.length} cue(s) and voice settings from a local timing project.`);
    } catch {
      setStatusMessage("The selected project file could not be parsed.");
    }
    event.currentTarget.value = "";
  }

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Timed transcript editor</div>
          <div className="mt-2 text-sm leading-6 text-slate-300">Load a live recording, place cues against the timeline, then export or re-import WebVTT and local timing projects for later narration generation.</div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-slate-100">
          <Clock3 className="h-3.5 w-3.5" />
          {currentTimeLabel}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => vttInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
          <FolderUp className="h-4 w-4" />
          Import WebVTT
        </button>
        <button type="button" onClick={() => projectInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
          <FolderUp className="h-4 w-4" />
          Import timing project
        </button>
        <button type="button" onClick={handleExportProject} disabled={!cues.length} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <Save className="h-4 w-4" />
          Export timing project
        </button>
      </div>

      <input ref={vttInputRef} type="file" accept=".vtt,text/vtt" onChange={handleImportVtt} className="hidden" title="Import a WebVTT caption file" />
      <input ref={projectInputRef} type="file" accept=".json,application/json" onChange={handleImportProject} className="hidden" title="Import a local timing project file" />

      <div className="mt-4 rounded-[24px] border border-white/10 bg-[#06111d] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Voice preview</div>
            <div className="mt-2 text-sm leading-6 text-slate-300">Adjust browser narration preview before you regenerate a formal voice track. These settings also save with the local timing project so operators can revisit the same voice profile later.</div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-slate-100">
            <Volume2 className="h-3.5 w-3.5" />
            {selectedVoice ? `${selectedVoice.name}${selectedVoice.lang ? ` (${selectedVoice.lang})` : ""}` : hasSpeechSynthesis ? "Choose a browser voice" : "Browser voice preview unavailable"}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Voice
            <select
              value={selectedVoice?.voiceURI ?? voiceSettings.voiceURI}
              onChange={(event) => handleVoiceSettingChange("voiceURI", event.target.value)}
              disabled={!hasSpeechSynthesis || !availableVoices.length}
              className="w-full rounded-xl border border-white/15 bg-[#081726] px-3 py-3 text-sm font-medium normal-case tracking-normal text-slate-100 outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {availableVoices.length ? availableVoices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} {voice.lang ? `(${voice.lang})` : ""}
                </option>
              )) : (
                <option value="">Browser voices unavailable</option>
              )}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
              Rate
              <input type="range" min="0.5" max="2" step="0.1" value={voiceSettings.rate} onChange={(event) => handleVoiceSettingChange("rate", event.target.value)} className="w-full" />
              <div className="text-sm font-medium normal-case tracking-normal text-slate-100">{voiceSettings.rate.toFixed(1)}x</div>
            </label>
            <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
              Pitch
              <input type="range" min="0" max="2" step="0.1" value={voiceSettings.pitch} onChange={(event) => handleVoiceSettingChange("pitch", event.target.value)} className="w-full" />
              <div className="text-sm font-medium normal-case tracking-normal text-slate-100">{voiceSettings.pitch.toFixed(1)}</div>
            </label>
            <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
              Volume
              <input type="range" min="0" max="1" step="0.05" value={voiceSettings.volume} onChange={(event) => handleVoiceSettingChange("volume", event.target.value)} className="w-full" />
              <div className="text-sm font-medium normal-case tracking-normal text-slate-100">{Math.round(voiceSettings.volume * 100)}%</div>
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={handlePreviewSelectedCue} disabled={!hasSpeechSynthesis || !selectedCue?.text.trim()} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60">
            <PlayCircle className="h-4 w-4" />
            Preview selected cue
          </button>
          <button type="button" onClick={handlePreviewAllCues} disabled={!hasSpeechSynthesis || !cues.some((cue) => cue.text.trim())} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
            <PlayCircle className="h-4 w-4" />
            Preview all cues
          </button>
          <button type="button" onClick={handleStopVoicePreview} disabled={!hasSpeechSynthesis} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
            <PauseCircle className="h-4 w-4" />
            Stop voice preview
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm leading-6 text-slate-200">{statusMessage}</div>

      {videoAsset ? (
        <div className="mt-4 space-y-4">
          <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#06111d] p-3">
            <video ref={videoRef} src={videoAsset.url} controls className="aspect-video w-full rounded-[18px] bg-black" onTimeUpdate={(event) => setCurrentTimeLabel(formatPlaybackTime(event.currentTarget.currentTime))} />
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleAddCue} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100">
              <Plus className="h-4 w-4" />
              Add cue at current time
            </button>
            <button type="button" onClick={handleExportVtt} disabled={!cues.length} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
              <Captions className="h-4 w-4" />
              Export WebVTT
            </button>
            <button type="button" onClick={handleExportTranscript} disabled={!cues.length} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
              <Download className="h-4 w-4" />
              Export timed transcript
            </button>
          </div>

          <div className="space-y-3">
            {cues.length ? cues.map((cue, cueIndex) => (
              <div key={cue.id} className={`rounded-2xl border px-4 py-4 ${cue.id === selectedCue?.id ? "border-cyan-300/50 bg-white/12" : "border-white/10 bg-white/5"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onClick={() => handleJumpToCue(cue)} className="text-left">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">Cue {cueIndex + 1}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{formatCueTimestamp(cue.startMs)} to {formatCueTimestamp(cue.endMs)}</div>
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleSetCueBoundary(cue.id, "startMs")} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">
                      <TimerReset className="h-3.5 w-3.5" />
                      Set start
                    </button>
                    <button type="button" onClick={() => handleSetCueBoundary(cue.id, "endMs")} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">
                      <Scissors className="h-3.5 w-3.5" />
                      Set end
                    </button>
                    <button type="button" onClick={() => handleDeleteCue(cue.id)} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-[9rem_9rem_minmax(0,1fr)]">
                  <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
                    Start ms
                    <input type="number" value={cue.startMs} onChange={(event) => handleCueChange(cue.id, "startMs", Number(event.target.value))} className="w-full rounded-xl border border-white/15 bg-[#06111d] px-3 py-2 text-sm font-medium normal-case tracking-normal text-slate-100 outline-none" />
                  </label>
                  <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
                    End ms
                    <input type="number" value={cue.endMs} onChange={(event) => handleCueChange(cue.id, "endMs", Number(event.target.value))} className="w-full rounded-xl border border-white/15 bg-[#06111d] px-3 py-2 text-sm font-medium normal-case tracking-normal text-slate-100 outline-none" />
                  </label>
                  <label className="space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
                    Caption text
                    <textarea value={cue.text} onChange={(event) => handleCueChange(cue.id, "text", event.target.value)} rows={3} className="min-h-[5rem] w-full rounded-xl border border-white/15 bg-[#06111d] px-3 py-2 text-sm font-medium normal-case tracking-normal text-slate-100 outline-none" placeholder="Write the caption or narration segment for this cue." />
                  </label>
                </div>
              </div>
            )) : (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-4 py-6 text-sm leading-6 text-slate-300">Add cues while reviewing the recorded video. Each cue captures its own timing and text so you can export caption timing after the live demo is done.</div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-white/5 px-4 py-6 text-sm leading-6 text-slate-300">Record or import a local video first. Once a video is loaded, this panel will let you bind caption text to exact timestamps and export a caption-ready file.</div>
      )}
    </div>
  );
}

