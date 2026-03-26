/**
 * Breadcrumbs: src > app > features > reports > ReportsRiskPanels
 * Purpose: Render the risk-oriented analytics panels used on the Reports page.
 * Public contract: Exports focused chart panels for risk metrics and regulatory-body distribution reports.
 */
import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  RegulatoryBodyDatum,
  RiskMetricDatum,
} from "../../lib/analyticsModels";
import { ReportPanelShell } from "./ReportPanelShell";

type PanelProps = {
  actions: ReactNode;
};

type RiskMetricsPanelProps = PanelProps & {
  data: RiskMetricDatum[];
};

type RegulatoryBodiesPanelProps = PanelProps & {
  data: RegulatoryBodyDatum[];
};

// Section: risk report panels

export function RiskMetricsPanel({ actions, data }: RiskMetricsPanelProps) {
  const highRiskItems = data
    .filter((item) => item.count > 0)
    .sort((left, right) => right.count - left.count);
  const screenReaderSummary = highRiskItems.length === 0
    ? "No current risk indicators are flagged."
    : `Risk metrics: ${highRiskItems.map((item) => `${item.category} ${item.count}`).join(", ")}.`;

  return (
    <ReportPanelShell
      title="Risk Metrics"
      description="Current risk indicators derived from live submission status"
      actions={actions}
    >
      <p className="sr-only">{screenReaderSummary}</p>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="category" type="category" width={170} />
            <Tooltip />
            <Bar dataKey="count" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 rounded border border-red-200 bg-red-50 p-4">
        <h4 className="mb-3 flex items-center gap-2 font-semibold text-red-800">
          <AlertTriangle className="h-5 w-5" />
          High Risk Areas
        </h4>
        <div className="space-y-2">
          {highRiskItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{item.category}</span>
              <span className="rounded bg-red-200 px-2 py-1 text-xs font-semibold text-red-800">
                {item.count} {item.count === 1 ? "item" : "items"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ReportPanelShell>
  );
}

export function RegulatoryBodiesPanel({
  actions,
  data,
}: RegulatoryBodiesPanelProps) {
  const totalSubmissions = data.reduce(
    (sum, item) => sum + item.submissions,
    0,
  );
  const topBody = [...data].sort((left, right) => right.submissions - left.submissions)[0] ?? null;
  const screenReaderSummary = topBody
    ? `Submissions by regulatory body. Total submissions ${totalSubmissions}. Highest volume ${topBody.name} with ${topBody.submissions} submissions. ${data.map((body) => `${body.name} ${body.submissions}`).join(", ")}.`
    : "No regulatory body submission data is currently available.";

  return (
    <ReportPanelShell
      title="Submissions by Regulatory Body"
      description="Distribution of submissions across regulatory bodies"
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
            <Bar dataKey="submissions" fill="var(--primary)">
              {data.map((entry) => (
                <Cell key={entry.id} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 rounded bg-gray-50 p-4">
        <h4 className="mb-3 font-semibold text-gray-800">
          Regulatory Body Breakdown
        </h4>
        <div className="space-y-3">
          {data.map((body) => (
            <div key={body.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`h-4 w-4 rounded ${body.badgeClass}`} />
                <span className="text-sm font-medium text-gray-700">
                  {body.name}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {body.submissions} submissions
                </span>
                <span className="text-sm text-gray-500">
                  {totalSubmissions === 0
                    ? 0
                    : Math.round((body.submissions / totalSubmissions) * 100)}
                  %
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ReportPanelShell>
  );
}
