/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog schedule tab
 * Purpose: Render schedule, cadence, and lead-time controls for report definitions.
 * Public contract: Exports the schedule tab used by the report catalog editor route.
 */
import { AlertCircle } from 'lucide-react';

import type {
  FormData,
  LayoutTemplate,
  WorkflowTimeline,
} from './reportCatalogFormModels';

type SlaProfileOption = {
  id: string;
  name: string;
};

type ScheduleField =
  | 'frequency'
  | 'due_day'
  | 'sla_profile_id'
  | 'submission_channel'
  | 'report_formats'
  | 'selected_layout_template_id';

type ReportCatalogScheduleTabProps = {
  formData: FormData;
  frequencyOptions: string[];
  dueDayOptions: string[];
  slaProfileOptions: SlaProfileOption[];
  submissionChannelOptions: string[];
  activeLayoutTemplates: LayoutTemplate[];
  workflowTimeline: WorkflowTimeline;
  totalDaysNeeded: number;
  onFormFieldChange: (field: ScheduleField, value: string) => void;
  onWorkflowTimelineFieldChange: (
    field: keyof WorkflowTimeline,
    value: number,
  ) => void;
};

export function ReportCatalogScheduleTab({
  formData,
  frequencyOptions,
  dueDayOptions,
  slaProfileOptions,
  submissionChannelOptions,
  activeLayoutTemplates,
  workflowTimeline,
  totalDaysNeeded,
  onFormFieldChange,
  onWorkflowTimelineFieldChange,
}: ReportCatalogScheduleTabProps) {
  // Section: schedule tab content

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-gray-800">Report Schedule</h3>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Frequency *
            </label>
            <select
              name="frequency"
              value={formData.frequency}
              onChange={(event) => onFormFieldChange('frequency', event.target.value)}
              required
              title="Select report frequency"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {frequencyOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Due Day {formData.frequency !== 'Ad-Hoc' && '(1-31)'}
            </label>
            <select
              name="due_day"
              value={formData.due_day}
              onChange={(event) => onFormFieldChange('due_day', event.target.value)}
              title="Select due day"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {dueDayOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              SLA Profile
            </label>
            <select
              name="sla_profile_id"
              value={formData.sla_profile_id}
              onChange={(event) => onFormFieldChange('sla_profile_id', event.target.value)}
              title="Select SLA profile"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {slaProfileOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Submission Channel *
            </label>
            <select
              name="submission_channel"
              value={formData.submission_channel}
              onChange={(event) => onFormFieldChange('submission_channel', event.target.value)}
              required
              title="Select submission channel"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {submissionChannelOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Report Formats *
            </label>
            <input
              type="text"
              name="report_formats"
              value={formData.report_formats}
              onChange={(event) => onFormFieldChange('report_formats', event.target.value)}
              required
              placeholder="Excel, PDF, CSV"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <p className="mt-1 text-xs text-gray-500">Comma-separated list</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Layout Template *
            </label>
            <select
              name="selected_layout_template_id"
              value={formData.selected_layout_template_id}
              onChange={(event) =>
                onFormFieldChange('selected_layout_template_id', event.target.value)
              }
              required
              title="Select active layout template"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {activeLayoutTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.template_name} ({template.version})
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">Active layout templates only</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800">Workflow Timeline</h3>
          <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-4 py-2">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-800">
              Total: {totalDaysNeeded} days needed before due date
            </span>
          </div>
        </div>
        <p className="mb-6 text-sm text-gray-600">
          Configure how many days before the due date each workflow stage should begin
        </p>
        <div className="grid grid-cols-5 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Analyst Start (days before due)
            </label>
            <input
              type="number"
              min="1"
              value={workflowTimeline.analyst_start_days}
              onChange={(event) =>
                onWorkflowTimelineFieldChange(
                  'analyst_start_days',
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              title="Analyst start days before due date"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Manager Review (days)
            </label>
            <input
              type="number"
              min="1"
              value={workflowTimeline.manager_review_days}
              onChange={(event) =>
                onWorkflowTimelineFieldChange(
                  'manager_review_days',
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              title="Manager review days"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Compliance Review (days)
            </label>
            <input
              type="number"
              min="1"
              value={workflowTimeline.compliance_review_days}
              onChange={(event) =>
                onWorkflowTimelineFieldChange(
                  'compliance_review_days',
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              title="Compliance review days"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Final Approval (days)
            </label>
            <input
              type="number"
              min="1"
              value={workflowTimeline.final_approval_days}
              onChange={(event) =>
                onWorkflowTimelineFieldChange(
                  'final_approval_days',
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              title="Final approval days"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Buffer Days
            </label>
            <input
              type="number"
              min="0"
              value={workflowTimeline.buffer_days}
              onChange={(event) =>
                onWorkflowTimelineFieldChange(
                  'buffer_days',
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              title="Buffer days"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h4 className="mb-3 text-sm font-semibold text-gray-700">Timeline Visualization</h4>
          <div className="flex items-center gap-2">
            <div className="flex h-10 flex-1 items-center justify-center rounded-l bg-[var(--primary)] text-xs font-medium text-white">
              Analyst ({workflowTimeline.analyst_start_days}d)
            </div>
            <div className="flex h-10 flex-1 items-center justify-center bg-green-500 text-xs font-medium text-white">
              Manager ({workflowTimeline.manager_review_days}d)
            </div>
            <div className="flex h-10 flex-1 items-center justify-center bg-yellow-500 text-xs font-medium text-white">
              Compliance ({workflowTimeline.compliance_review_days}d)
            </div>
            <div className="flex h-10 flex-1 items-center justify-center bg-purple-500 text-xs font-medium text-white">
              Final ({workflowTimeline.final_approval_days}d)
            </div>
            <div className="flex h-10 flex-1 items-center justify-center rounded-r bg-gray-400 text-xs font-medium text-white">
              Buffer ({workflowTimeline.buffer_days}d)
            </div>
          </div>
          <div className="mt-3 text-center text-xs text-gray-600">
            Start work {totalDaysNeeded} days before the {formData.due_day} deadline to ensure timely submission.
          </div>
        </div>
      </div>
    </div>
  );
}
