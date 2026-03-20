/**
 * Breadcrumbs: src > app > pages > ReportCatalogForm
 * Purpose: Orchestrate the report catalog editor route without burying state and handlers in the page file.
 * Public contract: Exports the route-level report catalog form page component.
 */
import { LoadingScreen } from "../components/ui/LoadingScreen";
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
      <div className="bg-[#e8f5f0] p-6">
        <div className="mx-auto max-w-7xl">
          <LoadingScreen
            message="Loading report configuration..."
            minHeight="360px"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#e8f5f0] pb-64">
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
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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
