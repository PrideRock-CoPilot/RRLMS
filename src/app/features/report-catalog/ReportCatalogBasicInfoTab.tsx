/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog basic info tab
 * Purpose: Render the basic report-definition fields for the report catalog editor.
 * Public contract: Exports the basic-info tab component used by the report catalog form page.
 */
import type { ChangeEventHandler } from "react";

import type { FormData } from "./reportCatalogFormModels";

type ReportCatalogBasicInfoTabProps = {
  formData: FormData;
  lobOptions: string[];
  payorOptions: string[];
  regulatoryBodyOptions: string[];
  stateOptions: string[];
  onInputChange: ChangeEventHandler<
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  >;
};

export function ReportCatalogBasicInfoTab({
  formData,
  lobOptions,
  payorOptions,
  regulatoryBodyOptions,
  stateOptions,
  onInputChange,
}: ReportCatalogBasicInfoTabProps) {
  return (
    <div className="space-y-6 rounded-lg bg-white p-6 shadow-sm">
      <div className="grid grid-cols-2 gap-6">
        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Report Name *
          </label>
          <input
            type="text"
            name="report_name"
            value={formData.report_name}
            onChange={onInputChange}
            required
            placeholder="e.g., Monthly Enrollment Report"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Payor *
          </label>
          <select
            name="payor"
            value={formData.payor}
            onChange={onInputChange}
            required
            title="Select payor"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {payorOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            State *
          </label>
          <select
            name="state"
            value={formData.state}
            onChange={onInputChange}
            required
            title="Select state"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {stateOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Line of Business *
          </label>
          <select
            name="lob"
            value={formData.lob}
            onChange={onInputChange}
            required
            title="Select line of business"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {lobOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Regulatory Body *
          </label>
          <select
            name="regulatory_body"
            value={formData.regulatory_body}
            onChange={onInputChange}
            required
            title="Select regulatory body"
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {regulatoryBodyOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={onInputChange}
            rows={3}
            placeholder="Brief description of the report purpose and contents..."
            className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
      </div>
    </div>
  );
}
