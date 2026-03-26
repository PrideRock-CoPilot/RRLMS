/**
 * Breadcrumbs: src > app > features > email-designer > email template block style editor
 * Purpose: Render shared typography, alignment, and spacing controls for the selected email block.
 * Public contract: Exports the style editor used by the email template block settings panel.
 */
import { Bold, Italic, Underline } from "lucide-react";

import { FONT_FAMILIES } from "./emailDesignerConstants";
import type {
  EmailBlock,
  EmailBlockStyles,
} from "./emailDesignerTypes";

type EmailTemplateBlockStyleEditorProps = {
  editingBlock: EmailBlock;
  onUpdateBlockStyles: (patch: Partial<EmailBlockStyles>) => void;
};

export function EmailTemplateBlockStyleEditor({
  editingBlock,
  onUpdateBlockStyles,
}: EmailTemplateBlockStyleEditorProps) {
  const supportsTextFormatting =
    editingBlock.type === "header" || editingBlock.type === "text";
  const supportsTypography =
    editingBlock.type === "header" ||
    editingBlock.type === "text" ||
    editingBlock.type === "bulletList";
  const supportsAlignment =
    editingBlock.type === "header" ||
    editingBlock.type === "text" ||
    editingBlock.type === "button" ||
    editingBlock.type === "bulletList";
  const supportsBackground =
    editingBlock.type !== "divider" && editingBlock.type !== "spacer";

  // Section: typography and layout controls

  return (
    <>
      {supportsTypography ? (
        <>
          {supportsTextFormatting ? (
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Text Style
              </label>
              <div className="flex gap-2">
                {[
                  {
                    key: "bold",
                    icon: Bold,
                    active: editingBlock.styles.fontWeight === "bold",
                    patch: {
                      fontWeight:
                        editingBlock.styles.fontWeight === "bold"
                          ? "normal"
                          : "bold",
                    },
                  },
                  {
                    key: "italic",
                    icon: Italic,
                    active: editingBlock.styles.fontStyle === "italic",
                    patch: {
                      fontStyle:
                        editingBlock.styles.fontStyle === "italic"
                          ? "normal"
                          : "italic",
                    },
                  },
                  {
                    key: "underline",
                    icon: Underline,
                    active: editingBlock.styles.textDecoration === "underline",
                    patch: {
                      textDecoration:
                        editingBlock.styles.textDecoration === "underline"
                          ? "none"
                          : "underline",
                    },
                  },
                ].map(({ key, icon: Icon, active, patch }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateBlockStyles(patch)}
                    className={`flex-1 rounded-md border px-3 py-2 ${
                      active
                        ? "border-[var(--ring)] bg-[var(--primary)] text-white"
                        : "border-gray-300 bg-white text-gray-700"
                    }`}
                  >
                    <Icon className="mx-auto h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Font Family
            </label>
            <select
              value={editingBlock.styles.fontFamily || "Arial, sans-serif"}
              onChange={(event) =>
                onUpdateBlockStyles({ fontFamily: event.target.value })
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {FONT_FAMILIES.map(({ value, label }) => (
                <option key={value} value={value} style={{ fontFamily: value }}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Font Size
            </label>
            <div className="flex gap-2">
              <select
                value={editingBlock.styles.fontSize || "16px"}
                onChange={(event) =>
                  onUpdateBlockStyles({ fontSize: event.target.value })
                }
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              >
                {["10px", "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "36px", "48px"].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={editingBlock.styles.fontSize || "16px"}
                onChange={(event) =>
                  onUpdateBlockStyles({ fontSize: event.target.value })
                }
                className="w-20 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Text Color
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={editingBlock.styles.color || "#4b5563"}
                onChange={(event) =>
                  onUpdateBlockStyles({ color: event.target.value })
                }
                className="h-10 w-10 rounded border border-gray-300"
              />
              <input
                type="text"
                value={editingBlock.styles.color || "#4b5563"}
                onChange={(event) =>
                  onUpdateBlockStyles({ color: event.target.value })
                }
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </div>
        </>
      ) : null}

      {supportsAlignment ? (
        <div>
          <label className="mb-2 block text-xs font-medium text-gray-700">
            Alignment
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["left", "center", "right"] as const).map((alignment) => (
              <button
                key={alignment}
                type="button"
                onClick={() => onUpdateBlockStyles({ textAlign: alignment })}
                className={`rounded-md border px-3 py-2 text-xs capitalize ${
                  editingBlock.styles.textAlign === alignment
                    ? "border-[var(--ring)] bg-[var(--primary)] text-white"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                {alignment}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {supportsBackground ? (
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Background
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={editingBlock.styles.backgroundColor || "#ffffff"}
              onChange={(event) =>
                onUpdateBlockStyles({ backgroundColor: event.target.value })
              }
              className="h-10 w-10 rounded border border-gray-300"
            />
            <input
              type="text"
              value={editingBlock.styles.backgroundColor || "transparent"}
              onChange={(event) =>
                onUpdateBlockStyles({ backgroundColor: event.target.value })
              }
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
        </div>
      ) : null}

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Padding
        </label>
        <input
          type="text"
          value={editingBlock.styles.padding || "16px"}
          onChange={(event) =>
            onUpdateBlockStyles({ padding: event.target.value })
          }
          placeholder="16px"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
      </div>
    </>
  );
}
