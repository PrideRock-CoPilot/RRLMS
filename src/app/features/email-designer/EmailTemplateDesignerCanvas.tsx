/**
 * Breadcrumbs: src > app > features > email-designer > email template designer canvas
 * Purpose: Render the main canvas and HTML view for the email template designer.
 * Public contract: Exports the canvas component used by the email template designer feature.
 */
import { Code, Mail, Trash2 } from "lucide-react";

import { renderEmailBlockPreview } from "../../lib/emailTemplateRendering";
import type {
  EmailBlock,
  EmailTemplate,
} from "./emailDesignerTypes";

type EmailTemplateDesignerCanvasProps = {
  activeView: "design" | "html";
  editingBlockId: string | null;
  htmlOutput: string;
  safeLogoUrl: string;
  template: EmailTemplate;
  onActiveViewChange: (view: "design" | "html") => void;
  onDeleteBlock: (blockId: string) => void;
  onMoveBlockDown: (index: number) => void;
  onMoveBlockUp: (index: number) => void;
  onSelectBlock: (block: EmailBlock) => void;
};

export function EmailTemplateDesignerCanvas({
  activeView,
  editingBlockId,
  htmlOutput,
  safeLogoUrl,
  template,
  onActiveViewChange,
  onDeleteBlock,
  onMoveBlockDown,
  onMoveBlockUp,
  onSelectBlock,
}: EmailTemplateDesignerCanvasProps) {
  return (
    <div className="flex-1 rounded-lg bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold text-gray-800">
          <Mail className="h-5 w-5 text-[var(--primary)]" />
          Email Canvas
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onActiveViewChange("design")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              activeView === "design"
                ? "bg-[var(--primary)] text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            Design
          </button>
          <button
            type="button"
            onClick={() => onActiveViewChange("html")}
            className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-sm ${
              activeView === "html"
                ? "bg-[var(--primary)] text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            <Code className="h-3 w-3" />
            HTML
          </button>
        </div>
      </div>

      {activeView === "design" ? (
        <div className="max-h-[calc(100vh-450px)] space-y-3 overflow-y-auto pr-2">
          {safeLogoUrl ? (
            <div className="border-b-4 pb-4 text-center" style={{ borderColor: template.brandColor }}>
              <img src={safeLogoUrl} alt="Logo" className="mx-auto max-h-16" />
            </div>
          ) : null}

          {template.blocks.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-16 text-center">
              <Mail className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              <p className="mb-2 text-gray-600">Your email is empty</p>
              <p className="text-sm text-gray-500">Add blocks using the toolbar above</p>
            </div>
          ) : (
            template.blocks.map((block, index) => (
              <div
                key={block.id}
                className={`group relative cursor-pointer rounded-lg border-2 transition-all hover:border-blue-400 ${
                  editingBlockId === block.id
                    ? "border-blue-500 ring-2 ring-blue-200"
                    : "border-gray-200"
                }`}
                style={{
                  padding: block.styles.padding || "16px",
                  backgroundColor: block.styles.backgroundColor || "transparent",
                }}
                onClick={() => onSelectBlock(block)}
              >
                <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onMoveBlockUp(index);
                    }}
                    disabled={index === 0}
                    className="rounded bg-gray-600 p-1 text-xs text-white hover:bg-gray-700 disabled:opacity-30"
                    title="Move Up"
                    aria-label="Move Up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onMoveBlockDown(index);
                    }}
                    disabled={index === template.blocks.length - 1}
                    className="rounded bg-gray-600 p-1 text-xs text-white hover:bg-gray-700 disabled:opacity-30"
                    title="Move Down"
                    aria-label="Move Down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onDeleteBlock(block.id);
                    }}
                    className="rounded bg-red-600 p-1 text-white hover:bg-red-700"
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <div>{renderEmailBlockPreview(block, template)}</div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="max-h-[calc(100vh-450px)] overflow-x-auto overflow-y-auto rounded-lg bg-gray-900 p-4 text-green-400">
          <pre className="whitespace-pre-wrap text-xs font-mono">{htmlOutput}</pre>
        </div>
      )}
    </div>
  );
}
