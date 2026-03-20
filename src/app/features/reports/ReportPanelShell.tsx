/**
 * Breadcrumbs: src > app > features > reports > ReportPanelShell
 * Purpose: Provide a consistent framed layout for each analytics report panel.
 * Public contract: Exports the shared report-panel shell used by Reports chart views.
 */
import type { ReactNode } from "react";

type ReportPanelShellProps = {
  title: string;
  description: string;
  actions: ReactNode;
  children: ReactNode;
};

export function ReportPanelShell({
  title,
  description,
  actions,
  children,
}: ReportPanelShellProps) {
  return (
    <div className="rounded-lg bg-white shadow">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <p className="mt-1 text-sm text-gray-600">{description}</p>
        </div>
        {actions}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}
