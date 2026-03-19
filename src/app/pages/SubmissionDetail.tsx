import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  CheckCircle,
  Clock,
  Download,
  FileText,
  GitBranch,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Upload,
  User,
  XCircle,
} from "lucide-react";

import {
  addSubmissionArtifact,
  addSubmissionComment,
  addSubmissionTask,
  applySubmissionApproval,
  applySubmissionAction,
  archiveSubmissionArtifact,
  fetchSubmissionDetail,
  updateSubmissionTask,
} from "../lib/rrlmsApi";
import { openExternalUrl } from "../lib/download";
import {
  displayWorkflowState,
  formatReportingPeriod,
  type SlaStatus,
  type SubmissionActionRecord,
  type SubmissionApprovalStep,
  type SubmissionDetailData,
  type SubmissionTask,
} from "../lib/rrlmsModels";
import { getSubmissionOverallSlaStatus } from "../lib/submissionSla";
import { LoadingScreen } from "../components/ui/LoadingScreen";

type ArtifactType =
  | "REPORT_PACKAGE"
  | "SUPPORTING_DOC"
  | "APPROVAL_EVIDENCE"
  | "CORRESPONDENCE";

type SubmissionActionType =
  | "EXTENSION_REQUESTED"
  | "EXTENSION_APPROVED"
  | "SUBMITTED_TO_STATE"
  | "RETURNED_BY_STATE"
  | "ACCEPTED_BY_STATE"
  | "RESUBMISSION_CREATED"
  | "SANCTION_RECORDED"
  | "CLOSE";

type SubmissionDetailTab =
  | "overview"
  | "workflow"
  | "work-items"
  | "filing"
  | "activity";

const SUBMISSION_ACTION_OPTIONS: Array<{
  value: SubmissionActionType;
  label: string;
  description: string;
  requiresEffectiveDate?: boolean;
  effectiveDateLabel?: string;
}> = [
  {
    value: "EXTENSION_REQUESTED",
    label: "Request Extension",
    description: "Record an extension request and optionally move the due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "EXTENSION_APPROVED",
    label: "Approve Extension",
    description: "Approve an extension and apply the new due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "SUBMITTED_TO_STATE",
    label: "Submit to State",
    description: "Record the external filing date once the internally approved package is submitted.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Submission Date",
  },
  {
    value: "RETURNED_BY_STATE",
    label: "Returned by State",
    description: "Reopen the same submission when the regulator returns it for correction or rework.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Return Date",
  },
  {
    value: "ACCEPTED_BY_STATE",
    label: "Accepted by State",
    description: "Mark the submission as fully accepted and complete after external review.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Acceptance Date",
  },
  {
    value: "RESUBMISSION_CREATED",
    label: "Create Resubmission",
    description: "Create a new resubmission record from the current submission.",
  },
  {
    value: "SANCTION_RECORDED",
    label: "Record Sanction",
    description: "Capture a sanction or remediation event on the submission.",
  },
  {
    value: "CLOSE",
    label: "Close Submission",
    description: "Close the submission and stop further workflow progression.",
  },
];

