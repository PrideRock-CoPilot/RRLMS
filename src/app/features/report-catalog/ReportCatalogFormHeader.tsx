/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form header
 * Purpose: Render the sticky header, save action, and tab navigation for the report catalog editor.
 * Public contract: Exports the header component used by the report catalog form page.
 */
import { ArrowLeft, Save } from "lucide-react";

import type { Comment } from "./reportCatalogFormModels";
import {
  REPORT_CATALOG_FORM_TABS,
  type ReportCatalogFormTabId,
} from "./reportCatalogFormTabs";

type ReportCatalogFormHeaderProps = {
  activeTab: ReportCatalogFormTabId;
  comments: Comment[];
  formId: string;
  isEditing: boolean;
  isSaving: boolean;
  onBack: () => void;
  onSave: () => void;
  onTabChange: (tab: ReportCatalogFormTabId) => void;
};

export function ReportCatalogFormHeader({
  activeTab,
  comments,
  formId,
  isEditing,
  isSaving,
  onBack,
  onSave,
  onTabChange,
}: ReportCatalogFormHeaderProps) {
  return (
    <div className="sticky top-0 z-20 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-6 py-4">
        <button
          onClick={onBack}
          className="mb-3 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Report Catalog
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isEditing ? "Edit Report" : "Add New Report"}
            </h1>
            {isEditing ? (
              <p className="mt-1 text-sm text-gray-600">Report ID: {formId}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            data-testid="report-form-save"
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-6 py-2.5 font-medium text-white shadow-sm hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {isSaving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Report"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
          {REPORT_CATALOG_FORM_TABS.map((tab) => {
            const Icon = tab.icon;
            const tabCommentCount = comments.filter(
              (comment) => comment.tab_context === tab.id,
            ).length;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                data-testid={`report-form-tab-${tab.id}`}
                className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "border-b-2 border-[var(--primary)] bg-[color:var(--brand-surface)] text-[var(--primary)]"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.name}
                {tabCommentCount > 0 ? (
                  <span className="ml-1 rounded-full bg-[var(--primary)] px-1.5 py-0.5 text-xs text-white">
                    {tabCommentCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
