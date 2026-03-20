/**
 * Breadcrumbs: src > app > features > email-designer > email template preview modal
 * Purpose: Render the sample-data preview modal for the email template designer.
 * Public contract: Exports the preview modal used by the email template designer feature.
 */
import { renderEmailTemplatePreview } from "../../lib/emailTemplateRendering";
import type { EmailTemplate } from "./emailDesignerTypes";

type EmailTemplatePreviewModalProps = {
  isOpen: boolean;
  template: EmailTemplate;
  resolveText: (value: string) => string;
  onClose: () => void;
};

export function EmailTemplatePreviewModal({
  isOpen,
  template,
  resolveText,
  onClose,
}: EmailTemplatePreviewModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-8"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.25)" }}
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4">
          <h3 className="font-bold text-gray-800">
            Email Preview (with Sample Data)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
          >
            Close
          </button>
        </div>
        <div className="p-8">
          {renderEmailTemplatePreview(template, { resolveText })}
        </div>
      </div>
    </div>
  );
}
