/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog layout template editor
 * Purpose: Compose template settings and section editing without keeping the full editor in one file.
 * Public contract: Exports the template editor used by the report catalog layout tab.
 */

import { ReportCatalogLayoutSectionsEditor } from "./ReportCatalogLayoutSectionsEditor";
import { ReportCatalogLayoutTemplateSettings } from "./ReportCatalogLayoutTemplateSettings";
import type { ReportCatalogLayoutTabProps } from "./reportCatalogLayoutTabTypes";

// Section: template editor composition

export function ReportCatalogLayoutTemplateEditor({
  editingLayoutTemplate,
  onAddColumn,
  onAddSection,
  onCancelEditTemplate,
  onRemoveColumn,
  onRemoveSection,
  onSaveLayoutTemplate,
  onToggleEditingTemplateActive,
  onUpdateColumn,
  onUpdateLayoutTemplate,
  onUpdateSection,
}: Pick<
  ReportCatalogLayoutTabProps,
  | "editingLayoutTemplate"
  | "onAddColumn"
  | "onAddSection"
  | "onCancelEditTemplate"
  | "onRemoveColumn"
  | "onRemoveSection"
  | "onSaveLayoutTemplate"
  | "onToggleEditingTemplateActive"
  | "onUpdateColumn"
  | "onUpdateLayoutTemplate"
  | "onUpdateSection"
>) {
  if (!editingLayoutTemplate) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <ReportCatalogLayoutTemplateSettings
          editingLayoutTemplate={editingLayoutTemplate}
          onCancelEditTemplate={onCancelEditTemplate}
          onSaveLayoutTemplate={onSaveLayoutTemplate}
          onToggleEditingTemplateActive={onToggleEditingTemplateActive}
          onUpdateLayoutTemplate={onUpdateLayoutTemplate}
        />
        <ReportCatalogLayoutSectionsEditor
          editingLayoutTemplate={editingLayoutTemplate}
          onAddColumn={onAddColumn}
          onAddSection={onAddSection}
          onRemoveColumn={onRemoveColumn}
          onRemoveSection={onRemoveSection}
          onUpdateColumn={onUpdateColumn}
          onUpdateSection={onUpdateSection}
        />
      </div>
    </div>
  );
}
