/**
 * Breadcrumbs: src > app > features > requests > RequestsWorkspace
 * Purpose: Render the Requests workspace without burying intake and correspondence markup in the route file.
 * Public contract: Exports the Requests workspace used by the route-level Requests page.
 */
import { BRAND_CSS_VARS } from "../../lib/brand";
import type {
  AdHocRequestDetailData,
  AdHocRequestRecord,
  ReportChangeRequestDetailData,
  ReportChangeRequestRecord,
  RequestFormConfig,
} from "../../lib/rrlmsModels";
import {
  MetricCardGridSkeleton,
  PageHeaderSkeleton,
  PagePanelSkeleton,
  PageTabBarSkeleton,
} from "../../components/ui/skeleton";
import { useRequestsPage } from "./useRequestsPage";

const REQUESTS_CARD_CLASS_NAME =
  "min-w-0 overflow-hidden rounded-xl border border-[color:var(--brand-border)] bg-white shadow-sm";
const REQUESTS_PRIMARY_ACTION_CLASS_NAME =
  "inline-flex w-full items-center justify-center rounded-lg bg-[color:var(--brand-primary)] px-4 py-2 text-white shadow-sm transition-colors hover:bg-[color:var(--brand-primary-dark)] sm:w-auto";
const REQUESTS_FIELD_CLASS_NAME =
  "min-w-0 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 focus:border-[color:var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-primary)]";
const REQUESTS_FORM_GRID_CLASS_NAME =
  "grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))]";

