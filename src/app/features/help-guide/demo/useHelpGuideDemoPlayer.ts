import { useEffect, useMemo, useRef, useState } from "react";

import { HELP_DEMO_SCENES } from "../helpGuideRegistry";

type UseHelpGuideDemoPlayerOptions = {
  autoStart?: boolean;
  sceneDurationLookup?: Record<string, number>;
};

export function useHelpGuideDemoPlayer({
  autoStart = false,
  sceneDurationLookup = {},
}: UseHelpGuideDemoPlayerOptions = {}) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoStart);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const hasAutoStarted = useRef(false);

  const currentScene = HELP_DEMO_SCENES[currentSceneIndex] ?? HELP_DEMO_SCENES[0];
  const currentBeat = currentScene?.beats[currentBeatIndex] ?? currentScene?.beats[0] ?? null;

  const totalDurationMs = useMemo(
    () => HELP_DEMO_SCENES.reduce((total, scene) => total + (sceneDurationLookup[scene.id] ?? sumBeatDurations(scene.beats)), 0),
    [sceneDurationLookup],
  );
  const beatDurationMs = currentScene && currentBeat
    ? calculateScaledBeatDurationMs(currentScene.beats, currentBeat.id, sceneDurationLookup[currentScene.id] ?? sumBeatDurations(currentScene.beats))
    : 0;
  const totalBeats = HELP_DEMO_SCENES.reduce((total, scene) => total + scene.beats.length, 0);
  const completedBeats = HELP_DEMO_SCENES.slice(0, currentSceneIndex).reduce((total, scene) => total + scene.beats.length, 0) + currentBeatIndex;
  const progressPercent = totalBeats > 0 ? ((completedBeats + 1) / totalBeats) * 100 : 0;
  const completedDurationMs = HELP_DEMO_SCENES.slice(0, currentSceneIndex).reduce(
    (total, scene) => total + (sceneDurationLookup[scene.id] ?? sumBeatDurations(scene.beats)),
    0,
  ) + (currentScene && currentBeat
    ? sumPriorBeatDurations(currentScene.beats, currentBeat.id, sceneDurationLookup[currentScene.id] ?? sumBeatDurations(currentScene.beats))
    : 0);

  useEffect(() => {
    if (autoStart && !hasAutoStarted.current) {
      hasAutoStarted.current = true;
      setIsPlaying(true);
    }
  }, [autoStart]);

  useEffect(() => {
    if (!isPlaying || !currentScene || !currentBeat) {
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = window.setTimeout(() => {
      setCurrentBeatIndex((existingBeatIndex) => {
        if (existingBeatIndex < currentScene.beats.length - 1) {
          return existingBeatIndex + 1;
        }

        setCurrentSceneIndex((existingSceneIndex) => {
          if (existingSceneIndex >= HELP_DEMO_SCENES.length - 1) {
            setIsPlaying(false);
            return existingSceneIndex;
          }
          return existingSceneIndex + 1;
        });
        return 0;
      });
    }, beatDurationMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [beatDurationMs, currentBeat, currentScene, isPlaying]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  function goToScene(index: number) {
    setCurrentSceneIndex(index);
    setCurrentBeatIndex(0);
    setIsPlaying(false);
  }

  function goToBeat(index: number) {
    setCurrentBeatIndex(index);
    setIsPlaying(false);
  }

  function handlePrevious() {
    if (!currentScene) {
      return;
    }
    if (currentBeatIndex > 0) {
      setCurrentBeatIndex((value) => value - 1);
      setIsPlaying(false);
      return;
    }
    if (currentSceneIndex > 0) {
      const previousScene = HELP_DEMO_SCENES[currentSceneIndex - 1];
      setCurrentSceneIndex((value) => value - 1);
      setCurrentBeatIndex(Math.max(0, previousScene.beats.length - 1));
      setIsPlaying(false);
    }
  }

  function handleNext() {
    if (!currentScene) {
      return;
    }
    if (currentBeatIndex < currentScene.beats.length - 1) {
      setCurrentBeatIndex((value) => value + 1);
      setIsPlaying(false);
      return;
    }
    if (currentSceneIndex < HELP_DEMO_SCENES.length - 1) {
      setCurrentSceneIndex((value) => value + 1);
      setCurrentBeatIndex(0);
      setIsPlaying(false);
    }
  }

  function handleRestart() {
    setCurrentSceneIndex(0);
    setCurrentBeatIndex(0);
    setIsPlaying(true);
  }

  async function toggleFullscreen() {
    if (!containerRef.current) {
      return;
    }

    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await containerRef.current.requestFullscreen?.();
  }

  return {
    containerRef,
    currentBeat,
    currentBeatIndex,
    currentScene,
    currentSceneIndex,
    completedDurationMs,
    isFullscreen,
    isPlaying,
    progressPercent,
    sceneDurationMs: currentScene ? (sceneDurationLookup[currentScene.id] ?? sumBeatDurations(currentScene.beats)) : 0,
    totalDurationMs,
    goToBeat,
    goToScene,
    handleNext,
    handlePrevious,
    handleRestart,
    setIsPlaying,
    toggleFullscreen,
  };
}

function calculateScaledBeatDurationMs(
  beats: Array<{ id: string; durationMs: number }>,
  beatId: string,
  sceneDurationMs: number,
) {
  const totalBeatDurationMs = sumBeatDurations(beats);
  const matchedBeat = beats.find((beat) => beat.id === beatId);
  if (!matchedBeat || totalBeatDurationMs <= 0) {
    return 1000;
  }
  return Math.max(1200, Math.round((sceneDurationMs * matchedBeat.durationMs) / totalBeatDurationMs));
}

function sumBeatDurations(beats: Array<{ durationMs: number }>) {
  return beats.reduce((total, beat) => total + beat.durationMs, 0);
}

function sumPriorBeatDurations(
  beats: Array<{ id: string; durationMs: number }>,
  activeBeatId: string,
  sceneDurationMs: number,
) {
  let total = 0;
  for (const beat of beats) {
    if (beat.id === activeBeatId) {
      break;
    }
    total += calculateScaledBeatDurationMs(beats, beat.id, sceneDurationMs);
  }
  return total;
}
