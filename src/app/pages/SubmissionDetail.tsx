/**
 * Breadcrumbs: src > app > pages > SubmissionDetail
 * Purpose: Orchestrate the submission detail route without burying feature state or large JSX blocks in the page.
 * Public contract: Exports the route-level submission detail page component.
 */
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";

import {
  MetricCardGridSkeleton,
  PagePanelSkeleton,
  PageTabBarSkeleton,
  Skeleton,
} from "../components/ui/skeleton";
import { SubmissionActivityTab } from "../features/submission-detail/SubmissionActivityTab";
import { SubmissionApprovalModal } from "../features/submission-detail/SubmissionApprovalModal";
import { SubmissionArtifactModal } from "../features/submission-detail/SubmissionArtifactModal";
import { SubmissionCommentsPanel } from "../features/submission-detail/SubmissionCommentsPanel";
import { SubmissionDetailHeader } from "../features/submission-detail/SubmissionDetailHeader";
import { SubmissionFilingTab } from "../features/submission-detail/SubmissionFilingTab";
import { SubmissionOverviewTab } from "../features/submission-detail/SubmissionOverviewTab";
import { SubmissionTaskModal } from "../features/submission-detail/SubmissionTaskModal";
import { SubmissionWorkflowTab } from "../features/submission-detail/SubmissionWorkflowTab";
import { createDefaultApprovalFormData } from "../features/submission-detail/submissionDetailDefaults";
import { SUBMISSION_ACTION_OPTIONS } from "../features/submission-detail/submissionDetailOptions";
import {
  formatSubmissionActionLabel,
  getSubmissionActionBadgeClass,
  getTaskStatusColor,
  getTaskStatusIcon,
  getSlaBadge,
} from "../features/submission-detail/submissionDetailUi";
import { useSubmissionDetailPage } from "../features/submission-detail/useSubmissionDetailPage";
import { SubmissionWorkItemsTab } from "../features/submission-detail/SubmissionWorkItemsTab";

// Section: submission-detail tab orchestration and modal composition


