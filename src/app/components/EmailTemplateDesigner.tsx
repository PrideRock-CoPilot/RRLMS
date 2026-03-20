/**
 * Breadcrumbs: src > app > components > EmailTemplateDesigner
 * Purpose: Preserve the public email designer import surface while delegating implementation to feature modules.
 * Public contract: Exports the email designer component and template types used by page-level callers.
 */
import { EmailTemplateDesignerFeature } from "../features/email-designer/EmailTemplateDesignerFeature";
import type { EmailTemplateDesignerProps } from "../features/email-designer/emailDesignerTypes";

export type {
  EmailBlock,
  EmailTemplate,
} from "../features/email-designer/emailDesignerTypes";

export function EmailTemplateDesigner(props: EmailTemplateDesignerProps) {
  return <EmailTemplateDesignerFeature {...props} />;
}
