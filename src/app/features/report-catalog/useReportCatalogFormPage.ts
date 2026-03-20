/**
 * Breadcrumbs: src > app > features > report-catalog > use report catalog form page
 * Purpose: Compose report-catalog form state with route-level handlers and save behavior.
 * Public contract: Exports the page hook used by the report catalog form route component.
 */
import {
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import { useNavigate } from "react-router";

import {
  createCatalogEntry,
  updateCatalogEntry,
} from "../../lib/rrlmsApi";
import type {
  FormData,
  WorkflowTimeline,
} from "./reportCatalogFormModels";
import {
  buildCatalogEntryPayload,
} from "./reportCatalogFormUtils";
import { buildReportCatalogLayoutHandlers } from "./reportCatalogFormLayoutHandlers";
import { buildReportCatalogSupportHandlers } from "./reportCatalogFormSupportHandlers";
import { buildReportCatalogWorkflowHandlers } from "./reportCatalogFormWorkflowHandlers";
import { useReportCatalogFormState } from "./useReportCatalogFormState";

// Section: report catalog page orchestration

export function useReportCatalogFormPage() {
  const navigate = useNavigate();
  const state = useReportCatalogFormState();
  const workflowHandlers = buildReportCatalogWorkflowHandlers({
    approvalPolicies: state.approvalPolicyOptions,
    approverOptions: state.approverOptions,
    currentUserRecord: state.currentUserRecord,
    emailTemplateChoices: state.emailTemplateChoices,
    setWorkflowSteps: state.setWorkflowSteps,
  });
  const layoutHandlers = buildReportCatalogLayoutHandlers({
    currentUser: state.currentUser,
    editingLayoutTemplate: state.editingLayoutTemplate,
    setEditingLayoutTemplate: state.setEditingLayoutTemplate,
    setLayoutTemplates: state.setLayoutTemplates,
  });
  const supportHandlers = buildReportCatalogSupportHandlers({
    activeTab: state.activeTab,
    currentUser: state.currentUser,
    currentUserRole: state.currentUserRole,
    newComment: state.newComment,
    newNote: state.newNote,
    newSQLChangeDesc: state.newSQLChangeDesc,
    newSQLQuery: state.newSQLQuery,
    newSQLVersion: state.newSQLVersion,
    setComments: state.setComments,
    setErrorMessage: state.setErrorMessage,
    setNewComment: state.setNewComment,
    setNewNote: state.setNewNote,
    setNewSQLChangeDesc: state.setNewSQLChangeDesc,
    setNewSQLQuery: state.setNewSQLQuery,
    setNewSQLVersion: state.setNewSQLVersion,
    setNotes: state.setNotes,
    setSqlQueries: state.setSqlQueries,
    setStorageLinks: state.setStorageLinks,
  });

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    state.setFormData((current) => ({ ...current, [name]: value }));
  };
  const handleFormFieldChange = (field: keyof FormData, value: string) => {
    state.setFormData((current) => ({ ...current, [field]: value }));
  };
  const handleWorkflowTimelineFieldChange = (
    field: keyof WorkflowTimeline,
    value: number,
  ) => {
    state.setWorkflowTimeline((current) => ({ ...current, [field]: value }));
  };
  const handleBack = () => navigate("/report-catalog");
  const handleSubmit = async (
    event?: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>,
  ) => {
    event?.preventDefault();
    state.setIsSaving(true);
    state.setErrorMessage("");
    const reportData = buildCatalogEntryPayload({
      formData: state.formData,
      workflowSteps: state.workflowSteps,
      layoutTemplates: state.layoutTemplates,
      sqlQueries: state.sqlQueries,
      workflowTimeline: state.workflowTimeline,
      storageLinks: state.storageLinks,
      notes: state.notes,
      comments: state.comments,
      emailTemplate: state.emailTemplate,
    });
    try {
      if (state.formData.id) {
        await updateCatalogEntry(state.formData.id, reportData);
      } else {
        await createCatalogEntry(reportData);
      }
      navigate("/report-catalog", {
        state: {
          successMessage: state.formData.id
            ? "Report updated successfully"
            : "Report created successfully",
        },
      });
    } catch (error) {
      state.setErrorMessage(
        error instanceof Error ? error.message : "Unable to save report definition.",
      );
    } finally {
      state.setIsSaving(false);
    }
  };

  return {
    ...state,
    ...workflowHandlers,
    ...layoutHandlers,
    ...supportHandlers,
    handleBack,
    handleSubmit,
    handleInputChange,
    handleFormFieldChange,
    handleWorkflowTimelineFieldChange,
  };
}
