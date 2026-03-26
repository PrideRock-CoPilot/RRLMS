/**
 * Breadcrumbs: src > app > features > reports > ReportsOverviewPanels
 * Purpose: Render the overview-style analytics panels used on the Reports page.
 * Public contract: Exports focused chart panels for submission status, compliance performance, and monthly trend reports.
 */
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  ComplianceDatum,
  MonthlyTrendDatum,
  SubmissionStatusDatum,
} from "../../lib/analyticsModels";
import { ReportPanelShell } from "./ReportPanelShell";
import { summarizeMonthlyTrend } from "./reportUtils";

type PanelProps = {
  actions: ReactNode;
};

type SubmissionStatusPanelProps = PanelProps & {
  data: SubmissionStatusDatum[];
};

type CompliancePerformancePanelProps = PanelProps & {
  data: ComplianceDatum[];
};

type MonthlyTrendPanelProps = PanelProps & {
  data: MonthlyTrendDatum[];
};

function MetricSummaryCard({
  accentClass,
  label,
  value,
}: {
  accentClass: string;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded bg-gray-50 p-3 text-center">
      <div className={`text-2xl font-bold ${accentClass}`}>{value}</div>
      <div className="mt-1 text-sm text-gray-600">{label}</div>
    </div>
  );
}

// Section: overview report panels

export function SubmissionStatusPanel({
  actions,
  data,
}: SubmissionStatusPanelProps) {
  const screenReaderSummary = data.length === 0
    ? "No submission status data is currently available."
    : `Submission statuses: ${data.map((item) => `${item.name} ${item.value}`).join(", ")}.`;

  return (
    <ReportPanelShell
      title="Submission Status Overview"
      description="Current status distribution of all regulatory submissions"
      actions={actions}
    >
      <p className="sr-only">{screenReaderSummary}</p>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={120}
              dataKey="value"
            >
              {data.map((entry) => (
                <Cell key={entry.id} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-4">
        {data.map((item) => (
          <MetricSummaryCard
            key={item.id}
            accentClass={item.textClass}
            label={item.name}
            value={item.value}
          />
        ))}
      </div>
    </ReportPanelShell>
  );
}

export function CompliancePerformancePanel({
  actions,
  data,
}: CompliancePerformancePanelProps) {
  const screenReaderSummary = data.length === 0
    ? "No compliance performance metrics are currently available."
    : `Compliance performance metrics: ${data.map((item) => `${item.name} ${item.value}`).join(", ")}.`;

  return (
    <ReportPanelShell
      title="Compliance Performance"
      description="Performance metrics for regulatory compliance"
      actions={actions}
    >
      <p className="sr-only">{screenReaderSummary}</p>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="var(--primary)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-4">
        {data.map((item) => (
          <MetricSummaryCard
            key={item.id}
            accentClass="text-[var(--primary)]"
            label={item.name}
            value={item.value}
          />
        ))}
      </div>
    </ReportPanelShell>
  );
}

export function MonthlyTrendPanel({ actions, data }: MonthlyTrendPanelProps) {
  const monthlyTotals = summarizeMonthlyTrend(data);
  const onTimeRate =
    monthlyTotals.submitted === 0
      ? 0
      : Math.round((monthlyTotals.onTime / monthlyTotals.submitted) * 100);
  const latestMonth = data[data.length - 1] ?? null;
  const screenReaderSummary = latestMonth
    ? `Six month submission trend. Total submitted ${monthlyTotals.submitted}, on-time rate ${onTimeRate} percent, late submissions ${monthlyTotals.late}. Latest month ${latestMonth.month}: ${latestMonth.submitted} submitted, ${latestMonth.onTime} on time, ${latestMonth.late} late.`
    : "No monthly trend data is currently available.";

  return (
    <ReportPanelShell
      title="6-Month Submission Trend"
      description="Historical submission trends over the past 6 months"
      actions={actions}
    >
      <p className="sr-only">{screenReaderSummary}</p>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="submitted"
              stroke="var(--primary)"
              strokeWidth={2}
              name="Total Submitted"
            />
            <Line
              type="monotone"
              dataKey="onTime"
              stroke="#10b981"
              strokeWidth={2}
              name="On-Time"
            />
            <Line
              type="monotone"
              dataKey="late"
              stroke="#ef4444"
              strokeWidth={2}
              name="Late"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 rounded bg-gray-50 p-4">
        <h4 className="mb-3 font-semibold text-gray-800">Summary Statistics</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-600">Total Submitted</div>
            <div className="text-xl font-bold text-[var(--primary)]">
              {monthlyTotals.submitted}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">On-Time Rate</div>
            <div className="text-xl font-bold text-green-600">
              {onTimeRate}%
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Late Submissions</div>
            <div className="text-xl font-bold text-red-600">
              {monthlyTotals.late}
            </div>
          </div>
        </div>
      </div>
    </ReportPanelShell>
  );
}
