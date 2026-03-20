/**
 * Breadcrumbs: src > app > lib > email-template-rendering > types
 * Purpose: Define the email template rendering inputs shared by preview and HTML generation helpers.
 * Public contract: Exports email rendering types consumed by the email template rendering modules.
 */

export type EmailBlockLike = {
  id?: string;
  type: string;
  content: string;
  styles?: Record<string, string | number | boolean | null | undefined>;
};

export type EmailTemplateLike = {
  name?: string;
  subject: string;
  logoUrl?: string;
  brandColor?: string;
  blocks: EmailBlockLike[];
};

export type RenderOptions = {
  resolveText?: (value: string) => string;
};
