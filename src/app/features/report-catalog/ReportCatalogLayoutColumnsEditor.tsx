/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout columns editor
 * Purpose: Render layout column editing controls outside the tracked sections editor wrapper.
 * Public contract: Exports the column editor used by the report catalog layout sections editor.
 */

import { Plus, Trash2 } from "lucide-react";

import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

type ReportCatalogLayoutColumnsEditorProps = Pick<
  ReportCatalogLayoutTabProps,
  "onAddColumn" | "onRemoveColumn" | "onUpdateColumn"
> & {
  sectionColumns: Array<{
    id: string;
    column_name: string;
    custom_header: string;
    data_type: string;
    is_required: boolean;
    max_length: string;
    description: string;
    validation_rules: string;
  }>;
  sectionIndex: number;
};

// Section: column editor

export function ReportCatalogLayoutColumnsEditor({
  sectionColumns,
  sectionIndex,
  onAddColumn,
  onRemoveColumn,
  onUpdateColumn,
}: ReportCatalogLayoutColumnsEditorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h5 className="text-sm font-semibold text-gray-700">Columns / Fields</h5>
        <button
          type="button"
          onClick={() => onAddColumn(sectionIndex)}
          className="flex items-center gap-1 rounded-md bg-[var(--primary)] px-3 py-1.5 text-xs text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Plus className="h-3 w-3" />
          Add Column
        </button>
      </div>

      {sectionColumns.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white py-6 text-center">
          <p className="text-xs text-gray-600">No columns defined</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sectionColumns.map((column, columnIndex) => (
            <div
              key={column.id}
              className="rounded-lg border border-gray-300 bg-white p-3"
            >
              <div className="grid grid-cols-6 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Column Name *
                  </label>
                  <input
                    type="text"
                    value={column.column_name}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "column_name",
                        event.target.value,
                      )
                    }
                    placeholder="member_id"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Custom Header
                  </label>
                  <input
                    type="text"
                    value={column.custom_header}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "custom_header",
                        event.target.value,
                      )
                    }
                    placeholder="Member ID"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Data Type *
                  </label>
                  <select
                    value={column.data_type}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "data_type",
                        event.target.value,
                      )
                    }
                    title="Select column data type"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  >
                    <option value="TEXT">Text</option>
                    <option value="NUMBER">Number</option>
                    <option value="DATE">Date</option>
                    <option value="BOOLEAN">Boolean</option>
                    <option value="CURRENCY">Currency</option>
                    <option value="PERCENTAGE">Percentage</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Max Length
                  </label>
                  <input
                    type="text"
                    value={column.max_length}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "max_length",
                        event.target.value,
                      )
                    }
                    placeholder="20"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Validation Rules
                  </label>
                  <input
                    type="text"
                    value={column.validation_rules}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "validation_rules",
                        event.target.value,
                      )
                    }
                    placeholder="ALPHANUMERIC, POSITIVE"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div className="col-span-5">
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Description
                  </label>
                  <input
                    type="text"
                    value={column.description}
                    onChange={(event) =>
                      onUpdateColumn(
                        sectionIndex,
                        columnIndex,
                        "description",
                        event.target.value,
                      )
                    }
                    placeholder="Brief description..."
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={column.is_required}
                      onChange={(event) =>
                        onUpdateColumn(
                          sectionIndex,
                          columnIndex,
                          "is_required",
                          event.target.checked,
                        )
                      }
                      className="rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
                    />
                    <span className="text-xs text-gray-700">Required</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onRemoveColumn(sectionIndex, columnIndex)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    title="Remove Column"
                    aria-label="Remove Column"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
