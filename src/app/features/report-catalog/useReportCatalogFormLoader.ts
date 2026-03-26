/**
 * Breadcrumbs: src > app > features > report-catalog > use report catalog form loader
 * Purpose: Load report-catalog form data and synchronize dependent page state.
 * Public contract: Exports the loader hook used by the report catalog form state hook.
 */
import { useEffect, type Dispatch, type SetStateAction } from "react";

import {
  fetchCatalogEditor,
  fetchEmailTemplates,
  fetchReportFormConfig,
} from "../../lib/rrlmsApi";
import type {
  AdminConfigData,
  EmailTemplateSummary,
} from "../../lib/rrlmsModels";
import type {
  Comment,
  EmailTemplate,
  FormData,
  LayoutTemplate,
  Note,
  SQLQuery,
  StorageLink,
  WorkflowStep,
  WorkflowTimeline,
} from "./reportCatalogFormModels";
import { applyLoadedCatalogEditorState, applyNewCatalogDefaults } from "./reportCatalogFormLoaderState";

type LoaderArgs = {
  id: string | undefined;
  isEditing: boolean;
  dueDayOptions: string[];
  formData: FormData;
  layoutTemplates: LayoutTemplate[];
  setAvailableEmailTemplates: Dispatch<SetStateAction<EmailTemplateSummary[]>>;
  setComments: Dispatch<SetStateAction<Comment[]>>;
  setConfigData: Dispatch<SetStateAction<AdminConfigData | null>>;
  setEmailTemplate: Dispatch<SetStateAction<EmailTemplate>>;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  setFormData: Dispatch<SetStateAction<FormData>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setLayoutTemplates: Dispatch<SetStateAction<LayoutTemplate[]>>;
  setNotes: Dispatch<SetStateAction<Note[]>>;
  setSqlQueries: Dispatch<SetStateAction<SQLQuery[]>>;
  setStorageLinks: Dispatch<SetStateAction<StorageLink[]>>;
  setWorkflowSteps: Dispatch<SetStateAction<WorkflowStep[]>>;
  setWorkflowTimeline: Dispatch<SetStateAction<WorkflowTimeline>>;
};

// Section: report catalog data loading and synchronization

export function useReportCatalogFormLoader({
  id,
  isEditing,
  dueDayOptions,
  formData,
  layoutTemplates,
  setAvailableEmailTemplates,
  setComments,
  setConfigData,
  setEmailTemplate,
  setErrorMessage,
  setFormData,
  setIsLoading,
  setLayoutTemplates,
  setNotes,
  setSqlQueries,
  setStorageLinks,
  setWorkflowSteps,
  setWorkflowTimeline,
}: LoaderArgs) {
  useEffect(() => {
    if (!dueDayOptions.includes(formData.due_day)) {
      setFormData((current) => ({ ...current, due_day: dueDayOptions[0] }));
    }
  }, [dueDayOptions, formData.due_day, setFormData]);

  useEffect(() => {
    let isMounted = true;

    async function loadForm() {
      setIsLoading(true);
      try {
        const [nextConfig, nextEmailTemplates, editorData] = await Promise.all([
          fetchReportFormConfig(),
          fetchEmailTemplates(),
          isEditing && id ? fetchCatalogEditor(id) : Promise.resolve(null),
        ]);
        if (!isMounted) {
          return;
        }
        setConfigData(nextConfig);
        setAvailableEmailTemplates(nextEmailTemplates);
        if (editorData) {
          applyLoadedCatalogEditorState(editorData, nextConfig, {
            setComments,
            setEmailTemplate,
            setFormData,
            setLayoutTemplates,
            setNotes,
            setSqlQueries,
            setStorageLinks,
            setWorkflowSteps,
            setWorkflowTimeline,
          });
        } else {
          applyNewCatalogDefaults(nextConfig, formData, {
            setFormData,
            setLayoutTemplates,
          });
        }
        setErrorMessage("");
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load report configuration.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadForm();
    return () => {
      isMounted = false;
    };
  }, [
    id,
    isEditing,
    setAvailableEmailTemplates,
    setComments,
    setConfigData,
    setEmailTemplate,
    setErrorMessage,
    setFormData,
    setIsLoading,
    setLayoutTemplates,
    setNotes,
    setSqlQueries,
    setStorageLinks,
    setWorkflowSteps,
    setWorkflowTimeline,
  ]);

  useEffect(() => {
    if (layoutTemplates.length === 0) {
      return;
    }
    const hasSelectedTemplate = layoutTemplates.some(
      (template) => template.id === formData.selected_layout_template_id,
    );
    if (!hasSelectedTemplate) {
      const nextTemplateId =
        layoutTemplates.find((template) => template.is_active)?.id ||
        layoutTemplates[0].id;
      setFormData((current) => ({
        ...current,
        selected_layout_template_id: nextTemplateId,
      }));
    }
  }, [formData.selected_layout_template_id, layoutTemplates, setFormData]);
}
