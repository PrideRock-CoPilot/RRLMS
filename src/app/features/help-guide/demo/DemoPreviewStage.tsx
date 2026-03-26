import { motion } from "motion/react";

import { HelpGuideMockScreen } from "../HelpGuideMockScreens";
import type { DemoSceneBeat, DemoSceneHotspot, DemoSceneManifest } from "../helpGuideTypes";

export function DemoPreviewStage({
  scene,
  beat,
  variant,
  transitionMode = "beat",
}: {
  scene: DemoSceneManifest;
  beat: DemoSceneBeat;
  variant: "embedded" | "fullscreen";
  transitionMode?: "beat" | "scene" | "none";
}) {
  const animationKey = transitionMode === "beat" ? `${scene.id}-${beat.id}` : transitionMode === "scene" ? scene.id : "static-stage";
  const initialAnimation = transitionMode === "none" ? false : { opacity: 0, scale: 1.015, y: 12 };
  const animateAnimation = { opacity: 1, scale: 1, y: 0 };
  const transition = transitionMode === "none" ? { duration: 0 } : { duration: 0.22, ease: "easeOut" };

  return (
    <div className={`relative overflow-hidden rounded-[32px] border border-white/10 ${variant === "fullscreen" ? "bg-[#071423]" : "bg-[#f6faff]"}`}>
      <motion.div
        key={animationKey}
        initial={initialAnimation}
        animate={animateAnimation}
        transition={transition}
        className={`relative ${variant === "fullscreen" ? "p-4 md:p-6" : "p-3 md:p-4"}`}
      >
        <div className={variant === "fullscreen" ? "min-h-[56vh]" : ""}>
          <HelpGuideMockScreen kind={scene.preview} />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_45%)]" />

        {beat.hotspots?.map((hotspot, index) => (
          <Hotspot
            key={hotspot.id}
            hotspot={hotspot}
            index={index}
            variant={variant}
          />
        ))}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#04101d]/70 via-transparent to-transparent p-5">
          <div className="flex flex-wrap gap-2">
            {(beat.highlights?.length ? beat.highlights : scene.highlights).map((highlight) => (
              <span key={highlight} className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[color:var(--brand-ink)] shadow-sm">
                {highlight}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Hotspot({
  hotspot,
  index,
  variant,
}: {
  hotspot: DemoSceneHotspot;
  index: number;
  variant: "embedded" | "fullscreen";
}) {
  const toneClass = {
    blue: "bg-[color:var(--brand-primary)]",
    amber: "bg-amber-500",
    green: "bg-emerald-500",
    rose: "bg-rose-500",
  };
  const tone = hotspot.tone ?? "blue";

  return (
    <motion.div
      className="absolute"
      style={{ left: `${hotspot.xPercent}%`, top: `${hotspot.yPercent}%` }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 * index, duration: 0.26 }}
    >
      <motion.div
        className={`absolute -left-4 -top-4 h-10 w-10 rounded-full ${toneClass[tone]} opacity-25`}
        animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.18, 0.34, 0.18] }}
        transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2.2, ease: "easeInOut", delay: index * 0.15 }}
      />
      <div className="relative flex items-start gap-3">
        <div className={`mt-1 h-3.5 w-3.5 rounded-full ring-4 ring-white/70 ${toneClass[tone]}`} />
        <div className={`max-w-[18rem] rounded-2xl border border-white/35 bg-white/96 px-4 py-3 shadow-[0_18px_40px_rgba(7,20,35,0.18)] ${variant === "fullscreen" ? "" : "max-w-[15rem]"}`}>
          <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{hotspot.label}</div>
          <div className="mt-1 text-xs leading-5 text-slate-600">{hotspot.detail}</div>
        </div>
      </div>
    </motion.div>
  );
}
