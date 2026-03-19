import type { CSSProperties, ReactNode } from "react";

type EmailBlockLike = {
  id?: string;
  type: string;
  content: string;
  styles?: Record<string, string | number | boolean | null | undefined>;
};

type EmailTemplateLike = {
  name?: string;
  subject: string;
  logoUrl?: string;
  brandColor?: string;
  blocks: EmailBlockLike[];
};

type RenderOptions = {
  resolveText?: (value: string) => string;
};

const HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_RASTER_DATA_PREFIXES = [
  "data:image/png;base64,",
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/gif;base64,",
  "data:image/webp;base64,",
];
const PLACEHOLDER_PATTERN = /\{\{[A-Z0-9_]+\}\}/g;
const FULL_PLACEHOLDER_PATTERN = /^\{\{[A-Z0-9_]+\}\}$/;

function resolveTextValue(value: string, options?: RenderOptions) {
  return options?.resolveText ? options.resolveText(value) : value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeUrlCandidate(value: string) {
  return value.trim();
}

function validateUrlCandidate(
  value: string,
  {
    allowImageDataUri,
    allowPlaceholders,
  }: {
    allowImageDataUri: boolean;
    allowPlaceholders: boolean;
  },
) {
  const normalized = normalizeUrlCandidate(value);
  if (!normalized) {
    return null;
  }

  const lowered = normalized.toLowerCase();
  if (lowered.startsWith("javascript:") || lowered.startsWith("file:") || lowered.startsWith("vbscript:")) {
    return null;
  }

  if (allowImageDataUri && SAFE_RASTER_DATA_PREFIXES.some((prefix) => lowered.startsWith(prefix))) {
    return normalized;
  }

  const urlToValidate = allowPlaceholders
    ? normalized.replace(PLACEHOLDER_PATTERN, "placeholder")
    : normalized;
  if (allowPlaceholders && /[{}]/.test(urlToValidate)) {
    return null;
  }

  if (allowPlaceholders && FULL_PLACEHOLDER_PATTERN.test(normalized)) {
    return normalized;
  }

  try {
    const parsed = new URL(urlToValidate);
    return HTTP_PROTOCOLS.has(parsed.protocol) ? normalized : null;
  } catch {
    return null;
  }
}

function styleString(styleMap: Record<string, string | undefined>) {
  return Object.entries(styleMap)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key}: ${value}`)
    .join("; ");
}

export function getSafeTemplateImageUrl(value: string | undefined | null) {
  return validateUrlCandidate(value ?? "", {
    allowImageDataUri: true,
    allowPlaceholders: false,
  });
}

export function getSafeTemplateButtonUrl(value: string | undefined | null) {
  return validateUrlCandidate(value ?? "", {
    allowImageDataUri: false,
    allowPlaceholders: true,
  });
}

export function renderEmailBlockPreview(
  block: EmailBlockLike,
  template: EmailTemplateLike,
  options?: RenderOptions,
): ReactNode {
  const styles = block.styles ?? {};
  const content = resolveTextValue(block.content || "", options);
  const buttonText = resolveTextValue(String(styles.buttonText || "Click Here"), options);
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
      if (safeImageUrl) {
        return (
          <img
            src={safeImageUrl}
            alt="Email content"
            style={{ maxWidth: "100%", height: "auto", display: "block" }}
          />
        );
      }
      return (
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
              backgroundColor: String(styles.buttonColor || template.brandColor || "#2d8b5f"),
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
      return (
        <hr
          style={{
            border: "none",
            borderTop: "2px solid #e5e7eb",
            margin: "16px 0",
          }}
        />
      );
    case "spacer":
      return <div style={{ height: String(styles.height || "32px") }} />;
    default:
      return null;
  }
}

export function renderEmailTemplatePreview(template: EmailTemplateLike, options?: RenderOptions) {
  const safeLogoUrl = getSafeTemplateImageUrl(template.logoUrl);

  return (
    <div className="mx-auto max-w-[600px] overflow-hidden rounded-lg bg-white shadow-[0_4px_16px_rgba(15,23,42,0.12)]">
      {safeLogoUrl ? (
        <div
          className="border-b-4 px-8 py-8 text-center"
          style={{ borderColor: template.brandColor || "#2d8b5f" }}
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
        <p className="m-0">This is an automated message from the Regulatory Reporting System.</p>
        <p className="m-0 mt-2">&copy; {new Date().getFullYear()} All rights reserved.</p>
      </div>
    </div>
  );
}

export function buildEmailTemplateHtml(template: EmailTemplateLike, options?: RenderOptions) {
  const title = escapeHtml(resolveTextValue(template.subject || template.name || "RRLMS Email", options));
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
          return `<div style="${escapeHtml(wrapperStyle)}"><h2 style="${escapeHtml(
            styleString({
              "font-size": String(styles.fontSize || "24px"),
              "font-family": String(styles.fontFamily || "Arial, sans-serif"),
              "font-weight": String(styles.fontWeight || "bold"),
              color: String(styles.color || "#1f2937"),
              "text-align": String(styles.textAlign || "left"),
              margin: "0",
            }),
          )}">${content || "Header Text"}</h2></div>`;
        case "text":
          return `<div style="${escapeHtml(wrapperStyle)}"><p style="${escapeHtml(
            styleString({
              "font-size": String(styles.fontSize || "16px"),
              "font-family": String(styles.fontFamily || "Arial, sans-serif"),
              "font-weight": String(styles.fontWeight || "normal"),
              "font-style": String(styles.fontStyle || "normal"),
              "text-decoration": String(styles.textDecoration || "none"),
              color: String(styles.color || "#4b5563"),
              "text-align": String(styles.textAlign || "left"),
              margin: "0",
              "line-height": "1.6",
            }),
          )}">${content || "Your text here..."}</p></div>`;
        case "image": {
          const safeImageUrl = getSafeTemplateImageUrl(String(styles.imageUrl || ""));
          if (!safeImageUrl) {
            return "";
          }
          return `<div style="${escapeHtml(wrapperStyle)}"><img src="${escapeHtml(
            safeImageUrl,
          )}" alt="Email content" style="${escapeHtml(
            styleString({
              "max-width": "100%",
              height: "auto",
              display: "block",
            }),
          )}"/></div>`;
        }
        case "button": {
          const buttonText = escapeHtml(resolveTextValue(String(styles.buttonText || "Click Here"), options));
          const safeButtonUrl = getSafeTemplateButtonUrl(String(styles.buttonLink || ""));
          const buttonStyle = escapeHtml(
            styleString({
              display: "inline-block",
              padding: "12px 32px",
              "background-color": String(styles.buttonColor || template.brandColor || "#2d8b5f"),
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
          if (!safeButtonUrl) {
            return `<div style="${containerStyle}"><span style="${buttonStyle}">${buttonText}</span></div>`;
          }
          return `<div style="${containerStyle}"><a href="${escapeHtml(safeButtonUrl)}" style="${buttonStyle}">${buttonText}</a></div>`;
        }
        case "bulletList": {
          const items = resolveTextValue(block.content || "", options)
            .split("\n")
            .filter((item) => item.trim())
            .map((item) => `<li style="margin-bottom: 8px;">${escapeHtml(item)}</li>`)
            .join("");
          return `<div style="${escapeHtml(wrapperStyle)}"><ul style="${escapeHtml(
            styleString({
              margin: "0",
              "padding-left": "24px",
              color: String(styles.color || "#4b5563"),
              "font-size": String(styles.fontSize || "16px"),
              "font-family": String(styles.fontFamily || "Arial, sans-serif"),
              "line-height": "1.6",
              "list-style-type": String(styles.listStyleType || "disc"),
            }),
          )}">${items || "<li>Bullet point 1</li>"}</ul></div>`;
        }
        case "divider":
          return `<hr style="${escapeHtml(
            styleString({
              border: "none",
              "border-top": "2px solid #e5e7eb",
              margin: "16px 0",
            }),
          )}"/>`;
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
              ? `<tr><td style="padding: 32px; text-align: center; border-bottom: 3px solid ${escapeHtml(
                  template.brandColor || "#2d8b5f",
                )};"><img src="${escapeHtml(safeLogoUrl)}" alt="Company Logo" style="max-width: 200px; height: auto;"/></td></tr>`
              : ""
          }
          <tr>
            <td style="padding: 32px;">
              ${blocksHtml}
            </td>
          </tr>
          <tr>
            <td style="padding: 24px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280;">
              <p style="margin: 0;">This is an automated message from the Regulatory Reporting System.</p>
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
