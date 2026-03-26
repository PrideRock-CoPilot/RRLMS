/**
 * Breadcrumbs: src > app > features > submission-detail > submission filing tab
 * Purpose: Render filing history plus typed governance records for attestations, external events, evidence, and corrective actions.
 * Public contract: Exports the filing tab component for the submission detail feature.
 */
import type { FormEvent, ReactNode } from "react";
import { AlertCircle, Clock, Landmark, Link2, ShieldCheck, Wrench } from "lucide-react";

import type {
  RequestFormConfig,
  SubmissionActionRecord,
  SubmissionAttestationRecord,
  SubmissionCorrectiveActionRecord,
  SubmissionDetailData,
  SubmissionEvidenceRecord,
  SubmissionExternalEventRecord,
} from "../../lib/rrlmsModels";
import { EmptyPanelState, type SlaBadge, SectionPanel } from "./submissionDetailUi";
import type {
  SubmissionActionFormState,
  SubmissionActionOption,
  SubmissionAttestationDecisionFormState,
  SubmissionAttestationFormState,
  SubmissionCorrectiveActionFormState,
  SubmissionEvidenceFormState,
  SubmissionExternalEventFormState,
} from "./submissionDetailModels";

// Section: filing tab component

type Props = {
  submission: SubmissionDetailData["submission"];
  actions: SubmissionActionRecord[];
  attestations: SubmissionAttestationRecord[];
  externalEvents: SubmissionExternalEventRecord[];
  evidence: SubmissionEvidenceRecord[];
  correctiveActions: SubmissionCorrectiveActionRecord[];
  latestSubmissionAction: SubmissionActionRecord | null;
  submissionSlaBadge: SlaBadge;
  submissionActionOptions: SubmissionActionOption[];
  submissionActionForm: SubmissionActionFormState;
  attestationFormData: SubmissionAttestationFormState;
  attestationDecisionForm: SubmissionAttestationDecisionFormState;
  externalEventFormData: SubmissionExternalEventFormState;
  evidenceFormData: SubmissionEvidenceFormState;
  correctiveActionFormData: SubmissionCorrectiveActionFormState;
  requestFormConfig: RequestFormConfig | null;
  selectedSubmissionAction: SubmissionActionOption;
  commentsPanel: ReactNode;
  onSubmissionActionFormChange: (patch: Partial<SubmissionActionFormState>) => void;
  onAttestationFormChange: (patch: Partial<SubmissionAttestationFormState>) => void;
  onAttestationDecisionFormChange: (patch: Partial<SubmissionAttestationDecisionFormState>) => void;
  onExternalEventFormChange: (patch: Partial<SubmissionExternalEventFormState>) => void;
  onEvidenceFormChange: (patch: Partial<SubmissionEvidenceFormState>) => void;
  onCorrectiveActionFormChange: (patch: Partial<SubmissionCorrectiveActionFormState>) => void;
  onSubmitSubmissionAction: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onSubmitAttestation: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onSubmitAttestationDecision: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onSubmitExternalEvent: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onSubmitEvidence: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onSubmitCorrectiveAction: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onCloseCorrectiveAction: (correctiveActionId: string) => Promise<void>;
  onOpenRelatedSubmission: (submissionId: string) => void;
  formatSubmissionActionLabel: (actionType: string) => string;
  getSubmissionActionBadgeClass: (actionType: string) => string;
};

const EXTERNAL_EVENT_STAGES = [
  "SUBMITTED",
  "TECHNICAL_REJECTED",
  "TECHNICAL_ACCEPTED",
  "BUSINESS_RETURNED",
  "ACCEPTED_FINAL",
  "DEFAULT_OR_PENALTY",
  "RESUBMISSION_REQUIRED",
];

