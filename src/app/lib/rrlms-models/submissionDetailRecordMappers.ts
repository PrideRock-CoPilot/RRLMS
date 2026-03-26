/**
 * Breadcrumbs: src > app > lib > rrlms-models > submission detail record mappers
 * Purpose: Keep generic task, artifact, comment, activity, and action record mapping out of the main submission detail facade.
 * Public contract: Exports focused submission-detail sub-mappers used by submissionDetailMappers.
 */

import type {
  SubmissionActionRecord,
  SubmissionActivity,
  SubmissionArtifact,
  SubmissionComment,
  SubmissionTask,
} from './submissionTypes';
import {
  asNullableString,
  asRecord,
  asSlaStatus,
  asString,
} from './valueCoercion';

// Section: workflow and timeline sub-mappers

export function mapSubmissionTask(value: unknown): SubmissionTask {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    task_name: asString(record.task_name),
    status: asString(record.status, 'TODO') as SubmissionTask['status'],
    assignee: asString(record.assignee),
    due_date: asString(record.due_date),
    created_at: asString(record.created_at),
    completed_at: asNullableString(record.completed_at),
    description: asString(record.description),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
  };
}

export function mapSubmissionArtifact(value: unknown): SubmissionArtifact {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    artifact_name: asString(record.artifact_name),
    artifact_url: asString(record.artifact_url),
    artifact_type: asString(record.artifact_type),
    version: asString(record.version),
    uploaded_by: asString(record.uploaded_by),
    uploaded_at: asString(record.uploaded_at),
    file_size: asString(record.file_size),
    status: asString(record.status),
  };
}

export function mapSubmissionComment(value: unknown): SubmissionComment {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    author: asString(record.author),
    author_role: asString(record.author_role),
    content: asString(record.content),
    created_at: asString(record.created_at),
  };
}

export function mapSubmissionActivity(value: unknown): SubmissionActivity {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action: asString(record.action),
    actor: asString(record.actor),
    timestamp: asString(record.timestamp),
    details: asString(record.details),
  };
}

export function mapSubmissionActionRecord(value: unknown): SubmissionActionRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action_type: asString(record.action_type),
    reason: asString(record.reason),
    effective_date: asNullableString(record.effective_date),
    comments: asString(record.comments),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
  };
}
