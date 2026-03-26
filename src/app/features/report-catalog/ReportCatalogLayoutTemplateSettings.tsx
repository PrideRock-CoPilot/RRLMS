/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout template settings
 * Purpose: Render template-level layout settings and editor actions outside the tracked layout editor wrapper.
 * Public contract: Exports the template settings panel used by the report catalog layout editor.
 */

import { Save } from "lucide-react";

import { ReportCatalogDatePicker } from "./ReportCatalogDatePicker";
import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

// Section: template settings panel

export function ReportCatalogLayoutTemplateSettings({
  editingLayoutTemplate,
  onCancelEditTemplate,
  onSaveLayoutTemplate,
  onToggleEditingTemplateActive,
  onUpdateLayoutTemplate,
}: Pick<
  ReportCatalogLayoutTabProps,
  | "editingLayoutTemplate"
  | "onCancelEditTemplate"
  | "onSaveLayoutTemplate"
  | "onToggleEditingTemplateActive"
  | "onUpdateLayoutTemplate"
>) {
  if (!editingLayoutTemplate) {
    return null;
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-800">
          {editingLayoutTemplate.template_name === "Default Layout" ? "Configure" : "Edit"}{" "}
          Layout Template
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancelEditTemplate}
            className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSaveLayoutTemplate}
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Save className="h-4 w-4" />
            Save Template
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Template Name *
          </label>
          <input
            type="text"
            value={editingLayoutTemplate.template_name}
            onChange={(event) => onUpdateLayoutTemplate("template_name", event.target.value)}
            title="Layout template name"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Version *
          </label>
          <input
            type="text"
            value={editingLayoutTemplate.version}
            onChange={(event) => onUpdateLayoutTemplate("version", event.target.value)}
            placeholder="v1.0.0"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Delimiter *
          </label>
          <select
            value={editingLayoutTemplate.delimiter}
            onChange={(event) => onUpdateLayoutTemplate("delimiter", event.target.value)}
            title="Select layout delimiter"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            <option value=",">Comma (,)</option>
            <option value="|">Pipe (|)</option>
            <option value={"\t"}>Tab (\t)</option>
            <option value=";">Semicolon (;)</option>
            <option value="FIXED_WIDTH">Fixed Width</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Filename Pattern *
          </label>
          <input
            type="text"
            value={editingLayoutTemplate.filename_pattern}
            onChange={(event) =>
              onUpdateLayoutTemplate("filename_pattern", event.target.value)
            }
            placeholder="{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <ReportCatalogDatePicker
          label="Effective Date *"
          value={editingLayoutTemplate.effective_date}
          onChange={(date) => onUpdateLayoutTemplate("effective_date", date)}
        />

        <ReportCatalogDatePicker
          label="Expiration Date (Optional)"
          value={editingLayoutTemplate.expiration_date}
          onChange={(date) => onUpdateLayoutTemplate("expiration_date", date)}
        />

        <div className="col-span-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={editingLayoutTemplate.include_headers}
              onChange={(event) =>
                onUpdateLayoutTemplate("include_headers", event.target.checked)
              }
              className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
            />
            <span className="text-sm font-medium text-gray-700">Include Header Row</span>
          </label>
        </div>

        {editingLayoutTemplate.include_headers ? (
          <div className="col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Custom Header Row (Optional - Leave blank to use column names)
            </label>
            <input
              type="text"
              value={editingLayoutTemplate.custom_header_row}
              onChange={(event) =>
                onUpdateLayoutTemplate("custom_header_row", event.target.value)
              }
              placeholder="Member ID,Enrollment Date,Premium Amount"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <p className="mt-1 text-xs text-gray-500">Comma-separated header names</p>
          </div>
        ) : null}

        <div className="col-span-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={editingLayoutTemplate.include_footers}
              onChange={(event) =>
                onUpdateLayoutTemplate("include_footers", event.target.checked)
              }
              className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
            />
            <span className="text-sm font-medium text-gray-700">Include Footer Row</span>
          </label>
        </div>

        {editingLayoutTemplate.include_footers ? (
          <div className="col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Footer Content
            </label>
            <input
              type="text"
              value={editingLayoutTemplate.footer_content}
              onChange={(event) =>
                onUpdateLayoutTemplate("footer_content", event.target.value)
              }
              placeholder="Total Records: {{RECORD_COUNT}}"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use <code className="rounded bg-gray-100 px-1 py-0.5">{"{{RECORD_COUNT}}"}</code>{" "}
              placeholder
            </p>
          </div>
        ) : null}

        <div className="col-span-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={editingLayoutTemplate.is_active}
              onChange={(event) => onToggleEditingTemplateActive(event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm font-medium text-gray-700">Set as Active Template</span>
            <span className="text-xs text-gray-500">(Only one template can be active at a time)</span>
          </label>
        </div>
      </div>
    </>
  );
}
