/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout template list
 * Purpose: Render the layout-template selection view without keeping list markup inside the tracked tab facade.
 * Public contract: Exports the template list used by the report catalog layout tab.
 */

import { format } from "date-fns";
import { CheckSquare, Copy, Edit3, Plus } from "lucide-react";

import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

function formatDelimiterLabel(delimiter: string) {
  if (delimiter === ",") {
    return "Comma";
  }
  if (delimiter === "|") {
    return "Pipe";
  }
  if (delimiter === "\t") {
    return "Tab";
  }
  if (delimiter === ";") {
    return "Semicolon";
  }
  return "Fixed Width";
}

// Section: template list view

export function ReportCatalogLayoutTemplateList({
  layoutTemplates,
  onAddLayoutTemplate,
  onBeginEditTemplate,
  onCloneLayoutTemplate,
}: Pick<
  ReportCatalogLayoutTabProps,
  | "layoutTemplates"
  | "onAddLayoutTemplate"
  | "onBeginEditTemplate"
  | "onCloneLayoutTemplate"
>) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Layout Templates</h2>
            <p className="mt-1 text-sm text-gray-600">
              Manage layout versions with effective dates
            </p>
          </div>
          <button
            type="button"
            onClick={onAddLayoutTemplate}
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Plus className="h-4 w-4" />
            New Template
          </button>
        </div>

        <div className="space-y-3">
          {layoutTemplates.map((template) => (
            <div
              key={template.id}
              className={`rounded-lg border-2 p-4 ${
                template.is_active
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-3">
                    <h4 className="font-semibold text-gray-800">{template.template_name}</h4>
                    <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">
                      {template.version}
                    </span>
                    {template.is_active ? (
                      <span className="flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                        <CheckSquare className="h-3 w-3" />
                        Active
                      </span>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Delimiter:</span>{" "}
                      {formatDelimiterLabel(template.delimiter)}
                    </div>
                    <div>
                      <span className="font-medium">Sections:</span> {template.sections.length}
                    </div>
                    <div>
                      <span className="font-medium">Columns:</span>{" "}
                      {template.sections.reduce(
                        (sum, section) => sum + section.columns.length,
                        0,
                      )}
                    </div>
                    <div className="col-span-3">
                      <span className="font-medium">Effective:</span>{" "}
                      {template.effective_date
                        ? format(template.effective_date, "MM/dd/yyyy")
                        : "Not set"}{" "}
                      {template.expiration_date
                        ? `- ${format(template.expiration_date, "MM/dd/yyyy")}`
                        : null}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onBeginEditTemplate(template)}
                    className="flex items-center gap-1 rounded-md bg-[var(--primary)] px-3 py-1.5 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onCloneLayoutTemplate(template)}
                    className="flex items-center gap-1 rounded-md bg-gray-600 px-3 py-1.5 text-sm text-white hover:bg-gray-700"
                  >
                    <Copy className="h-3 w-3" />
                    Clone
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
