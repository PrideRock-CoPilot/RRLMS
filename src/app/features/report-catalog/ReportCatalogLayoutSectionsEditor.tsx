/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout sections editor
 * Purpose: Render layout sections and columns outside the tracked layout editor wrapper.
 * Public contract: Exports the sections editor used by the report catalog layout editor.
 */

import { Plus, Table, Trash2 } from "lucide-react";

import { ReportCatalogLayoutColumnsEditor } from "./ReportCatalogLayoutColumnsEditor";
import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

// Section: section and column editor

export function ReportCatalogLayoutSectionsEditor({
  editingLayoutTemplate,
  onAddColumn,
  onAddSection,
  onRemoveColumn,
  onRemoveSection,
  onUpdateColumn,
  onUpdateSection,
}: Pick<
  ReportCatalogLayoutTabProps,
  | "editingLayoutTemplate"
  | "onAddColumn"
  | "onAddSection"
  | "onRemoveColumn"
  | "onRemoveSection"
  | "onUpdateColumn"
  | "onUpdateSection"
>) {
  if (!editingLayoutTemplate) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-semibold text-gray-700">Layout Sections</h4>
        <button
          type="button"
          onClick={onAddSection}
          className="flex items-center gap-1 rounded-md bg-[var(--primary)] px-3 py-1.5 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Plus className="h-4 w-4" />
          Add Section
        </button>
      </div>

      {editingLayoutTemplate.sections.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-8 text-center">
          <Table className="mx-auto mb-2 h-10 w-10 text-gray-400" />
          <p className="mb-3 text-sm text-gray-600">No sections defined</p>
          <button
            type="button"
            onClick={onAddSection}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Plus className="h-4 w-4" />
            Add First Section
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {editingLayoutTemplate.sections.map((section, sectionIndex) => (
            <div
              key={section.id}
              className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="grid flex-1 grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      Section Name *
                    </label>
                    <input
                      type="text"
                      value={section.section_name}
                      onChange={(event) =>
                        onUpdateSection(sectionIndex, "section_name", event.target.value)
                      }
                      placeholder="e.g., Enrollment Data"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      Section Type *
                    </label>
                    <select
                      value={section.section_type}
                      onChange={(event) =>
                        onUpdateSection(sectionIndex, "section_type", event.target.value)
                      }
                      title="Select section type"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    >
                      <option value="TABLE">Data Table</option>
                      <option value="CHART">Chart/Graph</option>
                      <option value="SUMMARY">Summary Statistics</option>
                      <option value="ROLLUP">Rollup/Aggregation</option>
                      <option value="PIVOT">Pivot Table</option>
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveSection(sectionIndex)}
                  className="ml-4 rounded p-2 text-red-600 hover:bg-red-50"
                  title="Remove Section"
                  aria-label="Remove Section"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                <ReportCatalogLayoutColumnsEditor
                  sectionColumns={section.columns}
                  sectionIndex={sectionIndex}
                  onAddColumn={onAddColumn}
                  onRemoveColumn={onRemoveColumn}
                  onUpdateColumn={onUpdateColumn}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
