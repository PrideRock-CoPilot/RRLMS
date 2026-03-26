export type DemoStudioVideoAsset = {
  name: string;
  url: string;
  mimeType: string;
  sourceLabel: string;
};

export type DemoStudioTranscriptCue = {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
};

export type DemoStudioVoiceSettings = {
  voiceURI: string;
  rate: number;
  pitch: number;
  volume: number;
};