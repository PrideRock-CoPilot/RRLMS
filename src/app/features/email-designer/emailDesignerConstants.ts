/**
 * Breadcrumbs: src > app > features > email-designer > email designer constants
 * Purpose: Centralize email designer fonts, variables, block types, and starter presets.
 * Public contract: Exports reusable email designer constants and preset builders.
 */
import {
  AlignLeft,
  CheckCircle2,
  Image as ImageIcon,
  List,
  Type,
  type LucideIcon,
} from "lucide-react";

import type {
  EmailBlock,
  EmailBlockType,
} from "./emailDesignerTypes";

export type EmailParameter = {
  placeholder: string;
  defaultValue: string;
  description: string;
};

export type BlockTypeOption = {
  type: EmailBlockType;
  icon: LucideIcon;
  label: string;
  color: string;
};

export type EmailPresetName = "professional" | "minimal" | "colorful";

// Section: shared catalog values

export const FONT_FAMILIES = [
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "'Helvetica Neue', Helvetica, sans-serif", label: "Helvetica" },
  { value: "'Segoe UI', Tahoma, Geneva, sans-serif", label: "Segoe UI" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "'Times New Roman', Times, serif", label: "Times New Roman" },
  { value: "'Courier New', Courier, monospace", label: "Courier New" },
  { value: "Verdana, sans-serif", label: "Verdana" },
  { value: "Trebuchet MS, sans-serif", label: "Trebuchet MS" },
] as const;

export const EMAIL_PARAMETERS: EmailParameter[] = [
  { placeholder: "{{APPROVER_NAME}}", defaultValue: "John Smith", description: "Approver name" },
  { placeholder: "{{REPORT_NAME}}", defaultValue: "Quarterly Financial Report", description: "Report name" },
  { placeholder: "{{PERIOD}}", defaultValue: "Q4 2025", description: "Reporting period" },
  { placeholder: "{{PAYOR}}", defaultValue: "Medicare", description: "Payor name" },
  { placeholder: "{{STATE}}", defaultValue: "California", description: "State" },
  { placeholder: "{{DUE_DATE}}", defaultValue: "March 31, 2026", description: "Due date" },
  { placeholder: "{{SUBMISSION_ID}}", defaultValue: "SUB-2026-001", description: "Submission ID" },
  { placeholder: "{{APPROVAL_LINK}}", defaultValue: "https://app.example.com/approve/12345", description: "Approval link" },
  { placeholder: "{{REQUESTER_NAME}}", defaultValue: "Jane Doe", description: "Requester name" },
  { placeholder: "{{PRIORITY}}", defaultValue: "High", description: "Priority level" },
  { placeholder: "{{COMMENTS}}", defaultValue: "Please review the attached documentation", description: "Additional comments" },
] as const;

export const BLOCK_TYPES: BlockTypeOption[] = [
  { type: "header", icon: Type, label: "Header", color: "border-blue-300 bg-blue-100 text-blue-700" },
  { type: "text", icon: AlignLeft, label: "Text Block", color: "border-green-300 bg-green-100 text-green-700" },
  { type: "image", icon: ImageIcon, label: "Image", color: "border-purple-300 bg-purple-100 text-purple-700" },
  { type: "button", icon: CheckCircle2, label: "Button", color: "border-orange-300 bg-orange-100 text-orange-700" },
  { type: "bulletList", icon: List, label: "Bullet List", color: "border-teal-300 bg-teal-100 text-teal-700" },
  { type: "divider", icon: AlignLeft, label: "Divider", color: "border-gray-300 bg-gray-100 text-gray-700" },
  { type: "spacer", icon: AlignLeft, label: "Spacer", color: "border-gray-300 bg-gray-100 text-gray-600" },
];

// Section: starter preset builders

export function createPresetBlocks(
  preset: EmailPresetName,
  brandColor: string,
): EmailBlock[] {
  switch (preset) {
    case "minimal":
      return [
        {
          id: "block-1",
          type: "text",
          content: "Hi {{APPROVER_NAME}},",
          styles: { fontSize: "16px", fontWeight: "bold", padding: "0 0 16px 0" },
        },
        {
          id: "block-2",
          type: "text",
          content: "Please review {{REPORT_NAME}} for {{PERIOD}}.",
          styles: { fontSize: "16px", padding: "0 0 16px 0" },
        },
        {
          id: "block-3",
          type: "button",
          content: "",
          styles: { buttonText: "Approve", buttonLink: "{{APPROVAL_LINK}}", buttonColor: brandColor },
        },
      ];
    case "colorful":
      return [
        {
          id: "block-1",
          type: "header",
          content: "Action Required",
          styles: {
            fontSize: "32px",
            fontWeight: "bold",
            color: "#ffffff",
            backgroundColor: brandColor,
            textAlign: "center",
            padding: "24px",
          },
        },
        { id: "block-2", type: "spacer", content: "", styles: { height: "24px" } },
        {
          id: "block-3",
          type: "text",
          content: "Hello {{APPROVER_NAME}},",
          styles: { fontSize: "18px", fontWeight: "bold", padding: "0 0 16px 0" },
        },
        {
          id: "block-4",
          type: "text",
          content: "Your expertise is needed for:",
          styles: { fontSize: "16px", padding: "0 0 16px 0" },
        },
        {
          id: "block-5",
          type: "bulletList",
          content: "Report: {{REPORT_NAME}}\nPeriod: {{PERIOD}}\nDue: {{DUE_DATE}}",
          styles: { padding: "0 0 24px 0" },
        },
        {
          id: "block-6",
          type: "button",
          content: "",
          styles: { buttonText: "Review Now", buttonLink: "{{APPROVAL_LINK}}", buttonColor: "#f59e0b", padding: "0" },
        },
      ];
    default:
      return [
        {
          id: "block-1",
          type: "header",
          content: "Approval Required",
          styles: { fontSize: "28px", fontWeight: "bold", color: "#1f2937", padding: "0 0 16px 0" },
        },
        {
          id: "block-2",
          type: "text",
          content: "Hello {{APPROVER_NAME}},",
          styles: { fontSize: "16px", padding: "0 0 16px 0" },
        },
        {
          id: "block-3",
          type: "text",
          content: "You have been assigned to review and approve the following regulatory submission:",
          styles: { fontSize: "16px", padding: "0 0 24px 0" },
        },
        {
          id: "block-4",
          type: "bulletList",
          content: "Report: {{REPORT_NAME}}\nReporting Period: {{PERIOD}}\nPayor/State: {{PAYOR}} - {{STATE}}\nDue Date: {{DUE_DATE}}",
          styles: { fontSize: "16px", padding: "0 0 24px 0", color: "#374151" },
        },
        {
          id: "block-5",
          type: "button",
          content: "",
          styles: { buttonText: "Review and Approve", buttonLink: "{{APPROVAL_LINK}}", buttonColor: brandColor, padding: "0 0 24px 0" },
        },
        { id: "block-6", type: "divider", content: "", styles: {} },
        {
          id: "block-7",
          type: "text",
          content: "If you have any questions or concerns, please contact the regulatory team.",
          styles: { fontSize: "14px", color: "#6b7280", padding: "16px 0 0 0" },
        },
      ];
  }
}