export function SubmissionFilingTab({
  submission,
  actions,
  attestations,
  externalEvents,
  evidence,
  correctiveActions,
  latestSubmissionAction,
  submissionSlaBadge,
  submissionActionOptions,
  submissionActionForm,
  attestationFormData,
  attestationDecisionForm,
  externalEventFormData,
  evidenceFormData,
  correctiveActionFormData,
  requestFormConfig,
  selectedSubmissionAction,
  commentsPanel,
  onSubmissionActionFormChange,
  onAttestationFormChange,
  onAttestationDecisionFormChange,
  onExternalEventFormChange,
  onEvidenceFormChange,
  onCorrectiveActionFormChange,
  onSubmitSubmissionAction,
  onSubmitAttestation,
  onSubmitAttestationDecision,
  onSubmitExternalEvent,
  onSubmitEvidence,
  onSubmitCorrectiveAction,
  onCloseCorrectiveAction,
  onOpenRelatedSubmission,
  formatSubmissionActionLabel,
  getSubmissionActionBadgeClass,
}: Props) {
  const pendingAttestations = attestations.filter((record) => record.status === "PENDING");

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(22rem,1fr)]">
        <SectionPanel title="Lifecycle History" icon={<Clock className="h-5 w-5 text-[var(--primary)]" />} description="Structured filing and reopen history for this submission.">
          {actions.length === 0 ? <EmptyPanelState message="No lifecycle actions have been recorded for this submission yet." /> : <div className="space-y-3">{actions.map((action) => { const relatedId = typeof action.metadata_json.related_submission_id === "string" ? action.metadata_json.related_submission_id : ""; const relatedLabel = typeof action.metadata_json.related_submission_display_id === "string" ? action.metadata_json.related_submission_display_id : relatedId; return <div key={action.id} className="rounded-lg border border-gray-200 p-4"><div className="flex flex-wrap items-center gap-2"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getSubmissionActionBadgeClass(action.action_type)}`}>{formatSubmissionActionLabel(action.action_type)}</span><span className="text-xs text-gray-500">{action.effective_date || action.created_at}</span><span className="text-xs text-gray-500">by {action.created_by}</span></div>{action.reason ? <div className="mt-2 text-sm font-medium text-gray-900">{action.reason}</div> : null}{action.comments ? <div className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm text-gray-700">{action.comments}</div> : null}{relatedId ? <button type="button" onClick={() => onOpenRelatedSubmission(relatedId)} className="mt-2 text-sm font-medium text-blue-700 hover:text-blue-900">Open related submission: {relatedLabel}</button> : null}</div>; })}</div>}
        </SectionPanel>

        <div className="space-y-6">
          <SectionPanel title="Filing Snapshot" icon={<AlertCircle className="h-5 w-5 text-[var(--primary)]" />} description="Current filing state and governance record counts.">
            <div className="space-y-3 text-sm text-gray-700">
              <div className="rounded-lg bg-slate-50 px-4 py-3"><div className="flex flex-wrap items-center gap-2"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submissionSlaBadge.className}`}>{submissionSlaBadge.label}</span><span className="inline-flex rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">{submission.status}</span></div></div>
              <SnapshotRow label="Due to State" value={submission.due_to_state} />
              <SnapshotRow label="Submitted Date" value={submission.submitted_date || "Not submitted"} />
              <SnapshotRow label="Latest Lifecycle Event" value={latestSubmissionAction ? formatSubmissionActionLabel(latestSubmissionAction.action_type) : "No recorded lifecycle event"} secondary={latestSubmissionAction ? `${latestSubmissionAction.effective_date || latestSubmissionAction.created_at} / ${latestSubmissionAction.created_by}` : undefined} />
              <div className="grid gap-3 sm:grid-cols-2"><CountTile label="Attestations" value={attestations.length} /><CountTile label="External Events" value={externalEvents.length} /><CountTile label="Evidence Links" value={evidence.length} /><CountTile label="Corrective Actions" value={correctiveActions.length} /></div>
            </div>
          </SectionPanel>

          <SectionPanel title="Submission Actions" icon={<AlertCircle className="h-5 w-5 text-[var(--primary)]" />} description="Record lifecycle transitions on the current submission.">
            <form onSubmit={(event) => void onSubmitSubmissionAction(event)} className="space-y-4">
              <SelectControl label="Action" testId="submission-action-select" value={submissionActionForm.action} onChange={(value) => onSubmissionActionFormChange({ action: value })} options={submissionActionOptions.map((option) => ({ value: option.value, label: option.label }))} />
              <div className="rounded-md bg-slate-50 px-3 py-2 text-xs text-gray-600">{selectedSubmissionAction.description}</div>
              {selectedSubmissionAction.requiresEffectiveDate ? <InputControl label={selectedSubmissionAction.effectiveDateLabel || "Effective Date"} testId="submission-action-effective-date" type="date" value={submissionActionForm.effective_date} onChange={(value) => onSubmissionActionFormChange({ effective_date: value })} /> : null}
              <InputControl label="Reason" testId="submission-action-reason" value={submissionActionForm.reason} onChange={(value) => onSubmissionActionFormChange({ reason: value })} placeholder="Provide a concise reason..." />
              <TextAreaControl label="Comments" testId="submission-action-comments" rows={3} value={submissionActionForm.comments} onChange={(value) => onSubmissionActionFormChange({ comments: value })} placeholder="Add action details for the audit trail..." />
              <PrimaryButton label="Apply Action" testId="submission-action-submit" />
            </form>
          </SectionPanel>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionPanel title="Attestations" icon={<ShieldCheck className="h-5 w-5 text-[var(--primary)]" />} description="Track formal internal attestations separately from approval assignments.">
          <div className="space-y-4">{attestations.length === 0 ? <EmptyPanelState message="No attestations have been recorded yet." /> : attestations.map((record) => <GovernanceCard key={record.id} title={record.attestation_type} status={record.status} meta={`${record.requested_from || record.requested_role || "Unspecified recipient"}${record.due_at ? ` • due ${record.due_at}` : ""}`} body={record.comments} footer={record.bypass_reason ? `Bypass reason: ${record.bypass_reason}` : undefined} />)}<div className="grid gap-4 lg:grid-cols-2"><form onSubmit={(event) => void onSubmitAttestation(event)} className="space-y-3 rounded-lg border border-gray-200 p-4"><div className="text-sm font-semibold text-gray-900">Request Attestation</div><SelectControl label="Attestation Type" value={attestationFormData.attestation_type} onChange={(value) => onAttestationFormChange({ attestation_type: value })} options={(requestFormConfig?.dropdowns.attestationType ?? []).map((option) => ({ value: option.value, label: option.value }))} placeholder="Select an attestation type" /><InputControl label="Requested Role" value={attestationFormData.requested_role} onChange={(value) => onAttestationFormChange({ requested_role: value })} placeholder="MANAGER" /><InputControl label="Requested From" value={attestationFormData.requested_from} onChange={(value) => onAttestationFormChange({ requested_from: value })} placeholder="Name or mailbox" /><InputControl label="Due At" type="date" value={attestationFormData.due_at} onChange={(value) => onAttestationFormChange({ due_at: value })} /><TextAreaControl label="Comments" rows={3} value={attestationFormData.comments} onChange={(value) => onAttestationFormChange({ comments: value })} placeholder="Why this attestation is needed..." /><PrimaryButton label="Add Attestation" /></form><form onSubmit={(event) => void onSubmitAttestationDecision(event)} className="space-y-3 rounded-lg border border-gray-200 p-4"><div className="text-sm font-semibold text-gray-900">Record Decision</div><SelectControl label="Pending Attestation" value={attestationDecisionForm.attestation_id} onChange={(value) => onAttestationDecisionFormChange({ attestation_id: value })} options={pendingAttestations.map((record) => ({ value: record.id, label: `${record.attestation_type} - ${record.requested_from || record.requested_role}` }))} placeholder="Select a pending attestation" /><SelectControl label="Decision" value={attestationDecisionForm.status} onChange={(value) => onAttestationDecisionFormChange({ status: value as SubmissionAttestationDecisionFormState["status"] })} options={["ATTESTED", "REJECTED", "BYPASSED_DUE_TO_DEADLINE"].map((value) => ({ value, label: formatLabel(value) }))} /><TextAreaControl label="Comments" rows={3} value={attestationDecisionForm.comments} onChange={(value) => onAttestationDecisionFormChange({ comments: value })} placeholder="Decision notes for the filing record..." />{attestationDecisionForm.status === "BYPASSED_DUE_TO_DEADLINE" ? <TextAreaControl label="Bypass Reason" rows={2} value={attestationDecisionForm.bypass_reason} onChange={(value) => onAttestationDecisionFormChange({ bypass_reason: value })} placeholder="Explain why this attestation is being bypassed..." /> : null}<PrimaryButton label="Record Decision" disabled={!attestationDecisionForm.attestation_id} /></form></div></div>
        </SectionPanel>

        <SectionPanel title="External Events" icon={<Landmark className="h-5 w-5 text-[var(--primary)]" />} description="Track regulator acknowledgments, returns, and final dispositions as typed records.">
          <div className="space-y-4">{externalEvents.length === 0 ? <EmptyPanelState message="No regulator events have been recorded yet." /> : externalEvents.map((record) => <GovernanceCard key={record.id} title={formatLabel(record.stage)} status={record.stage} meta={`${record.event_date} • ${record.created_by}`} body={record.summary} />)}<form onSubmit={(event) => void onSubmitExternalEvent(event)} className="space-y-3 rounded-lg border border-gray-200 p-4"><div className="text-sm font-semibold text-gray-900">Add External Event</div><div className="grid gap-3 md:grid-cols-2"><SelectControl label="Stage" value={externalEventFormData.stage} onChange={(value) => onExternalEventFormChange({ stage: value })} options={EXTERNAL_EVENT_STAGES.map((value) => ({ value, label: formatLabel(value) }))} /><InputControl label="Event Date" type="date" value={externalEventFormData.event_date} onChange={(value) => onExternalEventFormChange({ event_date: value })} /></div><TextAreaControl label="Summary" rows={3} value={externalEventFormData.summary} onChange={(value) => onExternalEventFormChange({ summary: value })} placeholder="Summarize the regulator acknowledgment or disposition..." /><PrimaryButton label="Record External Event" /></form></div>
        </SectionPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionPanel title="Evidence Links" icon={<Link2 className="h-5 w-5 text-[var(--primary)]" />} description="Reference proofs and receipts in approved external storage.">
          <div className="space-y-4">{evidence.length === 0 ? <EmptyPanelState message="No evidence links have been captured yet." /> : evidence.map((record) => <GovernanceCard key={record.id} title={record.evidence_type} status={record.storage_provider} meta={`${record.captured_at}${record.retention_until ? ` • retain until ${record.retention_until}` : ""}`} body={record.description} footer={<a href={record.reference_url} target="_blank" rel="noreferrer" className="text-sm font-medium text-blue-700 hover:text-blue-900">Open linked evidence</a>} />)}<form onSubmit={(event) => void onSubmitEvidence(event)} className="space-y-3 rounded-lg border border-gray-200 p-4"><div className="text-sm font-semibold text-gray-900">Add Evidence Link</div><div className="grid gap-3 md:grid-cols-2"><SelectControl label="Evidence Type" value={evidenceFormData.evidence_type} onChange={(value) => onEvidenceFormChange({ evidence_type: value })} options={(requestFormConfig?.dropdowns.evidenceType ?? []).map((option) => ({ value: option.value, label: option.value }))} placeholder="Select an evidence type" /><SelectControl label="Storage Provider" value={evidenceFormData.storage_provider} onChange={(value) => onEvidenceFormChange({ storage_provider: value })} options={(requestFormConfig?.dropdowns.evidenceStorageProvider ?? []).map((option) => ({ value: option.value, label: option.value }))} placeholder="Select a storage provider" /></div><SelectControl label="Related External Event" value={evidenceFormData.external_event_id} onChange={(value) => onEvidenceFormChange({ external_event_id: value })} options={externalEvents.map((record) => ({ value: record.id, label: `${formatLabel(record.stage)} - ${record.event_date}` }))} placeholder="Not tied to a specific event" /><InputControl label="Reference URL" value={evidenceFormData.reference_url} onChange={(value) => onEvidenceFormChange({ reference_url: value })} placeholder="https://storage.example.com/proof.pdf" /><div className="grid gap-3 md:grid-cols-2"><InputControl label="Checksum / Hash" value={evidenceFormData.checksum_hash} onChange={(value) => onEvidenceFormChange({ checksum_hash: value })} placeholder="Optional integrity hash" /><InputControl label="Retention Until" type="date" value={evidenceFormData.retention_until} onChange={(value) => onEvidenceFormChange({ retention_until: value })} /></div><TextAreaControl label="Description" rows={3} value={evidenceFormData.description} onChange={(value) => onEvidenceFormChange({ description: value })} placeholder="Describe what this evidence proves..." /><PrimaryButton label="Add Evidence Link" /></form></div>
        </SectionPanel>

        <SectionPanel title="Corrective Actions" icon={<Wrench className="h-5 w-5 text-[var(--primary)]" />} description="Track remediation work, resubmission reasons, and closure.">
          <div className="space-y-4">{correctiveActions.length === 0 ? <EmptyPanelState message="No corrective actions have been recorded yet." /> : correctiveActions.map((record) => <GovernanceCard key={record.id} title={record.issue_source} status={record.closed_at ? "CLOSED" : "OPEN"} meta={`${record.issue_identified_at}${record.resubmission_due_date ? ` • resubmission due ${record.resubmission_due_date}` : ""}`} body={record.corrective_action_summary} footer={<div className="space-y-2">{record.resubmission_reason ? <div className="text-sm text-gray-700">Reason: {record.resubmission_reason}</div> : null}{record.resolution_summary ? <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-gray-700">{record.resolution_summary}</div> : null}{record.closed_at ? <div className="text-xs text-gray-500">Closed {record.closed_at}</div> : <button type="button" onClick={() => void onCloseCorrectiveAction(record.id)} className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Mark Closed</button>}</div>} />)}<form onSubmit={(event) => void onSubmitCorrectiveAction(event)} className="space-y-3 rounded-lg border border-gray-200 p-4"><div className="text-sm font-semibold text-gray-900">Add Corrective Action</div><SelectControl label="Related External Event" value={correctiveActionFormData.external_event_id} onChange={(value) => onCorrectiveActionFormChange({ external_event_id: value })} options={externalEvents.map((record) => ({ value: record.id, label: `${formatLabel(record.stage)} - ${record.event_date}` }))} placeholder="Not tied to a specific event" /><div className="grid gap-3 md:grid-cols-2"><InputControl label="Issue Source" value={correctiveActionFormData.issue_source} onChange={(value) => onCorrectiveActionFormChange({ issue_source: value })} placeholder="Business return, technical reject, penalty..." /><InputControl label="Issue Identified At" type="date" value={correctiveActionFormData.issue_identified_at} onChange={(value) => onCorrectiveActionFormChange({ issue_identified_at: value })} /></div><InputControl label="Resubmission Due Date" type="date" value={correctiveActionFormData.resubmission_due_date} onChange={(value) => onCorrectiveActionFormChange({ resubmission_due_date: value })} /><TextAreaControl label="Resubmission Reason" rows={2} value={correctiveActionFormData.resubmission_reason} onChange={(value) => onCorrectiveActionFormChange({ resubmission_reason: value })} placeholder="Why a resubmission or remediation track is required..." /><TextAreaControl label="Corrective Action Summary" rows={3} value={correctiveActionFormData.corrective_action_summary} onChange={(value) => onCorrectiveActionFormChange({ corrective_action_summary: value })} placeholder="Describe the plan to remediate the issue..." /><TextAreaControl label="Resolution Summary" rows={2} value={correctiveActionFormData.resolution_summary} onChange={(value) => onCorrectiveActionFormChange({ resolution_summary: value })} placeholder="Optional closure notes if already known..." /><PrimaryButton label="Add Corrective Action" /></form></div>
        </SectionPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(22rem,1fr)]"><div />{commentsPanel}</div>
    </div>
  );
}

function SnapshotRow({ label, value, secondary }: { label: string; value: string; secondary?: string }) {
  return <div className="rounded-lg border border-gray-200 px-4 py-3"><div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</div><div className="mt-1 font-medium text-gray-900">{value}</div>{secondary ? <div className="mt-1 text-xs text-gray-500">{secondary}</div> : null}</div>;
}

function CountTile({ label, value }: { label: string; value: number }) {
  return <div className="rounded-lg border border-gray-200 px-3 py-3"><div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</div><div className="mt-1 text-lg font-semibold text-gray-900">{value}</div></div>;
}

function GovernanceCard({ title, status, meta, body, footer }: { title: string; status: string; meta: string; body?: ReactNode; footer?: ReactNode }) {
  return <div className="rounded-lg border border-gray-200 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-semibold text-gray-900">{title}</div><div className="mt-1 text-xs text-gray-500">{meta}</div></div><span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{formatLabel(status)}</span></div>{body ? <div className="mt-3 text-sm text-gray-700">{body}</div> : null}{footer ? <div className="mt-3">{footer}</div> : null}</div>;
}

function SelectControl({ label, value, onChange, options, placeholder, testId }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; placeholder?: string; testId?: string }) {
  return <div><label className="mb-1 block text-sm font-medium text-gray-700">{label}</label><select data-testid={testId} title={label} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"><option value="">{placeholder || "Select an option"}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>;
}

function InputControl({ label, value, onChange, placeholder, type = "text", testId }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: "text" | "date"; testId?: string }) {
  return <div><label className="mb-1 block text-sm font-medium text-gray-700">{label}</label><input data-testid={testId} title={label} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]" /></div>;
}

function TextAreaControl({ label, rows, value, onChange, placeholder, testId }: { label: string; rows: number; value: string; onChange: (value: string) => void; placeholder?: string; testId?: string }) {
  return <div><label className="mb-1 block text-sm font-medium text-gray-700">{label}</label><textarea data-testid={testId} title={label} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]" /></div>;
}

function PrimaryButton({ label, disabled = false, testId }: { label: string; disabled?: boolean; testId?: string }) {
  return <button data-testid={testId} title={label} type="submit" disabled={disabled} className="rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-60">{label}</button>;
}

function formatLabel(value: string) {
  return value.toLowerCase().split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}
