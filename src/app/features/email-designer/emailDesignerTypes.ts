/**
 * Breadcrumbs: src > app > features > email-designer > email designer types
 * Purpose: Define the email designer model and public component contract.
 * Public contract: Exports the email designer types consumed by the feature modules and page-level callers.
 */
export type EmailBlockType =
  | "header"
  | "text"
  | "image"
  | "button"
  | "divider"
  | "spacer"
  | "bulletList";

export type EmailBlockStyles = {
  fontWeight?: "normal" | "bold";
  fontStyle?: "normal" | "italic";
  textDecoration?: "none" | "underline";
  fontSize?: string;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  textAlign?: "left" | "center" | "right";
  padding?: string;
  imageUrl?: string;
  buttonColor?: string;
  buttonText?: string;
  buttonLink?: string;
  height?: string;
  listStyleType?: string;
};

export type EmailBlock = {
  id: string;
  type: EmailBlockType;
  content: string;
  styles: EmailBlockStyles;
};

export type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  logoUrl: string;
  brandColor: string;
  blocks: EmailBlock[];
};

export type EmailTemplateDesignerProps = {
  initialTemplate?: EmailTemplate;
  onSave: (template: EmailTemplate) => void;
};
