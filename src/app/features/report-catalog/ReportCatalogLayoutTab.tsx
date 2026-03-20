import { format } from 'date-fns';
import {
  CheckSquare,
  Copy,
  Edit3,
  Plus,
  Save,
  Table,
  Trash2,
} from 'lucide-react';

import { ReportCatalogDatePicker } from './ReportCatalogDatePicker';
import type {
  LayoutColumn,
  LayoutSection,
  LayoutTemplate,
} from './reportCatalogFormModels';


type ReportCatalogLayoutTabProps = {
  layoutTemplates: LayoutTemplate[];
  editingLayoutTemplate: LayoutTemplate | null;
  onBeginEditTemplate: (template: LayoutTemplate) => void;
  onCancelEditTemplate: () => void;
  onAddLayoutTemplate: () => void;
  onCloneLayoutTemplate: (template: LayoutTemplate) => void;
  onUpdateLayoutTemplate: (field: keyof LayoutTemplate, value: string | boolean | Date | null) => void;
  onSaveLayoutTemplate: () => void;
  onToggleEditingTemplateActive: (checked: boolean) => void;
  onAddSection: () => void;
  onUpdateSection: (index: number, field: keyof LayoutSection, value: string) => void;
  onRemoveSection: (index: number) => void;
  onAddColumn: (sectionIndex: number) => void;
  onUpdateColumn: (
    sectionIndex: number,
    columnIndex: number,
    field: keyof LayoutColumn,
    value: string | boolean,
  ) => void;
  onRemoveColumn: (sectionIndex: number, columnIndex: number) => void;
};


function formatDelimiterLabel(delimiter: string) {
  if (delimiter === ',') {
    return 'Comma';
  }
  if (delimiter === '|') {
    return 'Pipe';
  }
  if (delimiter === '\t') {
    return 'Tab';
  }
  if (delimiter === ';') {
    return 'Semicolon';
  }
  return 'Fixed Width';
}