export function RequestsWorkspace() {
  const page = useRequestsPage();

  if (page.isLoading && !page.formConfig) {
    return (
      <div className="p-6">
        <PageHeaderSkeleton />
        <div className="mb-6">
          <PageTabBarSkeleton tabs={2} />
        </div>
        <MetricCardGridSkeleton cards={3} className="xl:grid-cols-3" />
        <div className="grid gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
          <div className="space-y-6">
            <PagePanelSkeleton lines={6} />
            <PagePanelSkeleton lines={8} />
          </div>
          <div className="space-y-6">
            <PagePanelSkeleton lines={7} />
            <PagePanelSkeleton lines={6} />
          </div>
        </div>
      </div>
    );
  }

  return (
      <div
        style={BRAND_CSS_VARS}
        className="bg-[color:var(--brand-page)] px-4 py-6 md:px-6 xl:px-8"
      >
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-[color:var(--brand-ink)]">Requests</h1>
        <p className="text-[color:var(--brand-muted)]">
          Capture ad hoc questions, new report asks, and report change requests
          with structured correspondence.
        </p>
      </div>

      {page.notice ? <Banner tone="success" message={page.notice} /> : null}
      {page.errorMessage ? <Banner tone="error" message={page.errorMessage} /> : null}

      <div className="mb-6 flex flex-wrap gap-3">
        <TabButton
          active={page.activeTab === "adhoc"}
          label={`Ad Hoc Requests (${page.adHocRequests.length})`}
          onClick={() => page.setActiveTab("adhoc")}
        />
        <TabButton
          active={page.activeTab === "report-change"}
          label={`Report Change Requests (${page.reportChangeRequests.length})`}
          onClick={() => page.setActiveTab("report-change")}
        />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard label="Open Items" value={page.activeListCount} />
        <SummaryCard
          label="In Review"
          value={
            page.activeTab === "adhoc"
              ? page.adHocStatusCounts.IN_REVIEW ?? 0
              : page.reportChangeStatusCounts.UNDER_REVIEW ?? 0
          }
        />
        <SummaryCard
          label="Closed / Implemented"
          value={
            page.activeTab === "adhoc"
              ? (page.adHocStatusCounts.CLOSED ?? 0) +
                (page.adHocStatusCounts.FULFILLED ?? 0)
              : (page.reportChangeStatusCounts.CLOSED ?? 0) +
                (page.reportChangeStatusCounts.IMPLEMENTED ?? 0)
          }
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(19rem,22rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(21rem,24rem)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <RequestListCard
            activeTab={page.activeTab}
            adhocItems={page.adHocRequests}
            reportChangeItems={page.reportChangeRequests}
            selectedAdHocId={page.selectedAdHocId}
            selectedReportChangeId={page.selectedReportChangeId}
            onSelectAdHoc={page.setSelectedAdHocId}
            onSelectReportChange={page.setSelectedReportChangeId}
          />
          {page.activeTab === "adhoc" ? (
            <AdHocCreateCard
              formConfig={page.formConfig}
              form={page.adHocRequestForm}
              onChange={page.setAdHocRequestForm}
              onSubmit={() => void page.handleCreateAdHocRequest()}
            />
          ) : (
            <ReportChangeCreateCard
              formConfig={page.formConfig}
              form={page.reportChangeRequestForm}
              onChange={page.setReportChangeRequestForm}
              onSubmit={() => void page.handleCreateReportChangeRequest()}
            />
          )}
        </div>

        <div className="min-w-0 space-y-6">
          {page.activeTab === "adhoc" ? (
            <AdHocDetailPanel
              detail={page.adHocDetail}
              actionForm={page.adHocActionForm}
              onActionFormChange={page.setAdHocActionForm}
              onApplyAction={() => void page.handleApplyAdHocAction()}
              correspondenceForm={page.correspondenceForm}
              onCorrespondenceFormChange={page.setCorrespondenceForm}
              onAddCorrespondence={() => void page.handleAddCorrespondence()}
            />
          ) : (
            <ReportChangeDetailPanel
              detail={page.reportChangeDetail}
              formConfig={page.formConfig}
              actionForm={page.reportChangeActionForm}
              onActionFormChange={page.setReportChangeActionForm}
              onApplyAction={() => void page.handleApplyReportChangeAction()}
              correspondenceForm={page.correspondenceForm}
              onCorrespondenceFormChange={page.setCorrespondenceForm}
              onAddCorrespondence={() => void page.handleAddCorrespondence()}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Banner({
  tone,
  message,
}: {
  tone: "success" | "error";
  message: string;
}) {
  const className =
    tone === "success"
      ? "mb-4 rounded-md border border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] px-4 py-3 text-sm text-[color:var(--brand-primary)]"
      : "mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700";
  if (tone === "error") {
    return <div role="alert" className={className}>{message}</div>;
  }
  return <div role="status" className={className}>{message}</div>;
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-4`}>
      <div className="text-sm text-gray-600">{label}</div>
      <div className="mt-1 text-2xl font-bold text-[color:var(--brand-ink)]">{value}</div>
    </div>
  );
}

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium ${
        active
          ? "bg-[color:var(--brand-primary)] text-white shadow-sm"
          : "border border-[color:var(--brand-border)] bg-white text-gray-700"
      }`}
    >
      {label}
    </button>
  );
}

function RequestListCard({
  activeTab,
  adhocItems,
  reportChangeItems,
  selectedAdHocId,
  selectedReportChangeId,
  onSelectAdHoc,
  onSelectReportChange,
}: {
  activeTab: "adhoc" | "report-change";
  adhocItems: AdHocRequestRecord[];
  reportChangeItems: ReportChangeRequestRecord[];
  selectedAdHocId: string | null;
  selectedReportChangeId: string | null;
  onSelectAdHoc: (requestId: string | null) => void;
  onSelectReportChange: (requestId: string | null) => void;
}) {
  const items = activeTab === "adhoc" ? adhocItems : reportChangeItems;
  return (
    <div className={REQUESTS_CARD_CLASS_NAME} data-testid="requests-list-card">
      <div className="border-b border-[color:var(--brand-border)] px-5 py-4">
        <h2 className="font-semibold text-[color:var(--brand-ink)]">
          {activeTab === "adhoc" ? "Ad Hoc Queue" : "Report Change Queue"}
        </h2>
      </div>
      <div className="max-h-[34rem] overflow-auto xl:max-h-[calc(100vh-18rem)]">
        {items.length === 0 ? (
          <div className="px-5 py-8 text-sm text-gray-500">
            No requests have been recorded for this queue yet.
          </div>
        ) : (
          items.map((item) => {
            const isSelected =
              activeTab === "adhoc"
                ? item.id === selectedAdHocId
                : item.id === selectedReportChangeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  activeTab === "adhoc"
                    ? onSelectAdHoc(item.id)
                    : onSelectReportChange(item.id)
                }
                className={`block w-full border-b border-gray-100 px-5 py-4 text-left hover:bg-[color:var(--brand-surface)] ${
                  isSelected ? "bg-[color:var(--brand-surface)]" : ""
                }`}
              >
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0 break-words font-medium text-gray-800">
                    {item.business_id}
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mt-1 break-words pr-2 text-sm text-gray-700">
                  {"request_detail" in item
                    ? item.request_detail
                    : item.requested_changes_summary}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  {item.owner_name || "Unassigned"} • due {item.due_date || "not set"}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

function AdHocDetailPanel({
  detail,
  actionForm,
  onActionFormChange,
  onApplyAction,
  correspondenceForm,
  onCorrespondenceFormChange,
  onAddCorrespondence,
}: {
  detail: AdHocRequestDetailData | null;
  actionForm: {
    action: string;
    owner_name: string;
    due_date: string;
    resolution_summary: string;
    submit_elsewhere: boolean;
  };
  onActionFormChange: (value: typeof actionForm) => void;
  onApplyAction: () => void;
  correspondenceForm: {
    direction: string;
    channel: string;
    occurred_at: string;
    participants_text: string;
    subject: string;
    summary: string;
    evidence_url: string;
  };
  onCorrespondenceFormChange: (value: typeof correspondenceForm) => void;
  onAddCorrespondence: () => void;
}) {
  if (!detail) {
    return (
      <EmptyDetail message="Select an ad hoc request to review its intake details and correspondence." />
    );
  }
  return (
    <>
      <RequestDetailCard
        title={detail.request.business_id}
        status={detail.request.status}
        summary={detail.request.request_detail}
        fields={[
          ["Type", detail.request.request_type],
          ["Owner", detail.request.owner_name || "Unassigned"],
          ["Due", detail.request.due_date || "Not set"],
          ["Source", `${detail.request.source} / ${detail.request.origin_channel}`],
          [
            "Requester",
            `${detail.request.requester_name}${detail.request.requester_email ? ` (${detail.request.requester_email})` : ""}`,
          ],
          ["Report", detail.request.related_report_name || "Not linked"],
        ]}
      />
      <RequestActionCard
        title="Ad Hoc Actions"
        actionForm={actionForm}
        actionOptions={[
          "TRIAGE",
          "START_REVIEW",
          "START_WORK",
          "ANSWER",
          "FULFILL",
          "ROUTE_ELSEWHERE",
          "CLOSE",
          "REOPEN",
        ]}
        onActionFormChange={onActionFormChange}
        onApplyAction={onApplyAction}
        includeSubmitElsewhere
      />
      <CorrespondenceCard
        detail={detail}
        form={correspondenceForm}
        onChange={onCorrespondenceFormChange}
        onSubmit={onAddCorrespondence}
      />
    </>
  );
}

function ReportChangeDetailPanel({
  detail,
  formConfig,
  actionForm,
  onActionFormChange,
  onApplyAction,
  correspondenceForm,
  onCorrespondenceFormChange,
  onAddCorrespondence,
}: {
  detail: ReportChangeRequestDetailData | null;
  formConfig: RequestFormConfig | null;
  actionForm: {
    action: string;
    owner_name: string;
    due_date: string;
    implementation_outcome: string;
    implemented_report_id: string;
  };
  onActionFormChange: (value: typeof actionForm) => void;
  onApplyAction: () => void;
  correspondenceForm: {
    direction: string;
    channel: string;
    occurred_at: string;
    participants_text: string;
    subject: string;
    summary: string;
    evidence_url: string;
  };
  onCorrespondenceFormChange: (value: typeof correspondenceForm) => void;
  onAddCorrespondence: () => void;
}) {
  if (!detail) {
    return (
      <EmptyDetail message="Select a report change request to review its implementation and correspondence history." />
    );
  }
  return (
    <>
      <RequestDetailCard
        title={detail.request.business_id}
        status={detail.request.status}
        summary={detail.request.requested_changes_summary}
        fields={[
          ["Kind", detail.request.request_kind],
          ["Owner", detail.request.owner_name || "Unassigned"],
          ["Due", detail.request.due_date || "Not set"],
          ["Source", `${detail.request.source} / ${detail.request.origin_channel}`],
          [
            "Requester",
            `${detail.request.requester_name}${detail.request.requester_email ? ` (${detail.request.requester_email})` : ""}`,
          ],
          ["Target Report", detail.request.target_report_name || "New / not linked"],
        ]}
      />
      <ReportChangeActionCard
        formConfig={formConfig}
        actionForm={actionForm}
        onActionFormChange={onActionFormChange}
        onApplyAction={onApplyAction}
      />
      <CorrespondenceCard
        detail={detail}
        form={correspondenceForm}
        onChange={onCorrespondenceFormChange}
        onSubmit={onAddCorrespondence}
      />
    </>
  );
}

function AdHocCreateCard({
  formConfig,
  form,
  onChange,
  onSubmit,
}: {
  formConfig: RequestFormConfig | null;
  form: {
    request_type: string;
    source: string;
    origin_channel: string;
    requester_name: string;
    requester_email: string;
    state_contact_name: string;
    state_contact_email: string;
    impacted_staff_text: string;
    due_date: string;
    related_report_id: string;
    request_detail: string;
    owner_name: string;
    submit_elsewhere: boolean;
  };
  onChange: (value: typeof form) => void;
  onSubmit: () => void;
}) {
  return (
    <CreateCard
      testId="requests-create-card"
      title="New Ad Hoc Request"
      primaryLabel="Create Ad Hoc Request"
      formConfig={formConfig}
      requestTypeValue={form.request_type}
      requestTypeOptions={formConfig?.adHocRequestTypes ?? ["QUESTION", "REPORT"]}
      sourceValue={form.source}
      originValue={form.origin_channel}
      requesterName={form.requester_name}
      requesterEmail={form.requester_email}
      stateContactName={form.state_contact_name}
      stateContactEmail={form.state_contact_email}
      dueDate={form.due_date}
      reportSelectValue={form.related_report_id}
      ownerName={form.owner_name}
      detailValue={form.request_detail}
      extraTextAreaLabel="Impacted Staff"
      extraTextAreaValue={form.impacted_staff_text}
      extraTextAreaPlaceholder="Impacted Staff (comma or line separated)"
      includeSubmitElsewhere
      submitElsewhere={form.submit_elsewhere}
      onRequestTypeChange={(value) => onChange({ ...form, request_type: value })}
      onSourceChange={(value) => onChange({ ...form, source: value })}
      onOriginChange={(value) => onChange({ ...form, origin_channel: value })}
      onRequesterNameChange={(value) => onChange({ ...form, requester_name: value })}
      onRequesterEmailChange={(value) => onChange({ ...form, requester_email: value })}
      onStateContactNameChange={(value) =>
        onChange({ ...form, state_contact_name: value })
      }
      onStateContactEmailChange={(value) =>
        onChange({ ...form, state_contact_email: value })
      }
      onDueDateChange={(value) => onChange({ ...form, due_date: value })}
      onReportChange={(value) => onChange({ ...form, related_report_id: value })}
      onOwnerNameChange={(value) => onChange({ ...form, owner_name: value })}
      onDetailChange={(value) => onChange({ ...form, request_detail: value })}
      onExtraTextAreaChange={(value) => onChange({ ...form, impacted_staff_text: value })}
      onSubmitElsewhereChange={(value) => onChange({ ...form, submit_elsewhere: value })}
      onSubmit={onSubmit}
    />
  );
}

function ReportChangeCreateCard({
  formConfig,
  form,
  onChange,
  onSubmit,
}: {
  formConfig: RequestFormConfig | null;
  form: {
    request_kind: string;
    source: string;
    origin_channel: string;
    requester_name: string;
    requester_email: string;
    state_contact_name: string;
    state_contact_email: string;
    due_date: string;
    target_report_id: string;
    requested_changes_summary: string;
    owner_name: string;
  };
  onChange: (value: typeof form) => void;
  onSubmit: () => void;
}) {
  return (
    <CreateCard
      testId="requests-create-card"
      title="New Report Change Request"
      primaryLabel="Create Report Change Request"
      formConfig={formConfig}
      requestTypeValue={form.request_kind}
      requestTypeOptions={
        formConfig?.reportChangeKinds ?? [
          "NEW_REPORT",
          "TEMPLATE_UPDATE",
          "DUE_DATE_CHANGE",
          "METADATA_CHANGE",
        ]
      }
      sourceValue={form.source}
      originValue={form.origin_channel}
      requesterName={form.requester_name}
      requesterEmail={form.requester_email}
      stateContactName={form.state_contact_name}
      stateContactEmail={form.state_contact_email}
      dueDate={form.due_date}
      reportSelectValue={form.target_report_id}
      ownerName={form.owner_name}
      detailValue={form.requested_changes_summary}
      extraTextAreaLabel=""
      extraTextAreaValue=""
      extraTextAreaPlaceholder=""
      onRequestTypeChange={(value) => onChange({ ...form, request_kind: value })}
      onSourceChange={(value) => onChange({ ...form, source: value })}
      onOriginChange={(value) => onChange({ ...form, origin_channel: value })}
      onRequesterNameChange={(value) => onChange({ ...form, requester_name: value })}
      onRequesterEmailChange={(value) => onChange({ ...form, requester_email: value })}
      onStateContactNameChange={(value) =>
        onChange({ ...form, state_contact_name: value })
      }
      onStateContactEmailChange={(value) =>
        onChange({ ...form, state_contact_email: value })
      }
      onDueDateChange={(value) => onChange({ ...form, due_date: value })}
      onReportChange={(value) => onChange({ ...form, target_report_id: value })}
      onOwnerNameChange={(value) => onChange({ ...form, owner_name: value })}
      onDetailChange={(value) =>
        onChange({ ...form, requested_changes_summary: value })
      }
      onExtraTextAreaChange={() => undefined}
      onSubmit={onSubmit}
    />
  );
}

function CreateCard({
  testId,
  title,
  primaryLabel,
  formConfig,
  requestTypeValue,
  requestTypeOptions,
  sourceValue,
  originValue,
  requesterName,
  requesterEmail,
  stateContactName,
  stateContactEmail,
  dueDate,
  reportSelectValue,
  ownerName,
  detailValue,
  extraTextAreaLabel,
  extraTextAreaValue,
  extraTextAreaPlaceholder,
  onRequestTypeChange,
  onSourceChange,
  onOriginChange,
  onRequesterNameChange,
  onRequesterEmailChange,
  onStateContactNameChange,
  onStateContactEmailChange,
  onDueDateChange,
  onReportChange,
  onOwnerNameChange,
  onDetailChange,
  onExtraTextAreaChange,
  onSubmit,
  includeSubmitElsewhere = false,
  submitElsewhere = false,
  onSubmitElsewhereChange,
}: {
  testId: string;
  title: string;
  primaryLabel: string;
  formConfig: RequestFormConfig | null;
  requestTypeValue: string;
  requestTypeOptions: string[];
  sourceValue: string;
  originValue: string;
  requesterName: string;
  requesterEmail: string;
  stateContactName: string;
  stateContactEmail: string;
  dueDate: string;
  reportSelectValue: string;
  ownerName: string;
  detailValue: string;
  extraTextAreaLabel: string;
  extraTextAreaValue: string;
  extraTextAreaPlaceholder: string;
  onRequestTypeChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onOriginChange: (value: string) => void;
  onRequesterNameChange: (value: string) => void;
  onRequesterEmailChange: (value: string) => void;
  onStateContactNameChange: (value: string) => void;
  onStateContactEmailChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onReportChange: (value: string) => void;
  onOwnerNameChange: (value: string) => void;
  onDetailChange: (value: string) => void;
  onExtraTextAreaChange: (value: string) => void;
  onSubmit: () => void;
  includeSubmitElsewhere?: boolean;
  submitElsewhere?: boolean;
  onSubmitElsewhereChange?: (value: boolean) => void;
}) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-5`} data-testid={testId}>
      <h2 className="mb-4 font-semibold text-gray-800">{title}</h2>
      <div className="space-y-4">
        <div className={REQUESTS_FORM_GRID_CLASS_NAME}>
        <select
          value={requestTypeValue}
          onChange={(event) => onRequestTypeChange(event.target.value)}
          title="Request type"
          className={REQUESTS_FIELD_CLASS_NAME}
        >
          {requestTypeOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <SimpleSelect label="Request Source" value={sourceValue} options={formConfig?.dropdowns.requestSource ?? []} onChange={onSourceChange} />
        <SimpleSelect label="Origin Channel" value={originValue} options={formConfig?.dropdowns.requestOriginChannel ?? []} onChange={onOriginChange} />
        <input type="text" placeholder="Requester Name" aria-label="Requester Name" value={requesterName} onChange={(event) => onRequesterNameChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="email" placeholder="Requester Email" aria-label="Requester Email" value={requesterEmail} onChange={(event) => onRequesterEmailChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="text" placeholder="State Contact Name" aria-label="State Contact Name" value={stateContactName} onChange={(event) => onStateContactNameChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="email" placeholder="State Contact Email" aria-label="State Contact Email" value={stateContactEmail} onChange={(event) => onStateContactEmailChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="date" aria-label="Due Date" value={dueDate} onChange={(event) => onDueDateChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        <ReportSelect value={reportSelectValue} reports={formConfig?.reports ?? []} placeholder="Related Report" onChange={onReportChange} />
        <input type="text" placeholder="Owner" aria-label="Owner" value={ownerName} onChange={(event) => onOwnerNameChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME} />
        </div>
        {extraTextAreaLabel ? (
          <textarea rows={2} aria-label={extraTextAreaLabel} placeholder={extraTextAreaPlaceholder} value={extraTextAreaValue} onChange={(event) => onExtraTextAreaChange(event.target.value)} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-24 w-full`} />
        ) : null}
        <textarea rows={5} placeholder="Request detail" aria-label="Request detail" value={detailValue} onChange={(event) => onDetailChange(event.target.value)} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-32 w-full`} />
        {includeSubmitElsewhere ? (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={submitElsewhere} onChange={(event) => onSubmitElsewhereChange?.(event.target.checked)} />
            Submit elsewhere
          </label>
        ) : null}
        <button type="button" onClick={onSubmit} className={REQUESTS_PRIMARY_ACTION_CLASS_NAME}>
          {primaryLabel}
        </button>
      </div>
    </div>
  );
}

function ReportChangeActionCard({
  formConfig,
  actionForm,
  onActionFormChange,
  onApplyAction,
}: {
  formConfig: RequestFormConfig | null;
  actionForm: {
    action: string;
    owner_name: string;
    due_date: string;
    implementation_outcome: string;
    implemented_report_id: string;
  };
  onActionFormChange: (value: typeof actionForm) => void;
  onApplyAction: () => void;
}) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-5`} data-testid="requests-action-card">
      <h2 className="mb-4 font-semibold text-gray-800">Report Change Actions</h2>
      <div className="space-y-4">
        <div className={REQUESTS_FORM_GRID_CLASS_NAME}>
        <select aria-label="Report change action" value={actionForm.action} onChange={(event) => onActionFormChange({ ...actionForm, action: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME}>
          {["START_REVIEW", "APPROVE", "BEGIN_IMPLEMENTATION", "MARK_IMPLEMENTED", "DENY", "CLOSE", "REOPEN"].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <input type="text" placeholder="Owner" aria-label="Owner" value={actionForm.owner_name} onChange={(event) => onActionFormChange({ ...actionForm, owner_name: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="date" aria-label="Due Date" value={actionForm.due_date} onChange={(event) => onActionFormChange({ ...actionForm, due_date: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        <ReportSelect value={actionForm.implemented_report_id} reports={formConfig?.reports ?? []} placeholder="Implemented Report" onChange={(value) => onActionFormChange({ ...actionForm, implemented_report_id: value })} />
        </div>
        <textarea rows={4} placeholder="Implementation outcome" aria-label="Implementation outcome" value={actionForm.implementation_outcome} onChange={(event) => onActionFormChange({ ...actionForm, implementation_outcome: event.target.value })} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-28 w-full`} />
        <button type="button" onClick={onApplyAction} className={REQUESTS_PRIMARY_ACTION_CLASS_NAME}>
          Apply Request Action
        </button>
      </div>
    </div>
  );
}

function RequestDetailCard({
  title,
  status,
  summary,
  fields,
}: {
  title: string;
  status: string;
  summary: string;
  fields: Array<[string, string]>;
}) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-5`} data-testid="requests-detail-card">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <p className="mt-1 break-words text-sm text-gray-600">{summary}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className={REQUESTS_FORM_GRID_CLASS_NAME}>
        {fields.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-[color:var(--brand-border)] px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {label}
            </div>
            <div className="mt-1 break-words text-sm text-gray-800">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestActionCard({
  title,
  actionForm,
  actionOptions,
  onActionFormChange,
  onApplyAction,
  includeSubmitElsewhere = false,
}: {
  title: string;
  actionForm: {
    action: string;
    owner_name: string;
    due_date: string;
    resolution_summary: string;
    submit_elsewhere: boolean;
  };
  actionOptions: string[];
  onActionFormChange: (value: typeof actionForm) => void;
  onApplyAction: () => void;
  includeSubmitElsewhere?: boolean;
}) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-5`} data-testid="requests-action-card">
      <h2 className="mb-4 font-semibold text-gray-800">{title}</h2>
      <div className="space-y-4">
        <div className={REQUESTS_FORM_GRID_CLASS_NAME}>
        <select aria-label="Request action" value={actionForm.action} onChange={(event) => onActionFormChange({ ...actionForm, action: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME}>
          {actionOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <input type="text" placeholder="Owner" aria-label="Owner" value={actionForm.owner_name} onChange={(event) => onActionFormChange({ ...actionForm, owner_name: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        <input type="date" aria-label="Due Date" value={actionForm.due_date} onChange={(event) => onActionFormChange({ ...actionForm, due_date: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        </div>
        <textarea rows={4} placeholder="Resolution summary" aria-label="Resolution summary" value={actionForm.resolution_summary} onChange={(event) => onActionFormChange({ ...actionForm, resolution_summary: event.target.value })} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-28 w-full`} />
        {includeSubmitElsewhere ? (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={actionForm.submit_elsewhere} onChange={(event) => onActionFormChange({ ...actionForm, submit_elsewhere: event.target.checked })} />
            Submit elsewhere
          </label>
        ) : null}
        <button type="button" onClick={onApplyAction} className={REQUESTS_PRIMARY_ACTION_CLASS_NAME}>
          Apply Request Action
        </button>
      </div>
    </div>
  );
}

function CorrespondenceCard({
  detail,
  form,
  onChange,
  onSubmit,
}: {
  detail: {
    correspondence: Array<{
      id: string;
      direction: string;
      channel: string;
      occurred_at: string;
      subject: string;
      summary: string;
      participants_json: string[];
    }>;
  };
  form: {
    direction: string;
    channel: string;
    occurred_at: string;
    participants_text: string;
    subject: string;
    summary: string;
    evidence_url: string;
  };
  onChange: (value: typeof form) => void;
  onSubmit: () => void;
}) {
  return (
    <div className={`${REQUESTS_CARD_CLASS_NAME} p-5`} data-testid="requests-correspondence-card">
      <h2 className="mb-4 font-semibold text-gray-800">Correspondence</h2>
      <div className="mb-6 space-y-3">
        {detail.correspondence.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 px-4 py-5 text-sm text-gray-500">
            No correspondence has been logged for this request yet.
          </div>
        ) : (
          detail.correspondence.map((item) => (
            <div key={item.id} className="rounded-lg border border-gray-200 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.direction} />
                <span className="text-xs text-gray-500">{item.channel}</span>
                <span className="text-xs text-gray-500">{item.occurred_at}</span>
              </div>
              <div className="mt-2 break-words font-medium text-gray-800">{item.subject}</div>
              <div className="mt-1 break-words text-sm text-gray-700">{item.summary}</div>
              {item.participants_json.length > 0 ? (
                <div className="mt-2 break-words text-xs text-gray-500">
                  {item.participants_json.join(", ")}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      <div className="space-y-4">
        <div className={REQUESTS_FORM_GRID_CLASS_NAME}>
          <select aria-label="Correspondence direction" value={form.direction} onChange={(event) => onChange({ ...form, direction: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME}>
            <option value="OUTBOUND">OUTBOUND</option>
            <option value="INBOUND">INBOUND</option>
          </select>
          <input type="text" placeholder="Channel" aria-label="Channel" value={form.channel} onChange={(event) => onChange({ ...form, channel: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
          <input type="date" aria-label="Occurred at" value={form.occurred_at} onChange={(event) => onChange({ ...form, occurred_at: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        </div>
        <textarea rows={2} placeholder="Participants (comma or line separated)" aria-label="Participants" value={form.participants_text} onChange={(event) => onChange({ ...form, participants_text: event.target.value })} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-24 w-full`} />
        <input type="text" placeholder="Subject" aria-label="Subject" value={form.subject} onChange={(event) => onChange({ ...form, subject: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        <textarea rows={4} placeholder="Summary" aria-label="Summary" value={form.summary} onChange={(event) => onChange({ ...form, summary: event.target.value })} className={`${REQUESTS_FIELD_CLASS_NAME} min-h-28 w-full`} />
        <input type="url" placeholder="Evidence URL" aria-label="Evidence URL" value={form.evidence_url} onChange={(event) => onChange({ ...form, evidence_url: event.target.value })} className={REQUESTS_FIELD_CLASS_NAME} />
        <button type="button" onClick={onSubmit} className={REQUESTS_PRIMARY_ACTION_CLASS_NAME}>
          Record Correspondence
        </button>
      </div>
    </div>
  );
}

function EmptyDetail({ message }: { message: string }) {
  return (
    <div
      className="rounded-lg bg-white px-6 py-10 text-center text-sm text-gray-500 shadow-sm"
      data-testid="requests-empty-detail"
    >
      {message}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex max-w-full rounded-full bg-[color:var(--brand-surface)] px-2.5 py-1 text-xs font-semibold text-[color:var(--brand-primary)]">
      {status}
    </span>
  );
}

function SimpleSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ id: string; value: string }>;
  onChange: (value: string) => void;
}) {
  if (options.length === 0) {
    return (
      <input
        type="text"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={REQUESTS_FIELD_CLASS_NAME}
      />
    );
  }

  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.id} value={option.value}>
          {option.value}
        </option>
      ))}
    </select>
  );
}

function ReportSelect({
  value,
  reports,
  placeholder,
  onChange,
}: {
  value: string;
  reports: Array<{ id: string; report_name: string; report_id: string }>;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <select aria-label={placeholder} value={value} onChange={(event) => onChange(event.target.value)} className={REQUESTS_FIELD_CLASS_NAME}>
      <option value="">{placeholder}</option>
      {reports.map((report) => (
        <option key={report.id} value={report.id}>
          {report.report_name} ({report.report_id})
        </option>
      ))}
    </select>
  );
}
