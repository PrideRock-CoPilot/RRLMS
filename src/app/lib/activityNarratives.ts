/**
 * Breadcrumbs: src > app > lib > activity narratives
 * Purpose: Keep scenario-based waiting copy in one place so the entire app uses consistent, non-verbatim inspired references.
 * Public contract: Exports helpers that turn activity metadata into deterministic waiting messages and long-wait guidance.
 */
import type { ActivityMetadata, ActivityNarrative, ActivityScenario } from "./activityTypes";

const LONG_WAIT_ROTATION_DELAY_MS = 4000;
const LONG_WAIT_ROTATION_INTERVAL_MS = 4000;

const SCENARIO_NARRATIVES: Record<ActivityScenario, ActivityNarrative[]> = {
  startup: [
    {
      quote: "The engineers are still checking every panel before the launch clears the tower.",
    },
    {
      quote: "The library lamps are still being lit before the archive opens for the day.",
    },
    {
      quote: "The backstage crew is still calling the cues before the curtain rises.",
    },
  ],
  access: [
    {
      quote: "The steward is still matching names to the ledger before the gate opens.",
    },
    {
      quote: "The station clerk is still confirming the manifest before anyone boards.",
    },
    {
      quote: "The watch is still checking the seal on your papers before the city lets you through.",
    },
  ],
  dashboard: [
    {
      quote: "The bridge crew is still pulling the latest signals onto the main screen.",
    },
    {
      quote: "The newsroom wall is still filling with the latest wires before the briefing starts.",
    },
    {
      quote: "The scout is still pinning fresh markers on the campaign map.",
    },
  ],
  catalog: [
    {
      quote: "The archive carts are still rolling the right volumes into place.",
    },
    {
      quote: "The quartermaster is still cataloging every crate before the manifest is ready.",
    },
    {
      quote: "The curators are still brushing dust from the index cards before the collection opens.",
    },
  ],
  submission: [
    {
      quote: "The case file is still moving desk to desk while each note is checked.",
    },
    {
      quote: "The dispatch riders are still handing the packet from one checkpoint to the next.",
    },
    {
      quote: "The operations board is still reconciling every marker before the path is final.",
    },
  ],
  approval: [
    {
      quote: "The council is still gathering every signature before the seal is set.",
    },
    {
      quote: "The judges are still comparing notes before the verdict is posted.",
    },
    {
      quote: "The chapter house is still passing the document hand to hand before it returns signed.",
    },
  ],
  analytics: [
    {
      quote: "The observatory is still aligning its lenses before the chart comes into focus.",
    },
    {
      quote: "The map room is still layering fresh ink over the old survey.",
    },
    {
      quote: "The mathematicians are still turning the gears before the pattern appears on paper.",
    },
  ],
  requests: [
    {
      quote: "The intake desk is still sorting the folders before the next case is called.",
    },
    {
      quote: "The correspondence tray is still being stacked in the right order before review begins.",
    },
    {
      quote: "The registrar is still stitching the next docket together before it reaches the chamber.",
    },
  ],
  admin: [
    {
      quote: "The control room is still checking each switch before the panel updates.",
    },
    {
      quote: "The stewards are still balancing the books before they ring the bell.",
    },
    {
      quote: "The workshop is still tightening the last bolts before the console comes alive.",
    },
  ],
  download: [
    {
      quote: "The courier is still wrapping the parcel before it leaves the station.",
    },
    {
      quote: "The scribes are still binding the packet before it reaches your desk.",
    },
    {
      quote: "The press is still setting the final pages before the bundle ships out.",
    },
  ],
  genie: [
    {
      quote: "The research assistant is still pulling the right folders from the stacks.",
    },
    {
      quote: "The consulting mind is still arranging the clues on the table.",
    },
    {
      quote: "The whisper network is still bringing back one more useful lead.",
    },
  ],
};

export function getActivityNarrative(
  metadata: Pick<ActivityMetadata, "scenario" | "label" | "cacheKey">,
  elapsedMs: number,
): ActivityNarrative {
  const entries = SCENARIO_NARRATIVES[metadata.scenario];
  const baseIndex = hashSeed(`${metadata.scenario}:${metadata.cacheKey ?? metadata.label}`) % entries.length;
  const rotationIndex =
    elapsedMs < LONG_WAIT_ROTATION_DELAY_MS
      ? 0
      : Math.floor((elapsedMs - LONG_WAIT_ROTATION_DELAY_MS) / LONG_WAIT_ROTATION_INTERVAL_MS);
  return entries[(baseIndex + rotationIndex) % entries.length];
}

export function getActivityHelperText(
  metadata: Pick<ActivityMetadata, "kind" | "staleVisible">,
  elapsedMs: number,
): string | null {
  if (metadata.staleVisible) {
    return "Showing the last successful view while Databricks refreshes in the background.";
  }

  if (metadata.kind === "download" && elapsedMs >= 1500) {
    return "The export is still being assembled. Keep this tab open while the file finishes preparing.";
  }

  if (elapsedMs >= 4500) {
    return "Databricks is still working on this request. RRLMS will keep waiting and update the screen when data arrives.";
  }

  if (elapsedMs >= 1500) {
    return "RRLMS is still waiting on Databricks to respond.";
  }

  return null;
}

function hashSeed(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}
