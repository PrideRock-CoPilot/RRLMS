import type { ReactNode } from "react";
import { motion } from "motion/react";
import { BarChart3, ClipboardList, FileText, FolderOpen, Inbox, LayoutDashboard, MessageSquareMore, ScrollText, Settings } from "lucide-react";

type PreviewShellProps = {
  title: string;
  subtitle: string;
  activeNav: string;
  children: ReactNode;
};

const primaryNav = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Requests", icon: MessageSquareMore },
  { label: "Report Catalog", icon: FolderOpen },
  { label: "Submission Queue", icon: ClipboardList },
  { label: "Approval Inbox", icon: Inbox },
  { label: "Reports", icon: FileText },
  { label: "Analytics", icon: BarChart3 },
  { label: "Audit Log", icon: ScrollText },
  { label: "Admin", icon: Settings },
];

export function PreviewShell({ title, subtitle, activeNav, children }: PreviewShellProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="overflow-hidden rounded-[32px] border border-[color:var(--brand-border)] bg-white shadow-[0_24px_60px_rgba(16,35,67,0.10)]"
    >
      <div className="border-b border-[color:var(--brand-border)] bg-[linear-gradient(135deg,#f7fbff_0%,#eef5ff_100%)] px-5 py-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--brand-primary)]">Training preview</div>
        <div className="mt-1 text-lg font-semibold text-[color:var(--brand-ink)]">{title}</div>
        <div className="mt-1 text-sm text-slate-600">{subtitle}</div>
      </div>

      <div className="grid min-h-[26rem] gap-0 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="border-r border-[#e3ecf9] bg-[color:var(--brand-page-alt)] px-3 py-4">
          <div className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[color:var(--brand-ink)] shadow-sm">
            RRLMS Workspace
          </div>
          <div className="mt-4 space-y-2">
            {primaryNav.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2 text-sm ${
                  activeNav === label ? "bg-white font-semibold text-[color:var(--brand-ink)] shadow-sm ring-1 ring-[color:var(--brand-border)]" : "text-slate-600"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </div>
            ))}
          </div>
        </aside>

        <div className="bg-[linear-gradient(180deg,#fbfdff_0%,#ffffff_100%)] p-5">{children}</div>
      </div>
    </motion.div>
  );
}

export function PreviewMetricGrid({
  items,
}: {
  items: Array<{ label: string; value: string; tone?: "blue" | "amber" | "green" | "red" }>;
}) {
  const toneClasses = {
    blue: "text-[color:var(--brand-primary)]",
    amber: "text-amber-700",
    green: "text-emerald-700",
    red: "text-rose-700",
  };
  return (
    <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-3xl border border-[#e3ecf9] bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{item.label}</div>
          <div className={`mt-2 text-2xl font-semibold ${toneClasses[item.tone ?? "blue"]}`}>{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export function PreviewPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-[#e3ecf9] bg-white p-5 shadow-sm">
      <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{title}</div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function PreviewTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: Array<Array<ReactNode>>;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e3ecf9]">
      <table className="w-full text-left text-sm">
        <thead className="bg-[color:var(--brand-page-alt)] text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf3fb] bg-white text-slate-700">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PreviewBadge({
  label,
  tone = "blue",
}: {
  label: string;
  tone?: "blue" | "amber" | "green" | "red" | "slate";
}) {
  const toneClass = {
    blue: "bg-[#e8f1ff] text-[color:var(--brand-primary)]",
    amber: "bg-amber-100 text-amber-800",
    green: "bg-emerald-100 text-emerald-800",
    red: "bg-rose-100 text-rose-800",
    slate: "bg-slate-100 text-slate-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${toneClass[tone]}`}>{label}</span>;
}

export function PreviewFieldList({ fields }: { fields: Array<[string, string]> }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-[color:var(--brand-page-alt)] px-4 py-3">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</div>
          <div className="mt-1 text-sm font-medium text-[color:var(--brand-ink)]">{value}</div>
        </div>
      ))}
    </div>
  );
}
