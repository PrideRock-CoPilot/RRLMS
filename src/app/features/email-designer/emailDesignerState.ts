/**
 * Breadcrumbs: src > app > features > email-designer > email designer state
 * Purpose: Centralize small state helpers shared by the email template designer hook.
 * Public contract: Exports default-template, block-creation, and block-order helpers for the designer state hook.
 */
import { DEFAULT_EMAIL_BRAND_COLOR } from "../../lib/brand";
import type {
  EmailBlock,
  EmailTemplate,
} from "./emailDesignerTypes";

export function createDefaultEmailTemplate(): EmailTemplate {
  return {
    id: `TMPL-${Date.now()}`,
    name: "Approval Request Email",
    subject: "Approval Required: {{REPORT_NAME}} - {{PERIOD}}",
    logoUrl: "",
    brandColor: DEFAULT_EMAIL_BRAND_COLOR,
    blocks: [],
  };
}

export function createEmailBlock(type: EmailBlock["type"]): EmailBlock {
  return {
    id: `block-${Date.now()}`,
    type,
    content: "",
    styles: {},
  };
}

export function moveEmailBlocks(
  blocks: EmailBlock[],
  fromIndex: number,
  toIndex: number,
): EmailBlock[] {
  const nextBlocks = [...blocks];
  [nextBlocks[fromIndex], nextBlocks[toIndex]] = [
    nextBlocks[toIndex],
    nextBlocks[fromIndex],
  ];
  return nextBlocks;
}