export function SubmissionDetail() {
  const navigate = useNavigate();
  const page = useSubmissionDetailPage();

  if (page.isLoading) {
    return (
      <div className="bg-[color:var(--brand-surface)] pb-64">
        <div className="border-b border-gray-200 bg-white/95 shadow-sm">
          <div className="mx-auto max-w-[96rem] px-6 py-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-10 w-[32rem] max-w-full" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <div className="flex gap-3">
                <Skeleton className="h-10 w-28" />
                <Skeleton className="h-10 w-24" />
              </div>
            </div>
            <PageTabBarSkeleton tabs={5} />
          </div>
        </div>
        <div className="mx-auto max-w-[96rem] space-y-6 px-6 py-8">
          <MetricCardGridSkeleton cards={4} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <PagePanelSkeleton lines={8} />
            <PagePanelSkeleton lines={6} />
          </div>
        </div>
      </div>
    );
  }

  if (!page.detail || !page.derived) {
    return (
      <div className="bg-[color:var(--brand-surface)] p-6">
        <div className="mx-auto max-w-[96rem] space-y-4">
          <button onClick={() => navigate("/submission-queue")} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-800">
            <ArrowLeft className="h-4 w-4" />
            Back to Submission Queue
          </button>
          <div className="rounded-lg bg-white px-6 py-12 text-center shadow-sm">
            <p className="text-gray-700">{page.errorMessage || "Submission not found."}</p>
          </div>
        </div>
      </div>
    );
  }

  const {
    submission,
    tasks,
    artifacts,
    approval_groups,
    approval_assignments,
    approval_actions,
    comments,
    activity_log,
    actions,
  } = page.detail;
  const {
    overallSlaBadge,
    submissionSlaBadge,
    approvalSlaBadge,
    taskSlaBadge,
    hasOverdueTimeline,
    hasAtRiskTimeline,
    pendingApprovalCount,
    activeArtifactCount,
    escalatedAssignmentCount,
    clarificationRequestedCount,
    reworkRequestedCount,
    currentApprovalAssignment,
    latestSubmissionAction,
  } = page.derived;
  const openTaskNames = tasks
    .filter((task) => task.status !== "COMPLETED" && task.status !== "CANCELLED")
    .map((task) => task.task_name);

  const commentsPanel = (
    <SubmissionCommentsPanel
      comments={comments}
      newComment={page.newComment}
      onNewCommentChange={page.setNewComment}
      onAddComment={page.handleAddComment}
    />
  );

  return (
    <div className="bg-[color:var(--brand-surface)] pb-64">
      <SubmissionDetailHeader
        submission={submission}
        activeTab={page.activeTab}
        pendingApprovalCount={pendingApprovalCount}
        actionCount={actions.length}
        commentCount={comments.length}
        overallSlaBadge={overallSlaBadge}
        onBack={() => navigate("/submission-queue")}
        onTabChange={page.setActiveTab}
      />

      <div className="mx-auto max-w-[96rem] px-6 py-8">
        <div className="space-y-4">
          {page.notice ? <Banner tone="success" message={page.notice} /> : null}
          {page.errorMessage ? <Banner tone="error" message={page.errorMessage} /> : null}
          {hasOverdueTimeline ? <Banner tone="error" message="SLA attention required. This submission has at least one overdue submission, approval, or task timeline." /> : null}
          {hasAtRiskTimeline ? <Banner tone="warning" message="SLA risk detected. One or more submission timelines are approaching their due date." /> : null}
          {clarificationRequestedCount > 0 ? (
            <Banner
              tone="warning"
              message={`Clarification requested on ${clarificationRequestedCount} approval group(s).`}
            />
          ) : null}
          {reworkRequestedCount > 0 ? (
            <Banner
              tone="warning"
              message={`Rework requested on ${reworkRequestedCount} approval group(s).`}
            />
          ) : null}
          {escalatedAssignmentCount > 0 ? (
            <Banner
              tone="warning"
              message={`${escalatedAssignmentCount} approval assignment(s) are escalated.`}
            />
          ) : null}
        </div>

        {page.activeTab === "overview" ? (
          <SubmissionOverviewTab
            submission={submission}
            openTaskNames={openTaskNames}
            latestSubmissionAction={latestSubmissionAction}
            activeArtifactCount={activeArtifactCount}
            approvalSlaBadge={approvalSlaBadge}
            taskSlaBadge={taskSlaBadge}
            submissionSlaBadge={submissionSlaBadge}
            overallSlaBadge={overallSlaBadge}
            commentsPanel={commentsPanel}
          />
        ) : null}

        {page.activeTab === "workflow" ? (
          <SubmissionWorkflowTab
            submission={submission}
            approvalGroups={approval_groups}
            approvalAssignments={approval_assignments}
            approvalActions={approval_actions}
            pendingApprovalCount={pendingApprovalCount}
            currentApprovalAssignment={currentApprovalAssignment}
            overallSlaBadge={overallSlaBadge}
            commentsPanel={commentsPanel}
            onReviewApproval={(assignment) => {
              page.setApprovalFormData(createDefaultApprovalFormData());
              page.setSelectedApprovalAssignment(assignment);
              page.setShowApprovalModal(true);
            }}
            onRemindApproval={page.handleRemindApproval}
          />
        ) : null}

        {page.activeTab === "work-items" ? (
          <SubmissionWorkItemsTab
            tasks={tasks}
            artifacts={artifacts}
            commentsPanel={commentsPanel}
            pendingTaskStatusById={page.pendingTaskStatusById}
            onOpenTaskModal={() => page.setShowTaskModal(true)}
            onOpenArtifactModal={() => page.setShowArtifactModal(true)}
            onUpdateTaskStatus={page.handleUpdateTaskStatus}
            onOpenArtifact={page.handleOpenArtifact}
            onArchiveArtifact={page.handleArchiveArtifact}
            getTaskStatusIcon={getTaskStatusIcon}
            getTaskStatusColor={getTaskStatusColor}
            getSlaBadge={getSlaBadge}
          />
        ) : null}

        {page.activeTab === "filing" ? (
          <SubmissionFilingTab
            submission={submission}
            actions={actions}
            attestations={page.detail.attestations}
            externalEvents={page.detail.external_events}
            evidence={page.detail.evidence}
            correctiveActions={page.detail.corrective_actions}
            latestSubmissionAction={latestSubmissionAction}
            submissionSlaBadge={submissionSlaBadge}
            submissionActionOptions={SUBMISSION_ACTION_OPTIONS}
            submissionActionForm={page.submissionActionForm}
            attestationFormData={page.attestationFormData}
            attestationDecisionForm={page.attestationDecisionForm}
            externalEventFormData={page.externalEventFormData}
            evidenceFormData={page.evidenceFormData}
            correctiveActionFormData={page.correctiveActionFormData}
            requestFormConfig={page.requestFormConfig}
            selectedSubmissionAction={page.selectedSubmissionAction}
            commentsPanel={commentsPanel}
            onSubmissionActionFormChange={(patch) =>
              page.setSubmissionActionForm((current) => ({
                ...current,
                ...patch,
                action: patch.action ?? current.action,
              }))
            }
            onAttestationFormChange={(patch) =>
              page.setAttestationFormData((current) => ({ ...current, ...patch }))
            }
            onAttestationDecisionFormChange={(patch) =>
              page.setAttestationDecisionForm((current) => ({ ...current, ...patch }))
            }
            onExternalEventFormChange={(patch) =>
              page.setExternalEventFormData((current) => ({ ...current, ...patch }))
            }
            onEvidenceFormChange={(patch) =>
              page.setEvidenceFormData((current) => ({ ...current, ...patch }))
            }
            onCorrectiveActionFormChange={(patch) =>
              page.setCorrectiveActionFormData((current) => ({ ...current, ...patch }))
            }
            onSubmitSubmissionAction={page.handleSubmissionAction}
            onSubmitAttestation={page.handleAddAttestation}
            onSubmitAttestationDecision={page.handleUpdateAttestation}
            onSubmitExternalEvent={page.handleAddExternalEvent}
            onSubmitEvidence={page.handleAddEvidence}
            onSubmitCorrectiveAction={page.handleAddCorrectiveAction}
            onCloseCorrectiveAction={page.handleCloseCorrectiveAction}
            onOpenRelatedSubmission={(submissionId) => navigate(`/submission/${submissionId}`)}
            formatSubmissionActionLabel={formatSubmissionActionLabel}
            getSubmissionActionBadgeClass={getSubmissionActionBadgeClass}
          />
        ) : null}

        {page.activeTab === "activity" ? (
          <SubmissionActivityTab activityLog={activity_log} commentsPanel={commentsPanel} />
        ) : null}
      </div>

      <SubmissionTaskModal
        isOpen={page.showTaskModal}
        taskFormData={page.taskFormData}
        taskAssignees={page.taskAssignees}
        onTaskFormChange={(patch) => page.setTaskFormData((current) => ({ ...current, ...patch }))}
        onClose={() => page.setShowTaskModal(false)}
        onSubmit={page.handleAddTask}
      />

      <SubmissionArtifactModal
        isOpen={page.showArtifactModal}
        artifactFormData={page.artifactFormData}
        onArtifactFormChange={(patch) =>
          page.setArtifactFormData((current) => ({
            ...current,
            ...patch,
            artifact_type: patch.artifact_type ?? current.artifact_type,
          }))
        }
        onClose={() => page.setShowArtifactModal(false)}
        onSubmit={page.handleAddArtifact}
      />

      <SubmissionApprovalModal
        isOpen={page.showApprovalModal}
        selectedApprovalAssignment={page.selectedApprovalAssignment}
        approvalFormData={page.approvalFormData}
        selectedApprovalAction={page.selectedApprovalAction}
        onApprovalFormChange={(patch) =>
          page.setApprovalFormData((current) => ({
            ...current,
            ...patch,
            action: patch.action ?? current.action,
          }))
        }
        onClose={() => {
          page.setApprovalFormData(createDefaultApprovalFormData());
          page.setSelectedApprovalAssignment(null);
          page.setShowApprovalModal(false);
        }}
        onSubmit={page.handleApprovalAction}
      />
    </div>
  );
}

function Banner({
  tone,
  message,
}: {
  tone: "error" | "success" | "warning";
  message: string;
}) {
  const className =
    tone === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : tone === "warning"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-red-200 bg-red-50 text-red-700";
  return <div className={`rounded-md border px-4 py-3 text-sm ${className}`}>{message}</div>;
}
