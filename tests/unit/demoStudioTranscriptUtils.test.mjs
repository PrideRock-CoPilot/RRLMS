import assert from "node:assert/strict";
import test from "node:test";

import { loadTsModule } from "./loadTsModule.mjs";

const {
  createCueId,
  downloadTextFile,
  formatCueTimestamp,
  formatPlaybackTime,
  normalizeVoiceSettings,
  parseCueTimestamp,
  parseWebVtt,
  previewVoice,
} = await loadTsModule("src/app/lib/demoStudioTranscriptUtils.ts");

function setCrypto(value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    enumerable: true,
    value,
  });
  return descriptor;
}

function restoreCrypto(descriptor) {
  if (descriptor) {
    Object.defineProperty(globalThis, "crypto", descriptor);
  } else {
    delete globalThis.crypto;
  }
}

test("parseCueTimestamp handles hours, minutes, seconds, and milliseconds", () => {
  assert.strictEqual(parseCueTimestamp("01:02:03.004"), 3_723_004);
  assert.strictEqual(parseCueTimestamp("02:03.005"), 123_005);
  assert.strictEqual(parseCueTimestamp("invalid"), 0);
});

test("formatCueTimestamp and formatPlaybackTime produce padded strings", () => {
  assert.strictEqual(formatCueTimestamp(0), "00:00:00.000");
  assert.strictEqual(formatCueTimestamp(3_723_004), "01:02:03.004");
  assert.strictEqual(formatPlaybackTime(1.234), "00:00:01.234");
});

test("parseWebVtt returns parsed cues and respects text ordering", () => {
  const sample = `WEBVTT

00:00.000 --> 00:01.000
First cue line

00:01.000 --> 00:02.500
Second line 1
Second line 2`;
  const cues = parseWebVtt(sample);
  assert.strictEqual(cues.length, 2);
  assert.strictEqual(cues[0].startMs, 0);
  assert.strictEqual(cues[0].endMs, 1_000);
  assert.strictEqual(cues[0].text, "First cue line");
  assert.strictEqual(cues[1].startMs, 1_000);
  assert.strictEqual(cues[1].endMs, 2_500);
  assert.strictEqual(cues[1].text, "Second line 1 Second line 2");
  assert.strictEqual(parseWebVtt("WEBVTT").length, 0);
});

test("normalizeVoiceSettings fills missing values", () => {
  assert.deepStrictEqual(normalizeVoiceSettings({ rate: 1.5, voiceURI: "voice:demo" }), {
    voiceURI: "voice:demo",
    rate: 1.5,
    pitch: 1,
    volume: 1,
  });
  assert.deepStrictEqual(normalizeVoiceSettings(undefined), {
    voiceURI: "",
    rate: 1,
    pitch: 1,
    volume: 1,
  });
});

test("createCueId uses crypto.randomUUID when available", () => {
  const originalCrypto = setCrypto({ randomUUID: () => "uuid-1" });
  try {
    assert.strictEqual(createCueId(), "uuid-1");
  } finally {
    restoreCrypto(originalCrypto);
  }
});

test("createCueId falls back when crypto.randomUUID is unavailable", () => {
  const originalCrypto = setCrypto({ randomUUID: null });
  const originalDateNow = Date.now;
  const originalRandom = Math.random;
  try {
    Date.now = () => 123_456;
    Math.random = () => 0.5;
    assert.strictEqual(createCueId(), "cue-123456-5000");
  } finally {
    restoreCrypto(originalCrypto);
    Date.now = originalDateNow;
    Math.random = originalRandom;
  }
});

test("downloadTextFile orchestrates a blob download", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalBlob = globalThis.Blob;
  let clicked = false;
  let removed = false;
  let revokedUrl = "";
  try {
    class MockBlob {
      constructor(parts, options) {
        this.parts = parts;
        this.options = options;
      }
    }
    globalThis.Blob = MockBlob;
    const objectUrl = "blob://download";
    globalThis.window = {
      URL: {
        createObjectURL: (blob) => {
          assert.ok(blob instanceof MockBlob);
          return objectUrl;
        },
        revokeObjectURL: (value) => {
          revokedUrl = value;
        },
      },
    };
    const fakeLink = {
      href: "",
      download: "",
      click: () => {
        clicked = true;
      },
      remove: () => {
        removed = true;
      },
    };
    const appended = [];
    globalThis.document = {
      createElement: (tag) => {
        assert.strictEqual(tag, "a");
        return fakeLink;
      },
      body: {
        appendChild: (child) => appended.push(child),
      },
    };

    downloadTextFile("hello", "captions.vtt", "text/vtt;charset=utf-8");
    assert.strictEqual(fakeLink.href, objectUrl);
    assert.strictEqual(fakeLink.download, "captions.vtt");
    assert.strictEqual(appended[0], fakeLink);
    assert.ok(clicked);
    assert.ok(removed);
    assert.strictEqual(revokedUrl, objectUrl);
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.Blob = originalBlob;
  }
});

test("previewVoice configures speech synthesis and respects voice settings", () => {
  const originalWindow = globalThis.window;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  let cancelled = false;
  const spoken = [];
  try {
    class MockUtterance {
      constructor(value) {
        this.text = value;
        this.rate = 0;
        this.pitch = 0;
        this.volume = 0;
        this.voice = null;
      }
    }
    globalThis.SpeechSynthesisUtterance = MockUtterance;
    globalThis.window = {
      speechSynthesis: {
        cancel: () => {
          cancelled = true;
        },
        speak: (utterance) => {
          spoken.push(utterance);
        },
      },
    };

    const voice = { voiceURI: "voice:speaker" };
    previewVoice("hi there", voice, { voiceURI: "", rate: 1.2, pitch: 1.3, volume: 0.7 });
    assert.ok(cancelled);
    assert.strictEqual(spoken.length, 1);
    const utterance = spoken[0];
    assert.strictEqual(utterance.text, "hi there");
    assert.strictEqual(utterance.rate, 1.2);
    assert.strictEqual(utterance.pitch, 1.3);
    assert.strictEqual(utterance.volume, 0.7);
    assert.strictEqual(utterance.voice, voice);
  } finally {
    globalThis.window = originalWindow;
    globalThis.SpeechSynthesisUtterance = originalUtterance;
  }
});

test("previewVoice returns early when speech synthesis is unavailable", () => {
  const originalWindow = globalThis.window;
  globalThis.window = undefined;
  try {
    assert.doesNotThrow(() => previewVoice("text", null, { voiceURI: "", rate: 1, pitch: 1, volume: 1 }));
  } finally {
    globalThis.window = originalWindow;
  }
});
