/**
 * Breadcrumbs: src > app > pages > ReportCatalogForm
 * Purpose: Orchestrate the report catalog editor route without burying state and handlers in the page file.
 * Public contract: Exports the route-level report catalog form page component.
 */
import {
  FormSkeleton,
  PagePanelSkeleton,
  PageTabBarSkeleton,
  Skeleton,
} from "../components/ui/skeleton";
import { ReportCatalogBasicInfoTab } from "../features/report-catalog/ReportCatalogBasicInfoTab";
import { ReportCatalogDiscussionPanel } from "../features/report-catalog/ReportCatalogDiscussionPanel";
import { ReportCatalogFormHeader } from "../features/report-catalog/ReportCatalogFormHeader";
import { ReportCatalogLayoutTab } from "../features/report-catalog/ReportCatalogLayoutTab";
import { ReportCatalogNotesTab } from "../features/report-catalog/ReportCatalogNotesTab";
import { ReportCatalogScheduleTab } from "../features/report-catalog/ReportCatalogScheduleTab";
import { ReportCatalogSqlTab } from "../features/report-catalog/ReportCatalogSqlTab";
import { ReportCatalogStorageTab } from "../features/report-catalog/ReportCatalogStorageTab";
import { ReportCatalogWorkflowTab } from "../features/report-catalog/ReportCatalogWorkflowTab";
import { useReportCatalogFormPage } from "../features/report-catalog/useReportCatalogFormPage";

// Section: route orchestration

export function ReportCatalogForm() {
  const page = useReportCatalogFormPage();

  if (page.isLoading) {
    return (
      <div className="bg-[color:var(--brand-surface)] pb-64">
        <div className="border-b border-gray-200 bg-white/95 shadow-sm">
          <div className="mx-auto max-w-7xl px-6 py-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-96 max-w-full" />
              </div>
              <div className="flex gap-3">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-32" />
              </div>
            </div>
            <PageTabBarSkeleton tabs={6} />
          </div>
        </div>
        <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <FormSkeleton fields={6} />
          </div>
          <PagePanelSkeleton lines={6} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[color:var(--brand-surface)] pb-64">
      <ReportCatalogFormHeader
        activeTab={page.activeTab}
        comments={page.comments}
        formId={page.formData.id}
        isEditing={page.isEditing}
        isSaving={page.isSaving}
        onBack={page.handleBack}
        onSave={() => void page.handleSubmit()}
        onTabChange={page.setActiveTab}
      />

      <div className="mx-auto max-w-7xl px-6 py-8">
        {page.errorMessage ? (
          <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {page.errorMessage}
          </div>
        ) : null}

        <form onSubmit={(event) => void page.handleSubmit(event)}>
          {page.activeTab === "basic" ? (
            <ReportCatalogBasicInfoTab
              formData={page.formData}
              lobOptions={page.lobOptions}
              payorOptions={page.payorOptions}
              regulatoryBodyOptions={page.regulatoryBodyOptions}
              stateOptions={page.stateOptions}
              onInputChange={page.handleInputChange}
            />
          ) : null}

          {page.activeTab === "schedule" ? (
            <ReportCatalogScheduleTab
              formData={page.formData}
              frequencyOptions={page.frequencyOptions}
              dueDayOptions={page.dueDayOptions}
              slaProfileOptions={page.slaProfileOptions}
              submissionChannelOptions={page.submissionChannelOptions}
              activeLayoutTemplates={page.activeLayoutTemplates}
              workflowTimeline={page.workflowTimeline}
              totalDaysNeeded={page.totalDaysNeeded}
              onFormFieldChange={page.handleFormFieldChange}
              onWorkflowTimelineFieldChange={
                page.handleWorkflowTimelineFieldChange
              }
            />
          ) : null}

          {page.activeTab === "layout" ? (
            <ReportCatalogLayoutTab
              layoutTemplates={page.layoutTemplates}
              editingLayoutTemplate={page.editingLayoutTemplate}
              onBeginEditTemplate={page.setEditingLayoutTemplate}
              onCancelEditTemplate={() => page.setEditingLayoutTemplate(null)}
              onAddLayoutTemplate={page.handleAddLayoutTemplate}
              onCloneLayoutTemplate={page.handleCloneLayoutTemplate}
              onUpdateLayoutTemplate={page.handleUpdateLayoutTemplate}
              onSaveLayoutTemplate={page.handleSaveLayoutTemplate}
              onToggleEditingTemplateActive={
                page.handleToggleEditingLayoutTemplateActive
              }
              onAddSection={page.handleAddSection}
              onUpdateSection={page.handleUpdateSection}
              onRemoveSection={page.handleRemoveSection}
              onAddColumn={page.handleAddColumn}
              onUpdateColumn={page.handleUpdateColumn}
              onRemoveColumn={page.handleRemoveColumn}
            />
          ) : null}

          {page.activeTab === "sql" ? (
            <ReportCatalogSqlTab
              sqlQueries={page.sqlQueries}
              newSQLVersion={page.newSQLVersion}
              newSQLChangeDesc={page.newSQLChangeDesc}
              newSQLQuery={page.newSQLQuery}
              onNewSQLVersionChange={page.setNewSQLVersion}
              onNewSQLChangeDescChange={page.setNewSQLChangeDesc}
              onNewSQLQueryChange={page.setNewSQLQuery}
              onAddSQLQuery={page.handleAddSQLQuery}
              onActivateSQLQuery={page.handleActivateSQLQuery}
            />
          ) : null}

          {page.activeTab === "workflow" ? (
            <ReportCatalogWorkflowTab
              workflowSteps={page.workflowSteps}
              approverOptions={page.approverOptions}
              approverRoleOptions={page.approverRoleOptions}
              emailTemplateChoices={page.emailTemplateChoices}
              approvalPolicyChoices={page.approvalPolicyOptions}
              onAddWorkflowStep={page.handleAddWorkflowStep}
              onUpdateWorkflowStep={page.handleUpdateWorkflowStep}
              onApplyWorkflowApprovalPolicy={
                page.handleApplyWorkflowApprovalPolicy
              }
              onRemoveWorkflowStep={page.handleRemoveWorkflowStep}
              onMoveWorkflowStep={page.handleMoveWorkflowStep}
            />
          ) : null}

          {page.activeTab === "storage" ? (
            <ReportCatalogStorageTab
              storageLinks={page.storageLinks}
              onAddStorageLink={page.handleAddStorageLink}
              onUpdateStorageLink={page.handleUpdateStorageLink}
              onRemoveStorageLink={page.handleRemoveStorageLink}
              onOpenStorageLink={page.handleOpenStorageLink}
            />
          ) : null}

          {page.activeTab === "notes" ? (
            <ReportCatalogNotesTab
              notes={page.notes}
              newNote={page.newNote}
              onNewNoteChange={page.setNewNote}
              onAddNote={page.handleAddNote}
              onTogglePinNote={page.handleTogglePinNote}
              onDeleteNote={page.handleDeleteNote}
            />
          ) : null}
        </form>
      </div>

      <ReportCatalogDiscussionPanel
        comments={page.comments}
        newComment={page.newComment}
        onNewCommentChange={page.setNewComment}
        onAddComment={page.handleAddComment}
      />
    </div>
  );
}
