/**
 * Breadcrumbs: src > app > components > AccessDenied
 * Purpose: Render the AccessDenied UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useState } from "react";

import type { AccessRequestRecord } from "../lib/rrlmsModels";

type AccessDeniedProps = {
  actorName: string;
  actorEmail: string;
  accessRequests: AccessRequestRecord[];
  title?: string;
  description?: string;
  supportMessage?: string;
  disableRequestForm?: boolean;
  onSubmit: (payload: {
    business_justification: string;
    requested_role: string | null;
    manager_email: string | null;
  }) => Promise<void>;
};

export function AccessDenied({
  actorName,
  actorEmail,
  accessRequests,
  title = "Access Denied",
  description,
  supportMessage,
  disableRequestForm = false,
  onSubmit,
}: AccessDeniedProps) {
  const [businessJustification, setBusinessJustification] = useState("");
  const [requestedRole, setRequestedRole] = useState("ANALYST");
  const [managerEmail, setManagerEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const latestRequest = accessRequests[0] ?? null;

  async function handleSubmit() {
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await onSubmit({
        business_justification: businessJustification,
        requested_role: requestedRole || null,
        manager_email: managerEmail.trim() || null,
      });
      setBusinessJustification("");
      setManagerEmail("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to submit access request.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-[#cfe4d9] bg-white shadow-[0_28px_70px_rgba(18,59,46,0.10)]">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-[radial-gradient(circle_at_top_left,_rgba(45,139,95,0.24),_transparent_52%),linear-gradient(180deg,#173f31_0%,#205541_100%)] px-8 py-10 text-white">
          <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
            Managed Access
          </div>
          <h2 className="mt-6 text-3xl font-semibold leading-tight">{title}</h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
            {description ?? `${actorName || actorEmail} does not currently have an RRLMS role assignment. Submit an access request and an administrator can review and approve the correct role.`}
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Signed in as</div>
            <div className="mt-3 text-lg font-semibold">{actorName || "Unknown user"}</div>
            <div className="text-sm text-white/80">{actorEmail || "Identity unavailable"}</div>
          </div>

          {supportMessage ? (
            <div className="mt-6 rounded-2xl border border-amber-200/30 bg-amber-100/10 p-4 text-sm leading-6 text-amber-50">
              {supportMessage}
            </div>
          ) : null}
        </div>

        <div className="px-8 py-10">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[#163b2e]">Request Access</h3>
              <p className="mt-1 text-sm text-gray-600">
                Tell the admin team what role you need and why.
              </p>
            </div>
            <div className="rounded-full bg-[#edf7f2] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#2d8b5f]">
              Secure Workflow
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Requested role</label>
                <select
                  value={requestedRole}
                  onChange={(event) => setRequestedRole(event.target.value)}
                  disabled={disableRequestForm}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] disabled:cursor-not-allowed disabled:bg-gray-100"
                  title="Requested role"
                >
                  {["ANALYST", "MANAGER", "BUSINESS_OWNER", "COMPLIANCE", "ADMIN"].map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Business justification</label>
                <textarea
                  value={businessJustification}
                  onChange={(event) => setBusinessJustification(event.target.value)}
                  rows={6}
                  disabled={disableRequestForm}
                  placeholder="Explain what work you need to perform in RRLMS, the data you need access to, and whether this request is time-sensitive."
                  className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Manager email</label>
                <input
                  type="email"
                  value={managerEmail}
                  onChange={(event) => setManagerEmail(event.target.value)}
                  disabled={disableRequestForm}
                  placeholder="manager@example.com"
                  className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>

              {errorMessage ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={disableRequestForm || isSubmitting || businessJustification.trim().length < 10}
                className="rounded-xl bg-[#2d8b5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#26754f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Access Request"}
              </button>
            </div>

            <div className="rounded-2xl border border-[#dbece3] bg-[#f7fbf8] p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#2d8b5f]">
                Current status
              </h3>
              {latestRequest ? (
                <div className="mt-4 space-y-3 text-sm text-gray-700">
                  <div>
                    <div className="font-medium text-gray-900">Latest request</div>
                    <div>Status: {latestRequest.requestStatus}</div>
                    <div>Requested role: {latestRequest.requestedRole ?? "Not specified"}</div>
                    <div>Submitted: {latestRequest.submittedAt}</div>
                  </div>
                  {latestRequest.reviewerComments ? (
                    <div>
                      <div className="font-medium text-gray-900">Reviewer comments</div>
                      <div>{latestRequest.reviewerComments}</div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="mt-4 text-sm text-gray-600">
                  No access request has been submitted yet.
                </p>
              )}

              <div className="mt-6 rounded-xl border border-[#d5e9df] bg-white px-4 py-4 text-sm text-gray-600">
                Access is granted by administrators through Databricks-backed role assignments for users or groups.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}