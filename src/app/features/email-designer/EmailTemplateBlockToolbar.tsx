/**
 * Breadcrumbs: src > app > features > email-designer > email template block toolbar
 * Purpose: Render the block insertion toolbar used by the email template designer.
 * Public contract: Exports the block toolbar used by the email template designer feature.
 */
import { Plus } from "lucide-react";

import { BLOCK_TYPES } from "./emailDesignerConstants";
import type { EmailBlock } from "./emailDesignerTypes";

type EmailTemplateBlockToolbarProps = {
  onAddBlock: (type: EmailBlock["type"]) => void;
};

export function EmailTemplateBlockToolbar({
  onAddBlock,
}: EmailTemplateBlockToolbarProps) {
  return (
    <div className="rounded-lg bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Plus className="h-4 w-4 text-[var(--primary)]" />
          Add Block:
        </div>
        {BLOCK_TYPES.map(({ type, icon: Icon, label, color }) => (
          <button
            key={type}
            type="button"
            onClick={() => onAddBlock(type)}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:opacity-80 ${color}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
