/**
 * Breadcrumbs: src > app > lib > rrlms-models > accessTypes
 * Purpose: Define access-request and agreement model shapes shared across access control features.
 * Public contract: Exports access-related frontend types consumed by pages, dialogs, and API clients.
 */

export type AccessRequestRecord = {
  id: string;
  requesterEmail: string;
  requesterName: string;
  requestedRole: string | null;
  businessJustification: string;
  managerEmail: string | null;
  requestStatus: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewerComments: string;
  approvedRole: string | null;
};

export type UserAgreementRecord = {
  id: string;
  agreementType: string;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  requiresAcceptance: boolean;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
};

export type UserAgreementStatusRecord = UserAgreementRecord & {
  acceptedAt: string | null;
  acceptedVersion: string | null;
  isCurrentVersionAccepted: boolean;
  isPendingAcceptance: boolean;
};

export type CurrentAccessData = {
  actor: {
    actorName: string;
    actorEmail: string;
    actorRole: string;
    authMode: string;
    hasAccess: boolean;
    directoryGroups: string[];
  };
  pendingAgreements: UserAgreementRecord[];
  accessRequests: AccessRequestRecord[];
};
