/**
 * Breadcrumbs: src > app > features > email-designer > email template designer settings panel
 * Purpose: Render the collapsible template-wide settings panel for subject, logo, and branding.
 * Public contract: Exports the settings panel used by the email template designer feature.
 */
import type { ChangeEvent, RefObject } from "react";
import { Trash2, Upload } from "lucide-react";

type EmailTemplateDesignerSettingsPanelProps = {
  brandColor: string;
  safeLogoUrl: string;
  subject: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onLogoUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearLogo: () => void;
  onSubjectChange: (value: string) => void;
  onBrandColorChange: (value: string) => void;
};

export function EmailTemplateDesignerSettingsPanel({
  brandColor,
  safeLogoUrl,
  subject,
  fileInputRef,
  onLogoUpload,
  onClearLogo,
  onSubjectChange,
  onBrandColorChange,
}: EmailTemplateDesignerSettingsPanelProps) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="grid grid-cols-4 gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Email Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(event) => onSubjectChange(event.target.value)}
            title="Email subject"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-gray-700">
            Brand Logo
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onLogoUpload}
            aria-label="Upload logo image"
            className="hidden"
          />
          {safeLogoUrl ? (
            <div className="flex items-center gap-2">
              <img src={safeLogoUrl} alt="Logo" className="h-10 rounded border" />
              <button
                type="button"
                onClick={onClearLogo}
                aria-label="Clear logo"
                className="rounded bg-red-600 p-1.5 text-white hover:bg-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-md border-2 border-dashed border-gray-300 px-3 py-2 text-xs text-gray-600 hover:border-[var(--ring)] hover:text-[var(--primary)]"
            >
              <Upload className="h-3 w-3" />
              Upload
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Brand Color
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={brandColor}
              onChange={(event) => onBrandColorChange(event.target.value)}
              title="Brand color"
              className="h-10 w-10 rounded border border-gray-300"
            />
            <input
              type="text"
              value={brandColor}
              onChange={(event) => onBrandColorChange(event.target.value)}
              title="Brand color hex value"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
