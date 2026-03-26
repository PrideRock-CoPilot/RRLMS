/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout tab types
 * Purpose: Define the shared prop contract for the report catalog layout tab and its extracted view components.
 * Public contract: Exports layout-tab prop types used by the facade and extracted list/editor views.
 */

import type {
  LayoutColumn,
  LayoutSection,
  LayoutTemplate,
} from "./reportCatalogFormModels";

// Section: layout tab props

export type ReportCatalogLayoutTabProps = {
  layoutTemplates: LayoutTemplate[];
  editingLayoutTemplate: LayoutTemplate | null;
  onBeginEditTemplate: (template: LayoutTemplate) => void;
  onCancelEditTemplate: () => void;
  onAddLayoutTemplate: () => void;
  onCloneLayoutTemplate: (template: LayoutTemplate) => void;
  onUpdateLayoutTemplate: (
    field: keyof LayoutTemplate,
    value: string | boolean | Date | null,
  ) => void;
  onSaveLayoutTemplate: () => void;
  onToggleEditingTemplateActive: (checked: boolean) => void;
  onAddSection: () => void;
  onUpdateSection: (
    index: number,
    field: keyof LayoutSection,
    value: string,
  ) => void;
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
