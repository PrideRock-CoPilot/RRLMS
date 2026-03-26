/**
 * Breadcrumbs: src > app > lib > email-template-rendering > preview
 * Purpose: Render the interactive email template preview components for the designer experience.
 * Public contract: Exports preview rendering helpers used by the email template designer.
 */

import type { CSSProperties, ReactNode } from "react";

import { APP_BRAND, DEFAULT_EMAIL_BRAND_COLOR } from "../brand";
import {
  getSafeTemplateImageUrl,
  resolveTextValue,
} from "./sanitization";
import type { EmailBlockLike, EmailTemplateLike, RenderOptions } from "./types";

export function renderEmailBlockPreview(
  block: EmailBlockLike,
  template: EmailTemplateLike,
  options?: RenderOptions,
): ReactNode {
  const styles = block.styles ?? {};
  const content = resolveTextValue(block.content || "", options);
  const buttonText = resolveTextValue(
    String(styles.buttonText || "Click Here"),
    options,
  );
  const safeImageUrl = getSafeTemplateImageUrl(String(styles.imageUrl || ""));

  switch (block.type) {
    case "header":
      return (
        <h2
          style={{
            fontSize: String(styles.fontSize || "24px"),
            fontFamily: String(styles.fontFamily || "Arial, sans-serif"),
            fontWeight: String(styles.fontWeight || "bold") as CSSProperties["fontWeight"],
            color: String(styles.color || "#1f2937"),
            textAlign: String(styles.textAlign || "left") as CSSProperties["textAlign"],
            margin: 0,
          }}
        >
          {content || "Header Text"}
        </h2>
      );
    case "text":
      return (
        <p
          style={{
            fontSize: String(styles.fontSize || "16px"),
            fontFamily: String(styles.fontFamily || "Arial, sans-serif"),
            fontWeight: String(styles.fontWeight || "normal") as CSSProperties["fontWeight"],
            fontStyle: String(styles.fontStyle || "normal") as CSSProperties["fontStyle"],
            textDecoration: String(styles.textDecoration || "none") as CSSProperties["textDecoration"],
            color: String(styles.color || "#4b5563"),
            textAlign: String(styles.textAlign || "left") as CSSProperties["textAlign"],
            margin: 0,
            lineHeight: "1.6",
          }}
        >
          {content || "Your text here..."}
        </p>
      );
    case "image":
      return safeImageUrl ? (
        <img
          src={safeImageUrl}
          alt="Email content"
          style={{ maxWidth: "100%", height: "auto", display: "block" }}
        />
      ) : (
        <div className="flex h-32 items-center justify-center rounded border-2 border-dashed border-gray-300 bg-gray-100">
          <p className="text-sm text-gray-500">Safe image URL required</p>
        </div>
      );
    case "button":
      return (
        <div style={{ textAlign: String(styles.textAlign || "center") as CSSProperties["textAlign"] }}>
          <span
            style={{
              display: "inline-block",
              padding: "12px 32px",
              backgroundColor: String(
                styles.buttonColor || template.brandColor || DEFAULT_EMAIL_BRAND_COLOR,
              ),
              color: "#ffffff",
              borderRadius: "6px",
              fontWeight: "600",
              fontSize: "16px",
            }}
          >
            {buttonText}
          </span>
        </div>
      );
    case "bulletList": {
      const items = content.split("\n").filter((item) => item.trim());
      return (
        <ul
          style={{
            margin: 0,
            paddingLeft: "24px",
            color: String(styles.color || "#4b5563"),
            fontSize: String(styles.fontSize || "16px"),
            fontFamily: String(styles.fontFamily || "Arial, sans-serif"),
            lineHeight: "1.6",
            listStyleType: String(styles.listStyleType || "disc") as CSSProperties["listStyleType"],
          }}
        >
          {(items.length > 0 ? items : ["Bullet point 1"]).map((item, index) => (
            <li key={`${block.id ?? block.type}-${index}`} style={{ marginBottom: "8px" }}>
              {item}
            </li>
          ))}
        </ul>
      );
    }
    case "divider":
      return <hr style={{ border: "none", borderTop: "2px solid #e5e7eb", margin: "16px 0" }} />;
    case "spacer":
      return <div style={{ height: String(styles.height || "32px") }} />;
    default:
      return null;
  }
}

export function renderEmailTemplatePreview(
  template: EmailTemplateLike,
  options?: RenderOptions,
) {
  const safeLogoUrl = getSafeTemplateImageUrl(template.logoUrl);
  return (
    <div className="mx-auto max-w-[600px] overflow-hidden rounded-lg bg-white shadow-[0_4px_16px_rgba(15,23,42,0.12)]">
      {safeLogoUrl ? (
        <div
          className="border-b-4 px-8 py-8 text-center"
          style={{ borderColor: template.brandColor || DEFAULT_EMAIL_BRAND_COLOR }}
        >
          <img src={safeLogoUrl} alt="Logo" className="mx-auto max-h-16" />
        </div>
      ) : null}
      <div className="space-y-3 px-8 py-8">
        {template.blocks.map((block, index) => (
          <div
            key={block.id ?? `${block.type}-${index}`}
            style={{
              padding: String(block.styles?.padding || "16px"),
              backgroundColor: String(block.styles?.backgroundColor || "transparent"),
            }}
          >
            {renderEmailBlockPreview(block, template, options)}
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200 bg-gray-50 px-8 py-6 text-center text-xs text-gray-500">
        <p className="m-0">{APP_BRAND.emailFooterText}</p>
        <p className="m-0 mt-2">&copy; {new Date().getFullYear()} All rights reserved.</p>
      </div>
    </div>
  );
}
