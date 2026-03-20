/**
 * Breadcrumbs: src > app > features > report-catalog > use report catalog form state
 * Purpose: Own report-catalog form state and derived option lists without page-local monoliths.
 * Public contract: Exports the state hook used by the report catalog form page hook.
 */
import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS } from "../../lib/domain";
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
import type { ReportCatalogFormTabId } from "./reportCatalogFormTabs";
import {
  getDueDayOptions,
  formatRoleLabel,
  getDropdownValues,
  getPreferredCurrentUser,
  normalizeFrequency,
} from "./reportCatalogFormUtils";
import {
  buildApproverOptions,
  buildApproverRoleOptions,
  buildEmailTemplateChoices,
  getActiveLayoutTemplates,
  getWorkflowTimelineDays,
} from "./reportCatalogFormDerived";
import {
  DEFAULT_EMAIL_TEMPLATE,
  DEFAULT_FORM_DATA,
  DEFAULT_WORKFLOW_TIMELINE,
} from "./reportCatalogFormStateDefaults";
import { useReportCatalogFormLoader } from "./useReportCatalogFormLoader";

// Section: report catalog form state and derived values

export function useReportCatalogFormState() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [activeTab, setActiveTab] = useState<ReportCatalogFormTabId>("basic");
  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM_DATA);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [layoutTemplates, setLayoutTemplates] = useState<LayoutTemplate[]>([]);
  const [editingLayoutTemplate, setEditingLayoutTemplate] = useState<LayoutTemplate | null>(null);
  const [sqlQueries, setSqlQueries] = useState<SQLQuery[]>([]);
  const [workflowTimeline, setWorkflowTimeline] = useState<WorkflowTimeline>(DEFAULT_WORKFLOW_TIMELINE);
  const [storageLinks, setStorageLinks] = useState<StorageLink[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newNote, setNewNote] = useState("");
  const [newComment, setNewComment] = useState("");
  const [newSQLQuery, setNewSQLQuery] = useState("");
  const [newSQLVersion, setNewSQLVersion] = useState("");
  const [newSQLChangeDesc, setNewSQLChangeDesc] = useState("");
  const [emailTemplate, setEmailTemplate] = useState<EmailTemplate>(DEFAULT_EMAIL_TEMPLATE);
  const [configData, setConfigData] = useState<AdminConfigData | null>(null);
  const [availableEmailTemplates, setAvailableEmailTemplates] = useState<EmailTemplateSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentUserRecord = useMemo(
    () => getPreferredCurrentUser(configData),
    [configData],
  );
  const currentUser = currentUserRecord.name;
  const currentUserRole = formatRoleLabel(currentUserRecord.role);
  const dueDayOptions = useMemo(
    () => getDueDayOptions(formData.frequency),
    [formData.frequency],
  );
  const payorOptions = useMemo(
    () => getDropdownValues(configData, "payor", [formData.payor || "Medicaid"]),
    [configData, formData.payor],
  );
  const stateOptions = useMemo(
    () => getDropdownValues(configData, "state", [formData.state || "MN"]),
    [configData, formData.state],
  );
  const lobOptions = useMemo(
    () => getDropdownValues(configData, "lob", [formData.lob || "Individual"]),
    [configData, formData.lob],
  );
  const regulatoryBodyOptions = useMemo(
    () =>
      getDropdownValues(configData, "regulatoryBody", [
        formData.regulatory_body || "SEC",
      ]),
    [configData, formData.regulatory_body],
  );
  const frequencyOptions = useMemo(
    () =>
      getDropdownValues(configData, "frequency", [formData.frequency || "Monthly"])
        .map(normalizeFrequency)
        .filter((value, index, array) => array.indexOf(value) === index),
    [configData, formData.frequency],
  );
  const slaProfileOptions = useMemo(
    () => configData?.slaProfiles.map((option) => ({ id: option.id, name: option.name })) ?? [],
    [configData],
  );
  const submissionChannelOptions = useMemo(
    () =>
      getDropdownValues(configData, "submissionChannel", [
        formData.submission_channel || "API",
      ]),
    [configData, formData.submission_channel],
  );
  const approverOptions = useMemo(() => {
    return buildApproverOptions(configData, workflowSteps, currentUserRecord);
  }, [configData, currentUserRecord, workflowSteps]);
  const approverRoleOptions = useMemo(() => {
    return buildApproverRoleOptions(configData, workflowSteps);
  }, [configData, workflowSteps]);
  const emailTemplateChoices = useMemo(() => {
    return buildEmailTemplateChoices(workflowSteps, availableEmailTemplates);
  }, [availableEmailTemplates, workflowSteps]);
  const approvalPolicyOptions = useMemo(
    () => configData?.approvalPolicies ?? [],
    [configData],
  );
  const activeLayoutTemplates = useMemo(
    () => getActiveLayoutTemplates(layoutTemplates),
    [layoutTemplates],
  );
  const totalDaysNeeded = getWorkflowTimelineDays(workflowTimeline);

  useReportCatalogFormLoader({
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
  });

  return {
    isEditing,
    activeTab,
    formData,
    workflowSteps,
    layoutTemplates,
    editingLayoutTemplate,
    sqlQueries,
    workflowTimeline,
    storageLinks,
    notes,
    comments,
    newNote,
    newComment,
    newSQLQuery,
    newSQLVersion,
    newSQLChangeDesc,
    emailTemplate,
    isLoading,
    isSaving,
    errorMessage,
    currentUserRecord,
    currentUser,
    currentUserRole,
    dueDayOptions,
    payorOptions,
    stateOptions,
    lobOptions,
    regulatoryBodyOptions,
    frequencyOptions,
    slaProfileOptions,
    submissionChannelOptions,
    approverOptions,
    approverRoleOptions,
    emailTemplateChoices,
    approvalPolicyOptions,
    activeLayoutTemplates,
    totalDaysNeeded,
    setActiveTab,
    setFormData,
    setWorkflowSteps,
    setLayoutTemplates,
    setEditingLayoutTemplate,
    setSqlQueries,
    setWorkflowTimeline,
    setStorageLinks,
    setNotes,
    setComments,
    setNewNote,
    setNewComment,
    setNewSQLQuery,
    setNewSQLVersion,
    setNewSQLChangeDesc,
    setEmailTemplate,
    setIsSaving,
    setErrorMessage,
  };
}
