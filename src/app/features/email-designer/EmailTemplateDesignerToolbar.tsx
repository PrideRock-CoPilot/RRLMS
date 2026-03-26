/**
 * Breadcrumbs: src > app > features > email-designer > email template designer toolbar
 * Purpose: Render the top toolbar for template identity, presets, and primary designer actions.
 * Public contract: Exports the toolbar used by the email template designer feature.
 */
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Palette,
  Save,
  Sparkles,
} from "lucide-react";

import type { EmailPresetName } from "./emailDesignerConstants";

type EmailTemplateDesignerToolbarProps = {
  showSettings: boolean;
  templateName: string;
  onTemplateNameChange: (value: string) => void;
  onToggleSettings: () => void;
  onLoadPreset: (preset: EmailPresetName) => void;
  onTogglePreview: () => void;
  onDownloadHtml: () => void;
  onSaveTemplate: () => void;
};

export function EmailTemplateDesignerToolbar({
  showSettings,
  templateName,
  onTemplateNameChange,
  onToggleSettings,
  onLoadPreset,
  onTogglePreview,
  onDownloadHtml,
  onSaveTemplate,
}: EmailTemplateDesignerToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="max-w-xs flex-1">
          <input
            type="text"
            value={templateName}
            onChange={(event) => onTemplateNameChange(event.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-medium focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            placeholder="Template Name"
          />
        </div>

        <button
          type="button"
          onClick={onToggleSettings}
          className="flex items-center gap-2 rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700 hover:bg-gray-200"
        >
          <Palette className="h-4 w-4" />
          Settings
          {showSettings ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-yellow-500" />
        <span className="text-sm font-medium text-gray-700">Quick Start:</span>
        {(["professional", "minimal", "colorful"] as const).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onLoadPreset(preset)}
            className="rounded border px-3 py-1.5 text-xs hover:opacity-80"
          >
            {preset.charAt(0).toUpperCase() + preset.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePreview}
          className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-3 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>
        <button
          type="button"
          onClick={onDownloadHtml}
          className="flex items-center gap-2 rounded-md bg-gray-600 px-3 py-2 text-sm text-white hover:bg-gray-700"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
        <button
          type="button"
          onClick={onSaveTemplate}
          className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Save className="h-4 w-4" />
          Save Template
        </button>
      </div>
    </div>
  );
}
