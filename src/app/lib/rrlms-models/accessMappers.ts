/**
 * Breadcrumbs: src > app > lib > rrlms-models > accessMappers
 * Purpose: Map access control payloads into typed request and agreement records.
 * Public contract: Exports mapper functions for access data and agreement status payloads.
 */

import type {
  AccessRequestRecord,
  CurrentAccessData,
  UserAgreementRecord,
  UserAgreementStatusRecord,
} from './accessTypes';
import {
  asBoolean,
  asNullableString,
  asRecord,
  asRecordArray,
  asString,
  asStringArray,
} from './valueCoercion';

export function mapAccessRequestRecord(value: unknown): AccessRequestRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    requesterEmail: asString(record.requesterEmail),
    requesterName: asString(record.requesterName),
    requestedRole: asNullableString(record.requestedRole),
    businessJustification: asString(record.businessJustification),
    managerEmail: asNullableString(record.managerEmail),
    requestStatus: asString(record.requestStatus),
    submittedAt: asString(record.submittedAt),
    reviewedAt: asNullableString(record.reviewedAt),
    reviewedBy: asNullableString(record.reviewedBy),
    reviewerComments: asString(record.reviewerComments),
    approvedRole: asNullableString(record.approvedRole),
  };
}

export function mapUserAgreementRecord(value: unknown): UserAgreementRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    agreementType: asString(record.agreementType),
    title: asString(record.title),
    content: asString(record.content),
    version: asString(record.version),
    effectiveFrom: asString(record.effectiveFrom),
    effectiveUntil: asNullableString(record.effectiveUntil),
    requiresAcceptance: asBoolean(record.requiresAcceptance),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
    isActive: asBoolean(record.isActive),
  };
}

function mapUserAgreementStatusRecord(value: unknown): UserAgreementStatusRecord {
  const record = asRecord(value) ?? {};
  const agreement = mapUserAgreementRecord(record);
  return {
    ...agreement,
    acceptedAt: asNullableString(record.acceptedAt),
    acceptedVersion: asNullableString(record.acceptedVersion),
    isCurrentVersionAccepted: asBoolean(record.isCurrentVersionAccepted),
    isPendingAcceptance: asBoolean(record.isPendingAcceptance),
  };
}

export function mapCurrentAccessData(value: unknown): CurrentAccessData {
  const record = asRecord(value) ?? {};
  const actor = asRecord(record.actor) ?? {};
  return {
    actor: {
      actorName: asString(actor.actorName),
      actorEmail: asString(actor.actorEmail),
      actorRole: asString(actor.actorRole),
      authMode: asString(actor.authMode),
      hasAccess: asBoolean(actor.hasAccess),
      directoryGroups: asStringArray(actor.directoryGroups),
    },
    pendingAgreements: asRecordArray(record.pendingAgreements).map(mapUserAgreementRecord),
    accessRequests: asRecordArray(record.accessRequests).map(mapAccessRequestRecord),
  };
}

export function mapCurrentUserAgreements(value: unknown): UserAgreementStatusRecord[] {
  return asRecordArray(value).map(mapUserAgreementStatusRecord);
}
