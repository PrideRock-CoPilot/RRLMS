/**
 * Breadcrumbs: src > app > features > email-designer > email template block content editor
 * Purpose: Render block-specific content controls for text, buttons, images, spacers, and parameter insertion.
 * Public contract: Exports the content editor used by the email template block settings panel.
 */
import type { RefObject } from "react";
import { Variable } from "lucide-react";

import { EMAIL_PARAMETERS } from "./emailDesignerConstants";
import {
  countValidParameters,
  isValidParameter,
} from "./emailDesignerParameters";
import type {
  EmailBlock,
  EmailBlockStyles,
} from "./emailDesignerTypes";

type EmailTemplateBlockContentEditorProps = {
  editingBlock: EmailBlock;
  showParameterPicker: boolean;
  templateBrandColor: string;
  contentTextareaRef: RefObject<HTMLTextAreaElement | null>;
  onInsertParameter: (parameter: string) => void;
  onToggleParameterPicker: () => void;
  onUpdateBlock: (block: EmailBlock) => void;
  onUpdateBlockStyles: (patch: Partial<EmailBlockStyles>) => void;
};

function getContentPlaceholder(blockType: EmailBlock["type"]): string {
  return blockType === "bulletList"
    ? "Enter list items (one per line)\nExample:\nReport: {{REPORT_NAME}}\nPeriod: {{PERIOD}}"
    : "Enter your text here...";
}

export function EmailTemplateBlockContentEditor({
  editingBlock,
  showParameterPicker,
  templateBrandColor,
  contentTextareaRef,
  onInsertParameter,
  onToggleParameterPicker,
  onUpdateBlock,
  onUpdateBlockStyles,
}: EmailTemplateBlockContentEditorProps) {
  const validParameterCount = countValidParameters(editingBlock.content);

  // Section: block content and variable controls

  return (
    <>
      {editingBlock.type !== "divider" &&
      editingBlock.type !== "spacer" &&
      editingBlock.type !== "image" &&
      editingBlock.type !== "button" ? (
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block text-xs font-medium text-gray-700">
              {editingBlock.type === "bulletList"
                ? "List Items (one per line)"
                : "Content"}
            </label>
            <button
              type="button"
              onClick={onToggleParameterPicker}
              className="flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:text-[color:var(--brand-header-start)]"
            >
              <Variable className="h-3 w-3" />
              Insert Variable
            </button>
          </div>

          {showParameterPicker ? (
            <div className="mb-2 max-h-48 overflow-y-auto rounded-md border border-gray-300 bg-gray-50 p-2">
              <div className="mb-2 text-xs font-medium text-gray-700">
                Click to insert:
              </div>
              <div className="space-y-1">
                {EMAIL_PARAMETERS.map(({ placeholder, description, defaultValue }) => (
                  <button
                    key={placeholder}
                    type="button"
                    onClick={() => onInsertParameter(placeholder)}
                    className="group flex w-full items-center justify-between rounded border border-gray-200 bg-white px-2 py-1.5 text-left text-xs hover:bg-blue-50"
                  >
                    <div>
                      <div className="font-mono font-medium text-blue-600">
                        {placeholder}
                      </div>
                      <div className="text-xs text-gray-500">{description}</div>
                    </div>
                    <div className="text-xs text-gray-400 group-hover:text-gray-600">
                      e.g., {defaultValue}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="relative">
            <textarea
              ref={contentTextareaRef}
              value={editingBlock.content}
              onChange={(event) =>
                onUpdateBlock({ ...editingBlock, content: event.target.value })
              }
              rows={editingBlock.type === "bulletList" ? 5 : 3}
              className="relative z-10 w-full resize-y rounded-md border-2 border-gray-300 bg-transparent px-3 py-2 font-mono text-sm text-transparent caret-black focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              placeholder={getContentPlaceholder(editingBlock.type)}
            />
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-md px-3 py-2 text-sm"
              style={{
                fontFamily: "Consolas, Monaco, monospace",
                whiteSpace: "pre-wrap",
                wordWrap: "break-word",
                lineHeight: "1.5",
              }}
            >
              {editingBlock.content ? (
                editingBlock.content.split(/(\{\{[A-Z_]+\}\})/g).map((part, index) =>
                  part.match(/^\{\{[A-Z_]+\}\}$/) && isValidParameter(part) ? (
                    <span key={index} className="rounded bg-yellow-200 px-0.5 text-gray-900">
                      {part}
                    </span>
                  ) : (
                    <span key={index} className="text-gray-900">
                      {part}
                    </span>
                  ),
                )
              ) : (
                <span className="text-gray-400">
                  {getContentPlaceholder(editingBlock.type)}
                </span>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
            Tip: Use Insert Variable. Valid format: {"{{"}&nbsp;UPPERCASE_NAME&nbsp;{"}}"}
            {validParameterCount > 0 ? (
              <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                {validParameterCount} valid parameter(s)
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {editingBlock.type === "button" ? (
        <>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Button Text
            </label>
            <input
              type="text"
              value={editingBlock.styles.buttonText || ""}
              onChange={(event) =>
                onUpdateBlockStyles({ buttonText: event.target.value })
              }
              title="Button text"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Button Link
            </label>
            <input
              type="text"
              value={editingBlock.styles.buttonLink || ""}
              onChange={(event) =>
                onUpdateBlockStyles({ buttonLink: event.target.value })
              }
              placeholder="{{APPROVAL_LINK}}"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Button Color
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={editingBlock.styles.buttonColor || templateBrandColor}
                onChange={(event) =>
                  onUpdateBlockStyles({ buttonColor: event.target.value })
                }
                title="Button color"
                className="h-10 w-10 rounded border border-gray-300"
              />
              <input
                type="text"
                value={editingBlock.styles.buttonColor || templateBrandColor}
                onChange={(event) =>
                  onUpdateBlockStyles({ buttonColor: event.target.value })
                }
                title="Button color hex value"
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </div>
        </>
      ) : null}

      {editingBlock.type === "image" ? (
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Image URL
          </label>
          <input
            type="text"
            value={editingBlock.styles.imageUrl || ""}
            onChange={(event) =>
              onUpdateBlockStyles({ imageUrl: event.target.value })
            }
            placeholder="https://example.com/image.png"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
      ) : null}

      {editingBlock.type === "spacer" ? (
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Height
          </label>
          <input
            type="text"
            value={editingBlock.styles.height || "32px"}
            onChange={(event) =>
              onUpdateBlockStyles({ height: event.target.value })
            }
            placeholder="32px"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
      ) : null}

      {editingBlock.type === "bulletList" ? (
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Bullet Style
          </label>
          <select
            value={editingBlock.styles.listStyleType || "disc"}
            onChange={(event) =>
              onUpdateBlockStyles({ listStyleType: event.target.value })
            }
            title="Bullet style"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            <option value="disc">Filled Circle (disc)</option>
            <option value="circle">Empty Circle (circle)</option>
            <option value="square">Square (square)</option>
            <option value="decimal">Numbers (1, 2, 3)</option>
            <option value="lower-alpha">Lowercase Letters (a, b, c)</option>
            <option value="upper-alpha">Uppercase Letters (A, B, C)</option>
            <option value="lower-roman">Lowercase Roman (i, ii, iii)</option>
            <option value="upper-roman">Uppercase Roman (I, II, III)</option>
            <option value="none">No Bullet/Number</option>
          </select>
        </div>
      ) : null}
    </>
  );
}
