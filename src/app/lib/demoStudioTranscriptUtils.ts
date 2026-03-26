import type { DemoStudioTranscriptCue, DemoStudioVoiceSettings } from "../features/help-guide/demo/demoStudioTypes";

export const defaultVoiceSettings: DemoStudioVoiceSettings = {
  voiceURI: "",
  rate: 1,
  pitch: 1,
  volume: 1,
};

export function createCueId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `cue-${Date.now()}-${Math.round(Math.random() * 10_000)}`;
}

export function formatPlaybackTime(seconds: number) {
  return formatCueTimestamp(Math.round(seconds * 1000));
}

export function formatCueTimestamp(valueMs: number) {
  const clamped = Math.max(0, valueMs);
  const hours = Math.floor(clamped / 3_600_000);
  const minutes = Math.floor((clamped % 3_600_000) / 60_000);
  const seconds = Math.floor((clamped % 60_000) / 1000);
  const milliseconds = clamped % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
}

export function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}

export function parseWebVtt(content: string) {
  const normalized = content.replace(/^WEBVTT\s*/i, "").trim();
  if (!normalized) {
    return [];
  }

  const blocks = normalized.split(/\r?\n\r?\n/).map((block) => block.trim()).filter(Boolean);
  const cues: DemoStudioTranscriptCue[] = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) {
      continue;
    }

    const timingLine = lines.find((line) => line.includes("-->"));
    if (!timingLine) {
      continue;
    }

    const [startText, endText] = timingLine.split("-->").map((part) => part.trim());
    const textLines = lines.slice(lines.indexOf(timingLine) + 1);
    cues.push({
      id: createCueId(),
      startMs: parseCueTimestamp(startText),
      endMs: parseCueTimestamp(endText),
      text: textLines.join(" ").trim(),
    });
  }

  return cues;
}

export function parseCueTimestamp(value: string) {
  const normalized = value.replace(",", ".");
  const match = normalized.match(/^(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})$/);
  if (!match) {
    return 0;
  }
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const milliseconds = Number(match[4] ?? 0);
  return (((hours * 60) + minutes) * 60 + seconds) * 1000 + milliseconds;
}

export function normalizeVoiceSettings(value: Partial<DemoStudioVoiceSettings> | undefined): DemoStudioVoiceSettings {
  return {
    voiceURI: typeof value?.voiceURI === "string" ? value.voiceURI : "",
    rate: typeof value?.rate === "number" ? value.rate : 1,
    pitch: typeof value?.pitch === "number" ? value.pitch : 1,
    volume: typeof value?.volume === "number" ? value.volume : 1,
  };
}

export function previewVoice(text: string, voice: SpeechSynthesisVoice | null, settings: DemoStudioVoiceSettings) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = settings.rate;
  utterance.pitch = settings.pitch;
  utterance.volume = settings.volume;
  if (voice) {
    utterance.voice = voice;
  }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
