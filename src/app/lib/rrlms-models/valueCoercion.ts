/**
 * Breadcrumbs: src > app > lib > rrlms-models > valueCoercion
 * Purpose: Normalize unknown API payload values into predictable frontend primitives.
 * Public contract: Exports the shared coercion helpers used by model mapping modules.
 */

import type { JsonRecord, SlaStatus } from './sharedTypes';

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asRecord(value: unknown): JsonRecord | undefined {
  return isJsonRecord(value) ? value : undefined;
}

export function asRecordArray(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.filter(isJsonRecord) : [];
}

export function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return fallback;
}

export function asNullableString(value: unknown): string | null {
  const next = asString(value);
  return next ? next : null;
}

export function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === '1';
}

export function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => asString(item).trim()).filter(Boolean);
}

export function asSlaStatus(
  value: unknown,
  fallback: SlaStatus = 'NORMAL',
): SlaStatus {
  const normalized = asString(value, fallback).toUpperCase();

  if (
    normalized === 'NORMAL' ||
    normalized === 'AT_RISK' ||
    normalized === 'OVERDUE' ||
    normalized === 'COMPLETED' ||
    normalized === 'REJECTED'
  ) {
    return normalized;
  }

  return fallback;
}
