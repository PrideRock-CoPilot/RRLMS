/**
 * Breadcrumbs: src > app > lib > rrlms-models > sharedTypes
 * Purpose: Define the shared scalar model types reused across the RRLMS frontend.
 * Public contract: Exports common record and enum-like types consumed by model and mapper modules.
 */

export type JsonRecord = Record<string, unknown>;

export type Frequency = 'Monthly' | 'Quarterly' | 'Annually' | 'Ad-Hoc';

export type SlaStatus = 'NORMAL' | 'AT_RISK' | 'OVERDUE' | 'COMPLETED' | 'REJECTED';
