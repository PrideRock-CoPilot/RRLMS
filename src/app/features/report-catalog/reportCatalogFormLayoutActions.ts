/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form layout actions
 * Purpose: Centralize layout-template editing operations for the report catalog editor.
 * Public contract: Exports pure helpers for cloning, editing, and activating report layout templates.
 */
import type {
  LayoutColumn,
  LayoutSection,
  LayoutTemplate,
} from "./reportCatalogFormModels";

// Section: shared layout identifiers

export function buildLayoutId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Section: template-level actions

export function cloneLayoutTemplate(
  template: LayoutTemplate,
  author: string,
): LayoutTemplate {
  return {
    ...template,
    id: buildLayoutId("TMPL"),
    template_name: `${template.template_name} (Copy)`,
    version: "v1.0.0",
    effective_date: new Date(),
    expiration_date: null,
    created_at: new Date().toISOString(),
    created_by: author,
    is_active: false,
  };
}

export function createLayoutTemplate(author: string): LayoutTemplate {
  return {
    id: buildLayoutId("TMPL"),
    template_name: "New Layout Template",
    version: "v1.0.0",
    delimiter: ",",
    include_headers: true,
    custom_header_row: "",
    include_footers: false,
    footer_content: "",
    filename_pattern: "{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv",
    sections: [],
    effective_date: new Date(),
    expiration_date: null,
    created_at: new Date().toISOString(),
    created_by: author,
    is_active: false,
  };
}

export function updateLayoutTemplateField(
  template: LayoutTemplate,
  field: keyof LayoutTemplate,
  value: unknown,
): LayoutTemplate {
  return { ...template, [field]: value };
}

export function saveLayoutTemplate(
  layoutTemplates: LayoutTemplate[],
  editingLayoutTemplate: LayoutTemplate,
): LayoutTemplate[] {
  return layoutTemplates.map((template) =>
    template.id === editingLayoutTemplate.id ? editingLayoutTemplate : template,
  );
}

export function setActiveLayoutTemplate(
  layoutTemplates: LayoutTemplate[],
  activeTemplateId: string,
): LayoutTemplate[] {
  return layoutTemplates.map((template) => ({
    ...template,
    is_active: template.id === activeTemplateId,
  }));
}

// Section: section-level actions

export function addLayoutSection(template: LayoutTemplate): LayoutTemplate {
  const newSection: LayoutSection = {
    id: buildLayoutId("SEC"),
    section_type: "TABLE",
    section_name: "",
    columns: [],
  };
  return { ...template, sections: [...template.sections, newSection] };
}

export function updateLayoutSection(
  template: LayoutTemplate,
  sectionIndex: number,
  field: keyof LayoutSection,
  value: unknown,
): LayoutTemplate {
  const sections = [...template.sections];
  sections[sectionIndex] = { ...sections[sectionIndex], [field]: value };
  return { ...template, sections };
}

export function removeLayoutSection(
  template: LayoutTemplate,
  sectionIndex: number,
): LayoutTemplate {
  return {
    ...template,
    sections: template.sections.filter((_, index) => index !== sectionIndex),
  };
}

// Section: column-level actions

export function addLayoutColumn(
  template: LayoutTemplate,
  sectionIndex: number,
): LayoutTemplate {
  const sections = [...template.sections];
  const newColumn: LayoutColumn = {
    id: buildLayoutId("COL"),
    column_name: "",
    custom_header: "",
    data_type: "TEXT",
    is_required: false,
    max_length: "",
    description: "",
    validation_rules: "",
  };
  sections[sectionIndex] = {
    ...sections[sectionIndex],
    columns: [...sections[sectionIndex].columns, newColumn],
  };
  return { ...template, sections };
}

export function updateLayoutColumn(
  template: LayoutTemplate,
  sectionIndex: number,
  columnIndex: number,
  field: keyof LayoutColumn,
  value: unknown,
): LayoutTemplate {
  const sections = [...template.sections];
  const columns = [...sections[sectionIndex].columns];
  columns[columnIndex] = { ...columns[columnIndex], [field]: value };
  sections[sectionIndex] = { ...sections[sectionIndex], columns };
  return { ...template, sections };
}

export function removeLayoutColumn(
  template: LayoutTemplate,
  sectionIndex: number,
  columnIndex: number,
): LayoutTemplate {
  const sections = [...template.sections];
  sections[sectionIndex] = {
    ...sections[sectionIndex],
    columns: sections[sectionIndex].columns.filter(
      (_, index) => index !== columnIndex,
    ),
  };
  return { ...template, sections };
}
