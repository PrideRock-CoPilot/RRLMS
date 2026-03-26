/**
 * Breadcrumbs: src > app > features > email-designer > email template block settings
 * Purpose: Render the selected-block settings sidebar for the email template designer.
 * Public contract: Exports the block settings panel used by the email template designer feature.
 */
import type { RefObject } from "react";
import { Settings } from "lucide-react";

import type {
  EmailBlock,
  EmailBlockStyles,
} from "./emailDesignerTypes";
import { EmailTemplateBlockContentEditor } from "./EmailTemplateBlockContentEditor";
import { EmailTemplateBlockStyleEditor } from "./EmailTemplateBlockStyleEditor";

type EmailTemplateBlockSettingsProps = {
  editingBlock: EmailBlock | null;
  showParameterPicker: boolean;
  templateBrandColor: string;
  contentTextareaRef: RefObject<HTMLTextAreaElement | null>;
  onClose: () => void;
  onInsertParameter: (parameter: string) => void;
  onToggleParameterPicker: () => void;
  onUpdateBlock: (block: EmailBlock) => void;
  onUpdateBlockStyles: (patch: Partial<EmailBlockStyles>) => void;
};

export function EmailTemplateBlockSettings({
  editingBlock,
  showParameterPicker,
  templateBrandColor,
  contentTextareaRef,
  onClose,
  onInsertParameter,
  onToggleParameterPicker,
  onUpdateBlock,
  onUpdateBlockStyles,
}: EmailTemplateBlockSettingsProps) {
  if (!editingBlock) {
    return null;
  }

  return (
    <div className="w-80 rounded-lg bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b pb-3">
        <h3 className="flex items-center gap-2 font-bold text-gray-800">
          <Settings className="h-5 w-5 text-[var(--primary)]" />
          <span className="capitalize">{editingBlock.type}</span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        >
          Close
        </button>
      </div>

      <div className="max-h-[calc(100vh-500px)] space-y-4 overflow-y-auto pr-2">
        <EmailTemplateBlockContentEditor
          editingBlock={editingBlock}
          showParameterPicker={showParameterPicker}
          templateBrandColor={templateBrandColor}
          contentTextareaRef={contentTextareaRef}
          onInsertParameter={onInsertParameter}
          onToggleParameterPicker={onToggleParameterPicker}
          onUpdateBlock={onUpdateBlock}
          onUpdateBlockStyles={onUpdateBlockStyles}
        />
        <EmailTemplateBlockStyleEditor
          editingBlock={editingBlock}
          onUpdateBlockStyles={onUpdateBlockStyles}
        />
      </div>
    </div>
  );
}
