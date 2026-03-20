/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form layout handlers
 * Purpose: Compose layout-template editing handlers for the report catalog editor.
 * Public contract: Exports the layout-handler builder used by the report catalog form page hook.
 */
import type { Dispatch, SetStateAction } from "react";

import type {
  LayoutColumn,
  LayoutSection,
  LayoutTemplate,
} from "./reportCatalogFormModels";
import {
  addLayoutColumn,
  addLayoutSection,
  cloneLayoutTemplate,
  createLayoutTemplate,
  removeLayoutColumn,
  removeLayoutSection,
  saveLayoutTemplate,
  setActiveLayoutTemplate,
  updateLayoutColumn,
  updateLayoutSection,
  updateLayoutTemplateField,
} from "./reportCatalogFormLayoutActions";

type LayoutHandlerArgs = {
  currentUser: string;
  editingLayoutTemplate: LayoutTemplate | null;
  setEditingLayoutTemplate: Dispatch<SetStateAction<LayoutTemplate | null>>;
  setLayoutTemplates: Dispatch<SetStateAction<LayoutTemplate[]>>;
};

export function buildReportCatalogLayoutHandlers({
  currentUser,
  editingLayoutTemplate,
  setEditingLayoutTemplate,
  setLayoutTemplates,
}: LayoutHandlerArgs) {
  return {
    handleCloneLayoutTemplate(template: LayoutTemplate) {
      const cloned = cloneLayoutTemplate(template, currentUser);
      setLayoutTemplates((current) => [...current, cloned]);
      setEditingLayoutTemplate(cloned);
    },
    handleAddLayoutTemplate() {
      const template = createLayoutTemplate(currentUser);
      setLayoutTemplates((current) => [...current, template]);
      setEditingLayoutTemplate(template);
    },
    handleUpdateLayoutTemplate(
      field: keyof LayoutTemplate,
      value: unknown,
    ) {
      setEditingLayoutTemplate((current) =>
        current ? updateLayoutTemplateField(current, field, value) : current,
      );
    },
    handleSaveLayoutTemplate() {
      if (!editingLayoutTemplate) {
        return;
      }
      setLayoutTemplates((current) =>
        saveLayoutTemplate(current, editingLayoutTemplate),
      );
      setEditingLayoutTemplate(null);
    },
    handleToggleEditingLayoutTemplateActive(checked: boolean) {
      if (!editingLayoutTemplate) {
        return;
      }
      setEditingLayoutTemplate((current) =>
        current ? { ...current, is_active: checked } : current,
      );
      if (checked) {
        setLayoutTemplates((current) =>
          setActiveLayoutTemplate(current, editingLayoutTemplate.id),
        );
      }
    },
    handleAddSection() {
      setEditingLayoutTemplate((current) =>
        current ? addLayoutSection(current) : current,
      );
    },
    handleUpdateSection(
      index: number,
      field: keyof LayoutSection,
      value: unknown,
    ) {
      setEditingLayoutTemplate((current) =>
        current ? updateLayoutSection(current, index, field, value) : current,
      );
    },
    handleRemoveSection(index: number) {
      setEditingLayoutTemplate((current) =>
        current ? removeLayoutSection(current, index) : current,
      );
    },
    handleAddColumn(sectionIndex: number) {
      setEditingLayoutTemplate((current) =>
        current ? addLayoutColumn(current, sectionIndex) : current,
      );
    },
    handleUpdateColumn(
      sectionIndex: number,
      columnIndex: number,
      field: keyof LayoutColumn,
      value: unknown,
    ) {
      setEditingLayoutTemplate((current) =>
        current
          ? updateLayoutColumn(current, sectionIndex, columnIndex, field, value)
          : current,
      );
    },
    handleRemoveColumn(sectionIndex: number, columnIndex: number) {
      setEditingLayoutTemplate((current) =>
        current ? removeLayoutColumn(current, sectionIndex, columnIndex) : current,
      );
    },
  };
}