function getWorkflowStateColor(state: string) {
  switch (state) {
    case "ANALYST_PRODUCTION":
      return "bg-blue-100 text-blue-800";
    case "REGULATORY_REVIEW":
      return "bg-purple-100 text-purple-800";
    case "BUSINESS_OWNER_REVIEW":
      return "bg-yellow-100 text-yellow-800";
    case "PLAN_APPROVAL":
      return "bg-orange-100 text-orange-800";
    case "READY_TO_SUBMIT":
      return "bg-emerald-100 text-emerald-800";
    case "SUBMITTED_TO_STATE":
      return "bg-cyan-100 text-cyan-800";
    case "RETURNED_BY_STATE":
      return "bg-rose-100 text-rose-800";
    case "ACCEPTED_BY_STATE":
      return "bg-green-100 text-green-800";
    case "SUBMITTED":
      return "bg-green-100 text-green-800";
    case "CLOSED":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function formatSubmissionActionLabel(actionType: string) {
  const labels: Record<string, string> = {
    EXTENSION_REQUESTED: "Extension Requested",
    EXTENSION_APPROVED: "Extension Approved",
    SUBMITTED_TO_STATE: "Submitted to State",
    RETURNED_BY_STATE: "Returned by State",
    ACCEPTED_BY_STATE: "Accepted by State",
    RESUBMISSION_CREATED: "Resubmission Created",
    SANCTION_RECORDED: "Sanction Recorded",
    CLOSE: "Close Submission",
  };
  return (
    labels[actionType] ??
    actionType
      .toLowerCase()
      .split("_")
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" ")
  );
}

function getSubmissionActionBadgeClass(actionType: string) {
  switch (actionType) {
    case "SUBMITTED_TO_STATE":
      return "bg-cyan-100 text-cyan-800";
    case "RETURNED_BY_STATE":
      return "bg-rose-100 text-rose-800";
    case "ACCEPTED_BY_STATE":
      return "bg-green-100 text-green-800";
    case "RESUBMISSION_CREATED":
      return "bg-amber-100 text-amber-800";
    case "EXTENSION_REQUESTED":
    case "EXTENSION_APPROVED":
      return "bg-violet-100 text-violet-800";
    case "CLOSE":
      return "bg-slate-200 text-slate-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getTaskStatusColor(status: SubmissionTask["status"]) {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-800";
    case "TODO":
      return "bg-gray-100 text-gray-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function getTaskStatusIcon(status: SubmissionTask["status"]) {
  switch (status) {
    case "COMPLETED":
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case "IN_PROGRESS":
      return <Clock className="h-4 w-4 text-blue-600" />;
    case "TODO":
      return <Clock className="h-4 w-4 text-gray-600" />;
    case "CANCELLED":
      return <XCircle className="h-4 w-4 text-red-600" />;
    default:
      return <Clock className="h-4 w-4 text-gray-600" />;
  }
}

function getSlaBadge(status: SlaStatus, daysUntilDue?: number) {
  switch (status) {
    case "OVERDUE":
      return {
        className: "bg-red-100 text-red-800",
        label:
          typeof daysUntilDue === "number"
            ? `Overdue (${Math.abs(daysUntilDue)}d)`
            : "Overdue",
      };
    case "AT_RISK":
      return {
        className: "bg-orange-100 text-orange-800",
        label:
          typeof daysUntilDue === "number"
            ? `At Risk (${daysUntilDue}d)`
            : "At Risk",
      };
    case "COMPLETED":
      return {
        className: "bg-green-100 text-green-800",
        label: "Completed",
      };
    case "REJECTED":
      return {
        className: "bg-slate-200 text-slate-700",
        label: "Rejected",
      };
    default:
      return {
        className: "bg-blue-100 text-blue-800",
        label:
          typeof daysUntilDue === "number"
            ? `Normal (${daysUntilDue}d)`
            : "Normal",
      };
  }
}

function getApprovalStatusColor(status: SubmissionApprovalStep["status"]) {
  switch (status) {
    case "Approved":
      return "bg-green-100 text-green-800";
    case "Rejected":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function MetricCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function SectionPanel({
  title,
  icon,
  description,
  action,
  children,
}: {
  title: string;
  icon: ReactNode;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-800">
            {icon}
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function EmptyPanelState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
      {message}
    </div>
  );
}

export function SubmissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<SubmissionDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState<SubmissionDetailTab>("overview");

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showArtifactModal, setShowArtifactModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApprovalStep, setSelectedApprovalStep] =
    useState<SubmissionApprovalStep | null>(null);

  const [newComment, setNewComment] = useState("");
  const [taskFormData, setTaskFormData] = useState({
    task_name: "",
    assignee: "",
    due_date: new Date().toISOString().split("T")[0],
    description: "",
  });
  const [artifactFormData, setArtifactFormData] = useState({
    artifact_name: "",
    artifact_url: "",
    artifact_type: "REPORT_PACKAGE" as ArtifactType,
    version: "v1.0",
    file_size: "1.2 MB",
  });
  const [approvalFormData, setApprovalFormData] = useState({
    decision: "Approved" as "Approved" | "Rejected",
    comments: "",
  });
  const [submissionActionForm, setSubmissionActionForm] = useState({
    action: "EXTENSION_REQUESTED" as SubmissionActionType,
    effective_date: "",
    reason: "",
    comments: "",
  });

  async function loadDetail() {
    if (!id) {
      setErrorMessage("Submission ID is missing.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchSubmissionDetail(id);
      setDetail(data);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load submission detail.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadDetail();
  }, [id]);

  const taskAssignees = useMemo(() => {
    if (!detail) {
      return [];
    }

    return Array.from(
      new Set([
        detail.submission.assigned_analyst,
        ...detail.tasks.map((task) => task.assignee),
        ...detail.approval_steps.map((step) => step.approver_name),
      ]),
    ).filter(Boolean);
  }, [detail]);

  useEffect(() => {
    if (!detail) {
      return;
    }

    setTaskFormData((current) => ({
      ...current,
      assignee: current.assignee || detail.submission.assigned_analyst,
      due_date: current.due_date || detail.submission.due_to_plan,
    }));
  }, [detail]);

  async function handleAddTask(event: React.FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }

    try {
      const nextDetail = await addSubmissionTask(detail.submission.id, taskFormData);
      setDetail(nextDetail);
      setNotice("Task added successfully.");
      setShowTaskModal(false);
      setTaskFormData({
        task_name: "",
        assignee: detail.submission.assigned_analyst,
        due_date: detail.submission.due_to_plan,
        description: "",
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to add task.");
    }
  }

  async function handleUpdateTaskStatus(taskId: string, status: SubmissionTask["status"]) {
    if (!detail) {
      return;
    }

    const task = detail.tasks.find((item) => item.id === taskId);
    if (!task) {
      return;
    }

    try {
      const nextDetail = await updateSubmissionTask(detail.submission.id, taskId, {
        status,
        assignee: task.assignee,
        due_date: task.due_date,
        description: task.description,
      });
      setDetail(nextDetail);
      setNotice(`Task status updated to ${status.replaceAll("_", " ")}.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update task.");
    }
  }

  async function handleAddArtifact(event: React.FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }

    try {
      const nextDetail = await addSubmissionArtifact(detail.submission.id, artifactFormData);
      setDetail(nextDetail);
      setNotice("Artifact uploaded successfully.");
      setShowArtifactModal(false);
      setArtifactFormData({
        artifact_name: "",
        artifact_url: "",
        artifact_type: "REPORT_PACKAGE",
        version: "v1.0",
        file_size: "1.2 MB",
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to upload artifact.");
    }
  }

  async function handleArchiveArtifact(artifactId: string) {
    if (!detail) {
      return;
    }

    if (!window.confirm("Archive this artifact?")) {
      return;
    }

    try {
      const nextDetail = await archiveSubmissionArtifact(detail.submission.id, artifactId);
      setDetail(nextDetail);
      setNotice("Artifact archived successfully.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to archive artifact.");
    }
  }

  async function handleAddComment(event: React.FormEvent) {
    event.preventDefault();
    if (!detail || newComment.trim() === "") {
      return;
    }

    try {
      const nextDetail = await addSubmissionComment(detail.submission.id, {
        content: newComment.trim(),
      });
      setDetail(nextDetail);
      setNotice("Comment posted successfully.");
      setNewComment("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to post comment.");
    }
  }

  async function handleApprovalAction(event: React.FormEvent) {
    event.preventDefault();
    if (!detail || !selectedApprovalStep) {
      return;
    }

    try {
      const nextDetail = await applySubmissionApproval(
        detail.submission.id,
        selectedApprovalStep.id,
        approvalFormData,
      );
      setDetail(nextDetail);
      setNotice(`Approval decision recorded as ${approvalFormData.decision}.`);
      setShowApprovalModal(false);
      setSelectedApprovalStep(null);
      setApprovalFormData({ decision: "Approved", comments: "" });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to submit approval decision.");
    }
  }

  async function handleSubmissionAction(event: React.FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }

    const selectedAction = SUBMISSION_ACTION_OPTIONS.find(
      (option) => option.value === submissionActionForm.action,
    );
    const metadata: Record<string, string> = {};
    if (
      submissionActionForm.effective_date &&
      (submissionActionForm.action === "EXTENSION_REQUESTED" ||
        submissionActionForm.action === "EXTENSION_APPROVED")
    ) {
      metadata.new_due_to_state = submissionActionForm.effective_date;
    }

    try {
      const nextDetail = await applySubmissionAction(detail.submission.id, {
        action: submissionActionForm.action,
        effective_date: submissionActionForm.effective_date || null,
        reason: submissionActionForm.reason,
        comments: submissionActionForm.comments,
        metadata,
      });
      setDetail(nextDetail);
      setNotice(
        `${selectedAction?.label ?? submissionActionForm.action} completed successfully.`,
      );
      setSubmissionActionForm((current) => ({
        ...current,
        effective_date: "",
        reason: "",
        comments: "",
      }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to apply submission action.",
      );
    }
  }

  if (isLoading) {
    return (
      <div className="bg-[#e8f5f0] p-6">
        <div className="mx-auto max-w-[96rem]">
          <LoadingScreen message="Loading submission details..." minHeight="400px" />
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="bg-[#e8f5f0] p-6">
        <div className="mx-auto max-w-[96rem] space-y-4">
          <button
            onClick={() => navigate("/submission-queue")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Submission Queue
          </button>
          <div className="rounded-lg bg-white px-6 py-12 text-center shadow-sm">
            <p className="text-gray-700">{errorMessage || "Submission not found."}</p>
          </div>
        </div>
      </div>
    );
  }

  const { submission, tasks, artifacts, approval_steps, comments, activity_log, actions } = detail;
  const selectedSubmissionAction =
    SUBMISSION_ACTION_OPTIONS.find(
      (option) => option.value === submissionActionForm.action,
    ) ?? SUBMISSION_ACTION_OPTIONS[0];
  const overallSlaStatus = getSubmissionOverallSlaStatus(submission);
  const overallSlaBadge = getSlaBadge(overallSlaStatus);
  const submissionSlaBadge = getSlaBadge(submission.submission_sla_status);
  const approvalSlaBadge = getSlaBadge(submission.approval_sla_status);
  const taskSlaBadge = getSlaBadge(submission.task_sla_status);
  const hasOverdueTimeline = overallSlaStatus === "OVERDUE";
  const hasAtRiskTimeline = overallSlaStatus === "AT_RISK";
  const pendingApprovalCount = approval_steps.filter((step) => step.status === "Pending").length;
  const activeArtifactCount = artifacts.filter((artifact) => artifact.status !== "Archived").length;
  const currentApprovalStep =
    approval_steps.find((step) => step.is_current_step && step.status === "Pending") ?? null;
  const latestSubmissionAction = actions[0] ?? null;
  const tabs = [
    { id: "overview" as const, name: "Overview", icon: FileText },
    {
      id: "workflow" as const,
      name: "Workflow",
      icon: GitBranch,
      badge: pendingApprovalCount,
    },
    {
      id: "work-items" as const,
      name: "Work Items",
      icon: CheckCheck,
      badge: submission.open_task_count,
    },
    {
      id: "filing" as const,
      name: "Filing",
      icon: Send,
      badge: actions.length,
    },
    {
      id: "activity" as const,
      name: "Activity",
      icon: MessageSquare,
      badge: comments.length,
    },
  ];

  function renderCommentsPanel() {
    return (
      <div className="xl:sticky xl:top-32">
        <SectionPanel
          title="Comments"
          icon={<MessageSquare className="h-5 w-5 text-[#2d8b5f]" />}
          description={`Shared submission thread available from every detail tab (${comments.length} ${comments.length === 1 ? "comment" : "comments"}).`}
        >
          <form onSubmit={handleAddComment} className="mb-5 space-y-3">
            <label htmlFor="submission-comment-input" className="block text-sm font-medium text-gray-700">
              Add Comment
            </label>
            <textarea
              id="submission-comment-input"
              value={newComment}
              onChange={(event) => setNewComment(event.target.value)}
              placeholder="Add a comment for this submission..."
              rows={3}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            />
            <button
              type="submit"
              className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
            >
              <Send className="h-4 w-4" />
              Post Comment
            </button>
          </form>

          {comments.length === 0 ? (
            <EmptyPanelState message="No comments have been recorded for this submission yet." />
          ) : (
            <div className="max-h-[32rem] space-y-3 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border-l-4 border-[#2d8b5f] bg-gray-50 p-3"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-semibold text-gray-800">{comment.author}</span>
                    <span className="text-xs text-gray-500">/ {comment.author_role}</span>
                  </div>
                  <p className="mb-1 text-sm text-gray-700">{comment.content}</p>
                  <p className="text-xs text-gray-500">{comment.created_at}</p>
                </div>
              ))}
            </div>
          )}
        </SectionPanel>
      </div>
    );
  }

  return (
    <div className="bg-[#e8f5f0] pb-64">
      <div className="sticky top-0 z-20 bg-white shadow-sm">
        <div className="mx-auto max-w-[96rem] px-6 py-4">
          <button
            onClick={() => navigate("/submission-queue")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Submission Queue
          </button>

          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2d8b5f]">
                  Submission Detail
                </p>
                <h1 className="mt-2 text-2xl font-bold text-gray-800">{submission.report_name}</h1>
                <p className="mt-1 text-sm text-gray-600">Submission ID: {submission.submission_id}</p>
              </div>

              <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                <span className="rounded-full bg-slate-100 px-3 py-1.5">
                  {submission.payor} / {submission.state} / {submission.lob}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1.5">
                  Period: {formatReportingPeriod(submission)}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1.5">
                  Layout:{" "}
                  <span className="font-semibold text-purple-700">
                    {submission.layout_version || "Not assigned"}
                  </span>
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1.5">
                  Format: {submission.report_format || "Not selected"}
                </span>
                {submission.lifecycle_flagged ? (
                  <span className="rounded-full bg-amber-100 px-3 py-1.5 font-semibold text-amber-800">
                    Lifecycle Flag: {submission.lifecycle_flag_reason || "Tracked"}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2 xl:w-[30rem]">
              <div className="rounded-lg border border-gray-200 bg-slate-50 px-4 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getWorkflowStateColor(
                      submission.workflow_state,
                    )}`}
                  >
                    {displayWorkflowState(submission.workflow_state)}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${overallSlaBadge.className}`}
                  >
                    {overallSlaBadge.label}
                  </span>
                </div>
                <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                  <p>Next Due: {submission.next_due_at ?? submission.due_to_state}</p>
                  <p>
                    Current Step:{" "}
                    {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                  </p>
                  <p>Status: {submission.status}</p>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white px-4 py-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Current Owner
                </div>
                <div className="mt-1 text-sm font-semibold text-gray-900">
                  {submission.current_owner_name || submission.assigned_analyst || "-"}
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {submission.current_owner_role || "Assigned analyst"}
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {submission.pending_approval_count} pending approvals / {submission.open_task_count} open tasks / {submission.alert_count} alerts
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[96rem] px-6">
          <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`submission-detail-tab-${tab.id}`}
                  className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "border-b-2 border-[#2d8b5f] bg-[#e8f5f0] text-[#2d8b5f]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.name}
                  {tab.badge && tab.badge > 0 ? (
                    <span className="ml-1 rounded-full bg-blue-500 px-1.5 py-0.5 text-xs text-white">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[96rem] px-6 py-8">
        <div className="space-y-4">
          {notice && (
            <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {notice}
            </div>
          )}

          {errorMessage && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          {hasOverdueTimeline && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              SLA attention required. This submission has at least one overdue submission, approval, or task timeline.
            </div>
          )}

          {hasAtRiskTimeline && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              SLA risk detected. One or more submission timelines are approaching their due date.
            </div>
          )}
        </div>

        {activeTab === "overview" && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
                <MetricCard label="Current Owner">
                  <div className="font-semibold text-gray-900">
                    {submission.current_owner_name || submission.assigned_analyst || "-"}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    {submission.current_owner_role || "Assigned analyst"}
                  </div>
                </MetricCard>

                <MetricCard label="Current Step">
                  <div className="font-semibold text-gray-900">
                    {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                  </div>
                </MetricCard>

                <MetricCard label="Next Due">
                  <div className="font-semibold text-gray-900">
                    {submission.next_due_at ?? submission.due_to_state}
                  </div>
                </MetricCard>

                <MetricCard label="Approval SLA">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${approvalSlaBadge.className}`}
                  >
                    {approvalSlaBadge.label}
                  </span>
                </MetricCard>

                <MetricCard label="Task SLA">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${taskSlaBadge.className}`}
                  >
                    {taskSlaBadge.label}
                  </span>
                </MetricCard>

                <MetricCard label="Operational Alerts">
                  <div className="font-semibold text-gray-900">{submission.alert_count}</div>
                  <div className="mt-1 text-xs text-gray-500">
                    {submission.open_task_count} open tasks
                  </div>
                </MetricCard>
              </div>

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(22rem,1fr)]">
                <SectionPanel
                  title="Submission Snapshot"
                  icon={<FileText className="h-5 w-5 text-[#2d8b5f]" />}
                  description="Core filing context, internal due dates, and delivery configuration for this submission."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Coverage
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.payor} / {submission.state} / {submission.lob}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Reporting Period
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {formatReportingPeriod(submission)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Layout Version
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.layout_version || "Not assigned"}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Report Format
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.report_format || "Not selected"}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Due to State
                      </div>
                      <div className="mt-1 font-medium text-gray-900">{submission.due_to_state}</div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Due to Plan
                      </div>
                      <div className="mt-1 font-medium text-gray-900">{submission.due_to_plan}</div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Internal Data Ready
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.internal_data_ready}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Submitted Date
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.submitted_date || "Not submitted"}
                      </div>
                    </div>
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Operational Signals"
                  icon={<AlertCircle className="h-5 w-5 text-[#2d8b5f]" />}
                  description="Keep ownership, risk, and lifecycle markers visible without scanning the full record."
                >
                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="rounded-lg bg-slate-50 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submissionSlaBadge.className}`}
                        >
                          Submission SLA: {submissionSlaBadge.label}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${overallSlaBadge.className}`}
                        >
                          Overall: {overallSlaBadge.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-gray-600">Status: {submission.status}</p>
                    </div>

                    <div className="grid gap-3">
                      <div className="rounded-lg border border-gray-200 px-4 py-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Current Step
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 px-4 py-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Next Due
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {submission.next_due_at ?? submission.due_to_state}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 px-4 py-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Workflow Load
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {submission.pending_approval_count} pending approvals
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {submission.open_task_count} open tasks / {activeArtifactCount} active artifacts
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 px-4 py-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Lifecycle Flag
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {submission.lifecycle_flagged
                            ? submission.lifecycle_flag_reason || "Tracked"
                            : "No active lifecycle flag"}
                        </div>
                      </div>
                    </div>

                    {latestSubmissionAction ? (
                      <div className="rounded-lg border border-gray-200 px-4 py-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Latest Lifecycle Event
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {formatSubmissionActionLabel(latestSubmissionAction.action_type)}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {latestSubmissionAction.effective_date || latestSubmissionAction.created_at} / {latestSubmissionAction.created_by}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </SectionPanel>
              </div>
            </div>

            {renderCommentsPanel()}
          </div>
        )}

        {activeTab === "workflow" && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(24rem,1fr)]">
            <SectionPanel
              title="Approval Workflow"
              icon={<GitBranch className="h-5 w-5 text-[#2d8b5f]" />}
              description="Track the current approval owner, step deadlines, and recorded decisions."
            >
              {approval_steps.length === 0 ? (
                <EmptyPanelState message="No approval workflow steps were returned for this submission." />
              ) : (
                <div className="space-y-3">
                  {approval_steps.map((step) => {
                    const stepSlaBadge = getSlaBadge(step.sla_status);

                    return (
                      <div
                        key={step.id}
                        data-testid={`submission-approval-${step.id}`}
                        className={`rounded-lg border p-4 ${
                          step.is_current_step
                            ? "border-[#b6dcc9] bg-[#f5fbf7]"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="flex items-start gap-4">
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                                step.status === "Approved"
                                  ? "bg-green-600 text-white"
                                  : step.status === "Rejected"
                                    ? "bg-red-600 text-white"
                                    : step.is_current_step
                                      ? "bg-[#2d8b5f] text-white"
                                      : "bg-gray-200 text-gray-700"
                              }`}
                            >
                              {step.status === "Approved" ? (
                                <CheckCircle className="h-5 w-5" />
                              ) : step.status === "Rejected" ? (
                                <XCircle className="h-5 w-5" />
                              ) : (
                                step.step_order
                              )}
                            </div>

                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-gray-900">{step.step_name}</h3>
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getApprovalStatusColor(
                                    step.status,
                                  )}`}
                                >
                                  {step.status}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${stepSlaBadge.className}`}
                                >
                                  {stepSlaBadge.label}
                                </span>
                                {step.is_current_step ? (
                                  <span className="rounded-full bg-[#2d8b5f] px-2.5 py-1 text-xs font-semibold text-white">
                                    Current
                                  </span>
                                ) : null}
                              </div>

                              <div className="grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                                <p>
                                  {step.approver_name} / {step.approver_role}
                                </p>
                                <p>Due: {step.due_date ?? "-"}</p>
                                {step.approved_at ? (
                                  <p className="sm:col-span-2">
                                    {step.status} on {step.approved_at}
                                  </p>
                                ) : null}
                              </div>

                              {step.comments ? (
                                <div className="rounded-md bg-gray-50 px-3 py-2 text-sm italic text-gray-700">
                                  "{step.comments}"
                                </div>
                              ) : null}
                            </div>
                          </div>

                          {step.status === "Pending" && step.is_current_step ? (
                            <button
                              onClick={() => {
                                setSelectedApprovalStep(step);
                                setShowApprovalModal(true);
                              }}
                              className="rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
                            >
                              Review
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionPanel>

            <div className="space-y-6">
              <SectionPanel
                title="Workflow Snapshot"
                icon={<GitBranch className="h-5 w-5 text-[#2d8b5f]" />}
                description="Review the active approval owner, due dates, and operational load next to the approval path."
              >
                <div className="space-y-4 text-sm text-gray-700">
                  <div className="rounded-lg bg-slate-50 px-4 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getWorkflowStateColor(
                          submission.workflow_state,
                        )}`}
                      >
                        {displayWorkflowState(submission.workflow_state)}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${overallSlaBadge.className}`}
                      >
                        {overallSlaBadge.label}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                      <p>
                        Current Step:{" "}
                        {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                      </p>
                      <p>Current Owner: {submission.current_owner_name || submission.assigned_analyst || "-"}</p>
                      <p>Next Due: {submission.next_due_at ?? submission.due_to_state}</p>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Pending Approvals
                      </div>
                      <div className="mt-1 font-medium text-gray-900">{pendingApprovalCount}</div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Current Owner Role
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.current_owner_role || "Assigned analyst"}
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Open Tasks / Alerts
                      </div>
                      <div className="mt-1 font-medium text-gray-900">
                        {submission.open_task_count} / {submission.alert_count}
                      </div>
                    </div>
                  </div>

                  {currentApprovalStep ? (
                    <div className="rounded-lg border border-[#b6dcc9] bg-[#f5fbf7] p-4">
                      <div className="flex flex-col gap-3">
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wide text-[#2d8b5f]">
                            Current Approval Step
                          </div>
                          <div className="mt-1 font-semibold text-gray-900">
                            {currentApprovalStep.step_name}
                          </div>
                          <div className="mt-1 text-sm text-gray-600">
                            {currentApprovalStep.approver_name} / {currentApprovalStep.approver_role}
                          </div>
                          <div className="mt-1 text-sm text-gray-600">
                            Due: {currentApprovalStep.due_date ?? "-"}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedApprovalStep(currentApprovalStep);
                            setShowApprovalModal(true);
                          }}
                          className="w-fit rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
                        >
                          Review Current Step
                        </button>
                      </div>
                    </div>
                  ) : (
                    <EmptyPanelState message="No current pending approval step requires action." />
                  )}
                </div>
              </SectionPanel>

              {renderCommentsPanel()}
            </div>
          </div>
        )}

        {activeTab === "work-items" && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
            <div className="space-y-6">
              <SectionPanel
                title="Tasks"
                icon={<CheckCheck className="h-5 w-5 text-[#2d8b5f]" />}
                action={
                  <button
                    onClick={() => setShowTaskModal(true)}
                    className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Task
                  </button>
                }
              >
                {tasks.length === 0 ? (
                  <EmptyPanelState message="No tasks have been created for this submission yet." />
                ) : (
                  <div className="space-y-3">
                    {tasks.map((task) => {
                      const taskSla = getSlaBadge(task.sla_status);

                      return (
                        <div
                          key={task.id}
                          data-testid={`submission-task-${task.id}`}
                          className="rounded-lg border border-gray-200 p-4"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex flex-1 items-start gap-3">
                              <div className="mt-0.5">{getTaskStatusIcon(task.status)}</div>
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-semibold text-gray-900">{task.task_name}</h3>
                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTaskStatusColor(
                                      task.status,
                                    )}`}
                                  >
                                    {task.status.replaceAll("_", " ")}
                                  </span>
                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${taskSla.className}`}
                                  >
                                    {taskSla.label}
                                  </span>
                                </div>

                                <div className="grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                                  <p>Assignee: {task.assignee}</p>
                                  <p>Due: {task.due_date}</p>
                                  {task.completed_at ? (
                                    <p className="sm:col-span-2">Completed: {task.completed_at}</p>
                                  ) : null}
                                </div>

                                {task.description ? (
                                  <p className="text-sm text-gray-700">{task.description}</p>
                                ) : null}
                              </div>
                            </div>

                            {task.status !== "CANCELLED" ? (
                              <select
                                value={task.status}
                                onChange={(event) =>
                                  void handleUpdateTaskStatus(
                                    task.id,
                                    event.target.value as SubmissionTask["status"],
                                  )
                                }
                                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                                title="Update task status"
                              >
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                              </select>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionPanel>

              <SectionPanel
                title="Artifacts"
                icon={<FileText className="h-5 w-5 text-[#2d8b5f]" />}
                action={
                  <button
                    onClick={() => setShowArtifactModal(true)}
                    className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Artifact
                  </button>
                }
              >
                {artifacts.length === 0 ? (
                  <EmptyPanelState message="No artifacts have been uploaded for this submission yet." />
                ) : (
                  <div className="space-y-3">
                    {artifacts.map((artifact) => (
                      <div
                        key={artifact.id}
                        data-testid={`submission-artifact-${artifact.id}`}
                        className="rounded-lg border border-gray-200 p-4"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="flex flex-1 items-start gap-3">
                            <div className="mt-0.5 rounded-lg bg-slate-100 p-2">
                              <FileText className="h-4 w-4 text-gray-500" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-gray-900">
                                  {artifact.artifact_name}
                                </h3>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                                  {artifact.status}
                                </span>
                              </div>

                              <div className="grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                                <p>Type: {artifact.artifact_type}</p>
                                <p>Version: {artifact.version}</p>
                                <p>Uploaded by: {artifact.uploaded_by}</p>
                                <p>Uploaded at: {artifact.uploaded_at}</p>
                                <p className="sm:col-span-2">Size: {artifact.file_size || "-"}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                try {
                                  openExternalUrl(artifact.artifact_url);
                                  setErrorMessage("");
                                } catch (error) {
                                  setErrorMessage(
                                    error instanceof Error ? error.message : "Unable to open artifact link.",
                                  );
                                }
                              }}
                              className="rounded p-2 text-blue-600 hover:bg-blue-50"
                              title="Download"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            {artifact.status !== "Archived" ? (
                              <button
                                onClick={() => void handleArchiveArtifact(artifact.id)}
                                className="rounded p-2 text-red-600 hover:bg-red-50"
                                title="Archive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionPanel>
            </div>

            {renderCommentsPanel()}
          </div>
        )}

        {activeTab === "filing" && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(22rem,1fr)]">
            <SectionPanel
              title="Lifecycle History"
              icon={<Clock className="h-5 w-5 text-[#2d8b5f]" />}
              description="A structured ledger of external submission and reopen events for this submission."
            >
              {actions.length === 0 ? (
                <EmptyPanelState message="No lifecycle actions have been recorded for this submission yet." />
              ) : (
                <div className="space-y-3">
                  {actions.map((action: SubmissionActionRecord) => {
                    const relatedSubmissionId =
                      typeof action.metadata_json.related_submission_id === "string"
                        ? action.metadata_json.related_submission_id
                        : "";
                    const relatedSubmissionDisplayId =
                      typeof action.metadata_json.related_submission_display_id === "string"
                        ? action.metadata_json.related_submission_display_id
                        : relatedSubmissionId;

                    return (
                      <div key={action.id} className="rounded-lg border border-gray-200 p-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getSubmissionActionBadgeClass(
                                action.action_type,
                              )}`}
                            >
                              {formatSubmissionActionLabel(action.action_type)}
                            </span>
                            <span className="text-xs text-gray-500">
                              {action.effective_date || action.created_at}
                            </span>
                            <span className="text-xs text-gray-500">
                              by {action.created_by}
                            </span>
                          </div>

                          {action.reason ? (
                            <div className="text-sm font-medium text-gray-800">
                              {action.reason}
                            </div>
                          ) : null}

                          {action.comments ? (
                            <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-gray-700">
                              {action.comments}
                            </div>
                          ) : null}

                          {relatedSubmissionId ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/submission/${relatedSubmissionId}`)}
                              className="w-fit text-sm font-medium text-blue-700 hover:text-blue-900"
                            >
                              Open related submission: {relatedSubmissionDisplayId}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionPanel>

            <div className="space-y-6">
              <SectionPanel
                title="Filing Snapshot"
                icon={<AlertCircle className="h-5 w-5 text-[#2d8b5f]" />}
                description="Track the external filing state, next regulator milestone, and the latest recorded event."
              >
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="rounded-lg bg-slate-50 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submissionSlaBadge.className}`}
                      >
                        {submissionSlaBadge.label}
                      </span>
                      <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {submission.status}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg border border-gray-200 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Due to State
                    </div>
                    <div className="mt-1 font-medium text-gray-900">{submission.due_to_state}</div>
                  </div>
                  <div className="rounded-lg border border-gray-200 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Submitted Date
                    </div>
                    <div className="mt-1 font-medium text-gray-900">
                      {submission.submitted_date || "Not submitted"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-gray-200 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Latest Lifecycle Event
                    </div>
                    <div className="mt-1 font-medium text-gray-900">
                      {latestSubmissionAction
                        ? formatSubmissionActionLabel(latestSubmissionAction.action_type)
                        : "No recorded lifecycle event"}
                    </div>
                    {latestSubmissionAction ? (
                      <div className="mt-1 text-xs text-gray-500">
                        {latestSubmissionAction.effective_date || latestSubmissionAction.created_at} / {latestSubmissionAction.created_by}
                      </div>
                    ) : null}
                  </div>
                </div>
              </SectionPanel>

              <SectionPanel
                title="Submission Actions"
                icon={<AlertCircle className="h-5 w-5 text-[#2d8b5f]" />}
                description="Track the external filing lifecycle, reopen returned work, and record operational actions on the same submission."
              >
                <form onSubmit={handleSubmissionAction} className="space-y-4">
                  <div>
                    <label
                      htmlFor="submission-action-select"
                      className="mb-1 block text-sm font-medium text-gray-700"
                    >
                      Action
                    </label>
                    <select
                      id="submission-action-select"
                      value={submissionActionForm.action}
                      onChange={(event) =>
                        setSubmissionActionForm({
                          ...submissionActionForm,
                          action: event.target.value as SubmissionActionType,
                        })
                      }
                      data-testid="submission-action-select"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    >
                      {SUBMISSION_ACTION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <div className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-gray-600">
                      {selectedSubmissionAction.description}
                    </div>
                  </div>

                  {selectedSubmissionAction.requiresEffectiveDate ? (
                    <div>
                      <label
                        htmlFor="submission-action-effective-date"
                        className="mb-1 block text-sm font-medium text-gray-700"
                      >
                        {selectedSubmissionAction.effectiveDateLabel || "Effective Date"}
                      </label>
                      <input
                        id="submission-action-effective-date"
                        type="date"
                        value={submissionActionForm.effective_date}
                        onChange={(event) =>
                          setSubmissionActionForm({
                            ...submissionActionForm,
                            effective_date: event.target.value,
                          })
                        }
                        data-testid="submission-action-effective-date"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                  ) : null}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Reason
                    </label>
                    <input
                      type="text"
                      value={submissionActionForm.reason}
                      onChange={(event) =>
                        setSubmissionActionForm({
                          ...submissionActionForm,
                          reason: event.target.value,
                        })
                      }
                      data-testid="submission-action-reason"
                      placeholder="Provide a concise reason..."
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Comments
                    </label>
                    <textarea
                      value={submissionActionForm.comments}
                      onChange={(event) =>
                        setSubmissionActionForm({
                          ...submissionActionForm,
                          comments: event.target.value,
                        })
                      }
                      data-testid="submission-action-comments"
                      rows={3}
                      placeholder="Add action details for the audit trail..."
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                  </div>

                  <button
                    type="submit"
                    data-testid="submission-action-submit"
                    className="rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
                  >
                    Apply Action
                  </button>
                </form>
              </SectionPanel>

              {renderCommentsPanel()}
            </div>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
            <SectionPanel
              title="Activity Timeline"
              icon={<Clock className="h-5 w-5 text-[#2d8b5f]" />}
            >
              {activity_log.length === 0 ? (
                <EmptyPanelState message="No workflow activity has been recorded for this submission yet." />
              ) : (
                <div className="max-h-[28rem] space-y-4 overflow-y-auto pr-1">
                  {activity_log.map((activity) => (
                    <div key={activity.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="mt-2 h-2.5 w-2.5 rounded-full bg-[#2d8b5f]" />
                        <div className="mt-1 h-full w-0.5 bg-gray-200" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-semibold text-gray-800">{activity.action}</p>
                        <p className="mt-1 text-sm text-gray-600">{activity.details}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {activity.actor} / {activity.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionPanel>

            {renderCommentsPanel()}
          </div>
        )}
      </div>

      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">Add New Task</h2>
              <button
                onClick={() => setShowTaskModal(false)}
                className="text-gray-400 hover:text-gray-600"
                title="Close dialog"
                aria-label="Close dialog"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Task Name *</label>
                  <input
                    type="text"
                    value={taskFormData.task_name}
                    onChange={(event) =>
                      setTaskFormData({ ...taskFormData, task_name: event.target.value })
                    }
                    required
                    title="Task name"
                    placeholder="Data extraction and validation"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Assignee *</label>
                    <select
                      value={taskFormData.assignee}
                      onChange={(event) =>
                        setTaskFormData({ ...taskFormData, assignee: event.target.value })
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      title="Select task assignee"
                    >
                      {taskAssignees.map((assignee) => (
                        <option key={assignee} value={assignee}>
                          {assignee}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Due Date *</label>
                    <input
                      type="date"
                      value={taskFormData.due_date}
                      onChange={(event) =>
                        setTaskFormData({ ...taskFormData, due_date: event.target.value })
                      }
                      required
                      title="Task due date"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={taskFormData.description}
                    onChange={(event) =>
                      setTaskFormData({ ...taskFormData, description: event.target.value })
                    }
                    rows={3}
                    title="Task description"
                    placeholder="Describe the work required for this task"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showArtifactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">Upload Artifact</h2>
              <button
                onClick={() => setShowArtifactModal(false)}
                className="text-gray-400 hover:text-gray-600"
                title="Close dialog"
                aria-label="Close dialog"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddArtifact} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Artifact Name *</label>
                  <input
                    type="text"
                    value={artifactFormData.artifact_name}
                    onChange={(event) =>
                      setArtifactFormData({ ...artifactFormData, artifact_name: event.target.value })
                    }
                    required
                    title="Artifact name"
                    placeholder="Monthly_Enrollment_Report_Feb2026.xlsx"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Artifact URL / Path *</label>
                  <input
                    type="text"
                    value={artifactFormData.artifact_url}
                    onChange={(event) =>
                      setArtifactFormData({ ...artifactFormData, artifact_url: event.target.value })
                    }
                    required
                    title="Artifact URL"
                    placeholder="https://storage.example.com/report-package.xlsx"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Artifact Type *</label>
                    <select
                      value={artifactFormData.artifact_type}
                      onChange={(event) =>
                        setArtifactFormData({
                          ...artifactFormData,
                          artifact_type: event.target.value as ArtifactType,
                        })
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      title="Select artifact type"
                    >
                      <option value="REPORT_PACKAGE">Report Package</option>
                      <option value="SUPPORTING_DOC">Supporting Document</option>
                      <option value="APPROVAL_EVIDENCE">Approval Evidence</option>
                      <option value="CORRESPONDENCE">Correspondence</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Version</label>
                    <input
                      type="text"
                      value={artifactFormData.version}
                      onChange={(event) =>
                        setArtifactFormData({ ...artifactFormData, version: event.target.value })
                      }
                      title="Artifact version"
                      placeholder="v1.0"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowArtifactModal(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                >
                  Upload Artifact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showApprovalModal && selectedApprovalStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">Approval Decision</h2>
              <button
                onClick={() => setShowApprovalModal(false)}
                className="text-gray-400 hover:text-gray-600"
                title="Close dialog"
                aria-label="Close dialog"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleApprovalAction} className="p-6">
              <div className="mb-6 rounded-lg bg-gray-50 p-4">
                <h3 className="mb-2 font-semibold text-gray-800">{selectedApprovalStep.step_name}</h3>
                <p className="text-sm text-gray-600">
                  Approver: <strong>{selectedApprovalStep.approver_name}</strong> • {selectedApprovalStep.approver_role}
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Decision *</label>
                  <div className="flex gap-4">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="decision"
                        value="Approved"
                        checked={approvalFormData.decision === "Approved"}
                        onChange={(event) =>
                          setApprovalFormData({
                            ...approvalFormData,
                            decision: event.target.value as "Approved" | "Rejected",
                          })
                        }
                        className="text-green-600 focus:ring-green-500"
                      />
                      <span className="flex items-center gap-1 font-medium text-green-700">
                        <CheckCircle className="h-4 w-4" />
                        Approve
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="decision"
                        value="Rejected"
                        checked={approvalFormData.decision === "Rejected"}
                        onChange={(event) =>
                          setApprovalFormData({
                            ...approvalFormData,
                            decision: event.target.value as "Approved" | "Rejected",
                          })
                        }
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="flex items-center gap-1 font-medium text-red-700">
                        <XCircle className="h-4 w-4" />
                        Reject
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Comments {approvalFormData.decision === "Rejected" && "*"}
                  </label>
                  <textarea
                    value={approvalFormData.comments}
                    onChange={(event) =>
                      setApprovalFormData({ ...approvalFormData, comments: event.target.value })
                    }
                    required={approvalFormData.decision === "Rejected"}
                    rows={4}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    placeholder={
                      approvalFormData.decision === "Rejected"
                        ? "Please provide a reason for rejection..."
                        : "Add optional comments..."
                    }
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowApprovalModal(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`rounded-md px-6 py-2 text-white ${
                    approvalFormData.decision === "Approved"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  Submit {approvalFormData.decision}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