export function ReportCatalogLayoutTab({
  layoutTemplates,
  editingLayoutTemplate,
  onBeginEditTemplate,
  onCancelEditTemplate,
  onAddLayoutTemplate,
  onCloneLayoutTemplate,
  onUpdateLayoutTemplate,
  onSaveLayoutTemplate,
  onToggleEditingTemplateActive,
  onAddSection,
  onUpdateSection,
  onRemoveSection,
  onAddColumn,
  onUpdateColumn,
  onRemoveColumn,
}: ReportCatalogLayoutTabProps) {
  if (!editingLayoutTemplate) {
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
              className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-sm text-white hover:bg-[#3d9b6f]"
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
                  template.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-3">
                      <h4 className="font-semibold text-gray-800">{template.template_name}</h4>
                      <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">
                        {template.version}
                      </span>
                      {template.is_active && (
                        <span className="flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                          <CheckSquare className="h-3 w-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Delimiter:</span> {formatDelimiterLabel(template.delimiter)}
                      </div>
                      <div>
                        <span className="font-medium">Sections:</span> {template.sections.length}
                      </div>
                      <div>
                        <span className="font-medium">Columns:</span>{' '}
                        {template.sections.reduce((sum, section) => sum + section.columns.length, 0)}
                      </div>
                      <div className="col-span-3">
                        <span className="font-medium">Effective:</span>{' '}
                        {template.effective_date ? format(template.effective_date, 'MM/dd/yyyy') : 'Not set'}{' '}
                        {template.expiration_date && `- ${format(template.expiration_date, 'MM/dd/yyyy')}`}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onBeginEditTemplate(template)}
                      className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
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

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800">
            {editingLayoutTemplate.id.startsWith('TMPL-DEFAULT') ? 'Configure' : 'Edit'} Layout Template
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
              className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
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
              onChange={(event) => onUpdateLayoutTemplate('template_name', event.target.value)}
              title="Layout template name"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Version *
            </label>
            <input
              type="text"
              value={editingLayoutTemplate.version}
              onChange={(event) => onUpdateLayoutTemplate('version', event.target.value)}
              placeholder="v1.0.0"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Delimiter *
            </label>
            <select
              value={editingLayoutTemplate.delimiter}
              onChange={(event) => onUpdateLayoutTemplate('delimiter', event.target.value)}
              title="Select layout delimiter"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value=",">Comma (,)</option>
              <option value="|">Pipe (|)</option>
              <option value={'\t'}>Tab (\t)</option>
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
              onChange={(event) => onUpdateLayoutTemplate('filename_pattern', event.target.value)}
              placeholder="{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            />
          </div>

          <ReportCatalogDatePicker
            label="Effective Date *"
            value={editingLayoutTemplate.effective_date}
            onChange={(date) => onUpdateLayoutTemplate('effective_date', date)}
          />

          <ReportCatalogDatePicker
            label="Expiration Date (Optional)"
            value={editingLayoutTemplate.expiration_date}
            onChange={(date) => onUpdateLayoutTemplate('expiration_date', date)}
          />

          <div className="col-span-2">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={editingLayoutTemplate.include_headers}
                onChange={(event) => onUpdateLayoutTemplate('include_headers', event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
              />
              <span className="text-sm font-medium text-gray-700">Include Header Row</span>
            </label>
          </div>

          {editingLayoutTemplate.include_headers && (
            <div className="col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Custom Header Row (Optional - Leave blank to use column names)
              </label>
              <input
                type="text"
                value={editingLayoutTemplate.custom_header_row}
                onChange={(event) => onUpdateLayoutTemplate('custom_header_row', event.target.value)}
                placeholder="Member ID,Enrollment Date,Premium Amount"
                className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
              <p className="mt-1 text-xs text-gray-500">Comma-separated header names</p>
            </div>
          )}

          <div className="col-span-2">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={editingLayoutTemplate.include_footers}
                onChange={(event) => onUpdateLayoutTemplate('include_footers', event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
              />
              <span className="text-sm font-medium text-gray-700">Include Footer Row</span>
            </label>
          </div>

          {editingLayoutTemplate.include_footers && (
            <div className="col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Footer Content
              </label>
              <input
                type="text"
                value={editingLayoutTemplate.footer_content}
                onChange={(event) => onUpdateLayoutTemplate('footer_content', event.target.value)}
                placeholder="Total Records: {{RECORD_COUNT}}"
                className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
              <p className="mt-1 text-xs text-gray-500">
                Use <code className="rounded bg-gray-100 px-1 py-0.5">{'{{RECORD_COUNT}}'}</code> placeholder
              </p>
            </div>
          )}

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

        <div className="border-t border-gray-200 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-semibold text-gray-700">Layout Sections</h4>
            <button
              type="button"
              onClick={onAddSection}
              className="flex items-center gap-1 rounded-md bg-[#2d8b5f] px-3 py-1.5 text-sm text-white hover:bg-[#3d9b6f]"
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
                className="inline-flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
              >
                <Plus className="h-4 w-4" />
                Add First Section
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {editingLayoutTemplate.sections.map((section, sectionIndex) => (
                <div key={section.id} className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="grid flex-1 grid-cols-2 gap-4">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">
                          Section Name *
                        </label>
                        <input
                          type="text"
                          value={section.section_name}
                          onChange={(event) => onUpdateSection(sectionIndex, 'section_name', event.target.value)}
                          placeholder="e.g., Enrollment Data"
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">
                          Section Type *
                        </label>
                        <select
                          value={section.section_type}
                          onChange={(event) => onUpdateSection(sectionIndex, 'section_type', event.target.value)}
                          title="Select section type"
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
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
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-semibold text-gray-700">Columns / Fields</h5>
                      <button
                        type="button"
                        onClick={() => onAddColumn(sectionIndex)}
                        className="flex items-center gap-1 rounded-md bg-[#2d8b5f] px-3 py-1.5 text-xs text-white hover:bg-[#3d9b6f]"
                      >
                        <Plus className="h-3 w-3" />
                        Add Column
                      </button>
                    </div>

                    {section.columns.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-gray-300 bg-white py-6 text-center">
                        <p className="text-xs text-gray-600">No columns defined</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {section.columns.map((column, columnIndex) => (
                          <div key={column.id} className="rounded-lg border border-gray-300 bg-white p-3">
                            <div className="grid grid-cols-6 gap-3">
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                  Column Name *
                                </label>
                                <input
                                  type="text"
                                  value={column.column_name}
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'column_name', event.target.value)}
                                  placeholder="member_id"
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                  Custom Header
                                </label>
                                <input
                                  type="text"
                                  value={column.custom_header}
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'custom_header', event.target.value)}
                                  placeholder="Member ID"
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                  Data Type *
                                </label>
                                <select
                                  value={column.data_type}
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'data_type', event.target.value)}
                                  title="Select column data type"
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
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
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'max_length', event.target.value)}
                                  placeholder="20"
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                />
                              </div>
                              <div className="col-span-2">
                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                  Validation Rules
                                </label>
                                <input
                                  type="text"
                                  value={column.validation_rules}
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'validation_rules', event.target.value)}
                                  placeholder="ALPHANUMERIC, POSITIVE"
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                />
                              </div>
                              <div className="col-span-5">
                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                  Description
                                </label>
                                <input
                                  type="text"
                                  value={column.description}
                                  onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'description', event.target.value)}
                                  placeholder="Brief description..."
                                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                />
                              </div>
                              <div className="flex items-end gap-2">
                                <label className="flex cursor-pointer items-center gap-1.5">
                                  <input
                                    type="checkbox"
                                    checked={column.is_required}
                                    onChange={(event) => onUpdateColumn(sectionIndex, columnIndex, 'is_required', event.target.checked)}
                                    className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                                  />
                                  <span className="text-xs text-gray-700">Required</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() => onRemoveColumn(sectionIndex, columnIndex)}
                                  className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                  title="Remove Column"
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
