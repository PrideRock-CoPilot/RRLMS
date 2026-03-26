import type { ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Download, Eraser, ImageUp, PenLine, ScanSearch } from "lucide-react";

import type { DemoStudioVideoAsset } from "./demoStudioTypes";

type HelpGuideStudioMarkupPanelProps = {
  videoAsset: DemoStudioVideoAsset | null;
};

export function HelpGuideStudioMarkupPanel({ videoAsset }: HelpGuideStudioMarkupPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [baseImageUrl, setBaseImageUrl] = useState("");
  const [frameCaptureSeconds, setFrameCaptureSeconds] = useState(0);
  const [videoDurationSeconds, setVideoDurationSeconds] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState("#ef4444");
  const [brushSize, setBrushSize] = useState(4);

  useEffect(() => {
    if (!videoAsset) {
      setVideoDurationSeconds(0);
      setFrameCaptureSeconds(0);
      return;
    }

    const video = document.createElement("video");
    video.src = videoAsset.url;
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      setVideoDurationSeconds(video.duration || 0);
      setFrameCaptureSeconds(0);
    };
  }, [videoAsset]);

  useEffect(() => {
    if (!baseImageUrl || !canvasRef.current) {
      return;
    }

    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) {
        return;
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      context.lineCap = "round";
      context.lineJoin = "round";
    };
    image.src = baseImageUrl;
  }, [baseImageUrl]);

  async function handleCaptureFrame() {
    if (!videoAsset) {
      return;
    }
    const video = document.createElement("video");
    video.src = videoAsset.url;
    video.preload = "auto";
    video.muted = true;
    await waitForEvent(video, "loadedmetadata");
    video.currentTime = Math.min(video.duration || 0, frameCaptureSeconds);
    await waitForEvent(video, "seeked");

    const frameCanvas = document.createElement("canvas");
    frameCanvas.width = video.videoWidth;
    frameCanvas.height = video.videoHeight;
    const context = frameCanvas.getContext("2d");
    if (!context) {
      return;
    }
    context.drawImage(video, 0, 0, frameCanvas.width, frameCanvas.height);
    setBaseImageUrl(frameCanvas.toDataURL("image/png"));
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBaseImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const point = getCanvasPoint(canvas, event.clientX, event.clientY);
    context.strokeStyle = brushColor;
    context.lineWidth = brushSize;
    context.beginPath();
    context.moveTo(point.x, point.y);
    setIsDrawing(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!isDrawing) {
      return;
    }
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const point = getCanvasPoint(canvas, event.clientX, event.clientY);
    context.lineTo(point.x, point.y);
    context.stroke();
  }

  function handlePointerUp() {
    setIsDrawing(false);
  }

  function handleClearMarkup() {
    if (!baseImageUrl) {
      return;
    }
    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) {
        return;
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = baseImageUrl;
  }

  function handleDownloadMarkup() {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "rrlms-markup.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    }, "image/png");
  }

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Screenshot markup</div>
          <div className="mt-2 text-sm leading-6 text-slate-300">Upload a page screenshot or capture a frame from the recorded video, then draw markup directly on top and export a shareable PNG.</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => imageInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-ink)] hover:bg-slate-100">
          <ImageUp className="h-4 w-4" />
          Upload screenshot
        </button>
        <button type="button" onClick={handleCaptureFrame} disabled={!videoAsset} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <ScanSearch className="h-4 w-4" />
          Capture frame from video
        </button>
        <button type="button" onClick={handleClearMarkup} disabled={!baseImageUrl} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <Eraser className="h-4 w-4" />
          Clear markup
        </button>
        <button type="button" onClick={handleDownloadMarkup} disabled={!baseImageUrl} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60">
          <Download className="h-4 w-4" />
          Download PNG
        </button>
        <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" title="Upload a screenshot for markup" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-white/8 px-4 py-3 text-sm text-slate-200">
        <label className="inline-flex items-center gap-2">
          <PenLine className="h-4 w-4 text-cyan-200" />
          Color
          <input type="color" value={brushColor} onChange={(event) => setBrushColor(event.target.value)} className="h-9 w-12 rounded border border-white/15 bg-transparent" />
        </label>
        <label className="inline-flex items-center gap-2">
          Brush
          <input type="range" min="2" max="14" step="1" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
          <span>{brushSize}px</span>
        </label>
        {videoAsset ? (
          <label className="inline-flex items-center gap-2">
            Frame time
            <input type="range" min="0" max={Math.max(videoDurationSeconds, 0)} step="0.25" value={frameCaptureSeconds} onChange={(event) => setFrameCaptureSeconds(Number(event.target.value))} className="w-48" />
            <span>{frameCaptureSeconds.toFixed(2)}s</span>
          </label>
        ) : null}
      </div>

      <div className="mt-4 rounded-[24px] border border-white/10 bg-[#06111d] p-3">
        {baseImageUrl ? (
          <canvas ref={canvasRef} className="max-h-[34rem] w-full cursor-crosshair rounded-[18px] bg-black object-contain" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} />
        ) : (
          <div className="flex min-h-[20rem] items-center justify-center rounded-[18px] border border-dashed border-white/15 bg-black/20 px-6 text-center text-sm leading-6 text-slate-300">Load a screenshot or capture a frame from the recording to start marking up the image.</div>
        )}
      </div>
    </div>
  );
}

function getCanvasPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

function waitForEvent(target: HTMLVideoElement, eventName: "loadedmetadata" | "seeked") {
  return new Promise<void>((resolve) => {
    const handler = () => {
      target.removeEventListener(eventName, handler);
      resolve();
    };
    target.addEventListener(eventName, handler);
  });
}