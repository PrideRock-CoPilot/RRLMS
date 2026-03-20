/**
 * Breadcrumbs: src > app > lib > emailTemplateRendering
 * Purpose: Provide a stable barrel for email template rendering helpers.
 * Public contract: Re-exports the existing emailTemplateRendering surface so callers keep the same import path.
 */

export * from "./email-template-rendering/sanitization";
export * from "./email-template-rendering/preview";
export * from "./email-template-rendering/html";
