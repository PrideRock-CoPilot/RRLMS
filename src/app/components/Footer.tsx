import { Link } from "react-router";

const FOOTER_LINKS = [
  { label: "Submission Queue", to: "/submission-queue" },
  { label: "Audit Log", to: "/audit-log" },
  { label: "System Configuration", to: "/admin-config" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white/90 px-6 py-4 text-sm backdrop-blur">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="font-semibold text-gray-800">RRLMS</p>
          <p className="mt-1 text-xs text-gray-500">
            Regulatory Reporting Lifecycle Management System for governed,
            auditable submission workflows.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-gray-600">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="transition-colors hover:text-[#2d8b5f]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <p className="text-xs text-gray-400">
            UTC timestamps • Databricks-managed access • ©{" "}
            {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
