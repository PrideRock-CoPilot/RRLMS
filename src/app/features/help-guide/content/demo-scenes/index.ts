import type { DemoSceneManifest } from "../../helpGuideTypes";
import { scene01WorkspaceOrientation } from "./scene01WorkspaceOrientation";
import { scene02Dashboard } from "./scene02Dashboard";
import { scene03Requests } from "./scene03Requests";
import { scene04Catalog } from "./scene04Catalog";
import { scene05SubmissionQueue } from "./scene05SubmissionQueue";
import { scene05Submission } from "./scene05Submission";
import { scene06Workflow } from "./scene06Workflow";
import { scene07Filing } from "./scene07Filing";
import { scene08Reports } from "./scene08Reports";
import { scene09ApprovalInbox } from "./scene09ApprovalInbox";
import { scene09Admin } from "./scene09Admin";

export const HELP_DEMO_SCENES: DemoSceneManifest[] = [
  scene01WorkspaceOrientation,
  scene02Dashboard,
  scene03Requests,
  scene04Catalog,
  scene05SubmissionQueue,
  scene05Submission,
  scene06Workflow,
  scene07Filing,
  scene09ApprovalInbox,
  scene08Reports,
  scene09Admin,
];

export function getDemoSceneById(sceneId: string | null | undefined) {
  if (!sceneId) {
    return null;
  }
  return HELP_DEMO_SCENES.find((scene) => scene.id === sceneId) ?? null;
}
