/**
 * Breadcrumbs: src > app > lib > email-template-rendering > html
 * Purpose: Build sanitized email HTML output from the designer template model.
 * Public contract: Exports the HTML renderer used when downloading or sending email templates.
 */

import { APP_BRAND, DEFAULT_EMAIL_BRAND_COLOR } from "../brand";
import {
  escapeHtml,
  getSafeTemplateButtonUrl,
  getSafeTemplateImageUrl,
  resolveTextValue,
  styleString,
} from "./sanitization";
import type { EmailTemplateLike, RenderOptions } from "./types";

export function buildEmailTemplateHtml(
  template: EmailTemplateLike,
  options?: RenderOptions,
): string {
  const title = escapeHtml(
    resolveTextValue(template.subject || template.name || "RRLMS Email", options),
  );
  const safeLogoUrl = getSafeTemplateImageUrl(template.logoUrl);

  const blocksHtml = template.blocks
    .map((block) => {
      const styles = block.styles ?? {};
      const content = escapeHtml(resolveTextValue(block.content || "", options));
      const wrapperStyle = styleString({
        padding: String(styles.padding || "16px"),
        "background-color": String(styles.backgroundColor || "transparent"),
      });

      switch (block.type) {
        case "header":
          return `<div style="${escapeHtml(wrapperStyle)}"><h2 style="${escapeHtml(styleString({ "font-size": String(styles.fontSize || "24px"), "font-family": String(styles.fontFamily || "Arial, sans-serif"), "font-weight": String(styles.fontWeight || "bold"), color: String(styles.color || "#1f2937"), "text-align": String(styles.textAlign || "left"), margin: "0" }))}">${content || "Header Text"}</h2></div>`;
        case "text":
          return `<div style="${escapeHtml(wrapperStyle)}"><p style="${escapeHtml(styleString({ "font-size": String(styles.fontSize || "16px"), "font-family": String(styles.fontFamily || "Arial, sans-serif"), "font-weight": String(styles.fontWeight || "normal"), "font-style": String(styles.fontStyle || "normal"), "text-decoration": String(styles.textDecoration || "none"), color: String(styles.color || "#4b5563"), "text-align": String(styles.textAlign || "left"), margin: "0", "line-height": "1.6" }))}">${content || "Your text here..."}</p></div>`;
        case "image": {
          const safeImageUrl = getSafeTemplateImageUrl(String(styles.imageUrl || ""));
          return safeImageUrl
            ? `<div style="${escapeHtml(wrapperStyle)}"><img src="${escapeHtml(safeImageUrl)}" alt="Email content" style="${escapeHtml(styleString({ "max-width": "100%", height: "auto", display: "block" }))}"/></div>`
            : "";
        }
        case "button": {
          const buttonText = escapeHtml(
            resolveTextValue(String(styles.buttonText || "Click Here"), options),
          );
          const safeButtonUrl = getSafeTemplateButtonUrl(String(styles.buttonLink || ""));
          const buttonStyle = escapeHtml(
            styleString({
              display: "inline-block",
              padding: "12px 32px",
              "background-color": String(
                styles.buttonColor || template.brandColor || DEFAULT_EMAIL_BRAND_COLOR,
              ),
              color: "#ffffff",
              "text-decoration": "none",
              "border-radius": "6px",
              "font-weight": "600",
              "font-size": "16px",
            }),
          );
          const containerStyle = escapeHtml(
            styleString({
              padding: String(styles.padding || "16px"),
              "background-color": String(styles.backgroundColor || "transparent"),
              "text-align": String(styles.textAlign || "center"),
            }),
          );
          return safeButtonUrl
            ? `<div style="${containerStyle}"><a href="${escapeHtml(safeButtonUrl)}" style="${buttonStyle}">${buttonText}</a></div>`
            : `<div style="${containerStyle}"><span style="${buttonStyle}">${buttonText}</span></div>`;
        }
        case "bulletList": {
          const items = resolveTextValue(block.content || "", options)
            .split("\n")
            .filter((item) => item.trim())
            .map((item) => `<li style="margin-bottom: 8px;">${escapeHtml(item)}</li>`)
            .join("");
          return `<div style="${escapeHtml(wrapperStyle)}"><ul style="${escapeHtml(styleString({ margin: "0", "padding-left": "24px", color: String(styles.color || "#4b5563"), "font-size": String(styles.fontSize || "16px"), "font-family": String(styles.fontFamily || "Arial, sans-serif"), "line-height": "1.6", "list-style-type": String(styles.listStyleType || "disc") }))}">${items || "<li>Bullet point 1</li>"}</ul></div>`;
        }
        case "divider":
          return `<hr style="${escapeHtml(styleString({ border: "none", "border-top": "2px solid #e5e7eb", margin: "16px 0" }))}"/>`;
        case "spacer":
          return `<div style="${escapeHtml(styleString({ height: String(styles.height || "32px") }))}"></div>`;
        default:
          return "";
      }
    })
    .join("\n");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px;">
          ${
            safeLogoUrl
              ? `<tr><td style="padding: 32px; text-align: center; border-bottom: 3px solid ${escapeHtml(template.brandColor || DEFAULT_EMAIL_BRAND_COLOR)};"><img src="${escapeHtml(safeLogoUrl)}" alt="Company Logo" style="max-width: 200px; height: auto;"/></td></tr>`
              : ""
          }
          <tr>
            <td style="padding: 32px;">
              ${blocksHtml}
            </td>
          </tr>
          <tr>
            <td style="padding: 24px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280;">
              <p style="margin: 0;">${escapeHtml(APP_BRAND.emailFooterText)}</p>
              <p style="margin: 8px 0 0 0;">&copy; ${new Date().getFullYear()} All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
