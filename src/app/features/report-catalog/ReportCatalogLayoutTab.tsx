/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout tab
 * Purpose: Orchestrate the layout-template list and editor without keeping both views in one tracked file.
 * Public contract: Exports the layout tab used by the report catalog editor route.
 */

import { ReportCatalogLayoutTemplateEditor } from "./ReportCatalogLayoutTemplateEditor";
import { ReportCatalogLayoutTemplateList } from "./ReportCatalogLayoutTemplateList";
import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

// Section: layout tab orchestration

export function ReportCatalogLayoutTab(props: ReportCatalogLayoutTabProps) {
  if (!props.editingLayoutTemplate) {
    return (
      <ReportCatalogLayoutTemplateList
        layoutTemplates={props.layoutTemplates}
        onAddLayoutTemplate={props.onAddLayoutTemplate}
        onBeginEditTemplate={props.onBeginEditTemplate}
        onCloneLayoutTemplate={props.onCloneLayoutTemplate}
      />
    );
  }

  return (
    <ReportCatalogLayoutTemplateEditor
      editingLayoutTemplate={props.editingLayoutTemplate}
      onAddColumn={props.onAddColumn}
      onAddSection={props.onAddSection}
      onCancelEditTemplate={props.onCancelEditTemplate}
      onRemoveColumn={props.onRemoveColumn}
      onRemoveSection={props.onRemoveSection}
      onSaveLayoutTemplate={props.onSaveLayoutTemplate}
      onToggleEditingTemplateActive={props.onToggleEditingTemplateActive}
      onUpdateColumn={props.onUpdateColumn}
      onUpdateLayoutTemplate={props.onUpdateLayoutTemplate}
      onUpdateSection={props.onUpdateSection}
    />
  );
}
