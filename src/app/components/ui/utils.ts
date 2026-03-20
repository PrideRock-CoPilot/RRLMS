/**
 * Breadcrumbs: src > app > components > ui > utils
 * Purpose: Render the utils UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
