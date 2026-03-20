/**
 * Breadcrumbs: src > app > features > email-designer > email designer parameters
 * Purpose: Provide reusable parameter validation and preview substitution helpers for the email designer.
 * Public contract: Exports parameter-aware helpers used by the email designer feature.
 */
import { EMAIL_PARAMETERS } from "./emailDesignerConstants";

const VALID_PARAMETERS = new Set(
  EMAIL_PARAMETERS.map((parameter) => parameter.placeholder),
);

export function isValidParameter(parameter: string): boolean {
  return VALID_PARAMETERS.has(parameter);
}

export function countValidParameters(content: string): number {
  const matches = content.match(/\{\{[A-Z_]+\}\}/g) ?? [];
  return matches.filter(isValidParameter).length;
}

export function replaceParametersWithDefaults(text: string): string {
  let result = text;
  EMAIL_PARAMETERS.forEach(({ placeholder, defaultValue }) => {
    result = result.replace(
      new RegExp(placeholder.replace(/[{}]/g, "\\$&"), "g"),
      defaultValue,
    );
  });
  return result;
}
