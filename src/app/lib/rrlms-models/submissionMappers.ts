/**
 * Breadcrumbs: src > app > lib > rrlms-models > submissionMappers
 * Purpose: Map submission queue and detail payloads into typed workflow records.
 * Public contract: Exports mapper functions for submission list, detail, and approval inbox data.
 */
// Section: submission mapper facade

export {
  mapPendingApprovalItem,
  mapSubmissionListItem,
} from './submissionQueueMappers';
export { mapSubmissionDetailData } from './submissionDetailMappers';
