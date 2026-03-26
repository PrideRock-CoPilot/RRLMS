/**
 * Breadcrumbs: src > app > lib > rrlms-models > catalogRecordMappers
 * Purpose: Map catalog, storage, note, and email payloads into typed frontend models.
 * Public contract: Exports the catalog-level mapper functions used by report and email features.
 */

import { DEFAULT_EMAIL_BRAND_COLOR } from '../brand';
import type {
  CatalogEditorData,
  CatalogReport,
  EmailTemplateRecord,
  EmailTemplateSummary,
  ReportComment,
  ReportNote,
  StorageLinkRecord,
} from './catalogTypes';
import {
  mapApprovalPathStep,
  mapLayoutTemplateRecord,
  mapSqlQueryRecord,
  mapWorkflowStepRecord,
  mapWorkflowTimeline,
} from './catalogLayoutMappers';
import {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asString,
  asStringArray,
} from './valueCoercion';

function mapStorageLinkRecord(value: unknown): StorageLinkRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    link_type: asString(record.link_type, 'SHAREPOINT'),
    link_url: asString(record.link_url),
    link_name: asString(record.link_name),
    description: asString(record.description),
    created_at: asString(record.created_at),
    is_active: record.is_active === undefined ? true : asBoolean(record.is_active),
  };
}

function mapReportNote(value: unknown): ReportNote {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    content: asString(record.content),
    author: asString(record.author),
    created_at: asString(record.created_at),
    is_pinned: asBoolean(record.is_pinned),
  };
}

function mapReportComment(value: unknown): ReportComment {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    content: asString(record.content),
    author: asString(record.author),
    author_role: asString(record.author_role),
    created_at: asString(record.created_at),
    tab_context: asString(record.tab_context, 'basic'),
  };
}

function mapEmailTemplateRecord(value: unknown): EmailTemplateRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asNullableString(record.id) ?? undefined,
    name: asNullableString(record.name) ?? undefined,
    subject: asString(record.subject, 'Approval Required'),
    logo_url: asNullableString(record.logo_url) ?? undefined,
    brand_color: asNullableString(record.brand_color) ?? undefined,
    blocks_json: asRecordArray(record.blocks_json),
  };
}

export function mapEmailTemplateSummary(value: unknown): EmailTemplateSummary {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name, 'Untitled Template'),
    subject: asString(record.subject),
    logoUrl: asString(record.logo_url),
    brandColor: asString(record.brand_color, DEFAULT_EMAIL_BRAND_COLOR),
    blocks: asRecordArray(record.blocks_json),
    isDefault: asBoolean(record.is_default),
    createdAt: asString(record.created_at),
    updatedAt: asString(record.updated_at),
    createdBy: asString(record.created_by),
  };
}

export function mapCatalogReport(value: unknown): CatalogReport {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    regulatory_body: asString(record.regulatory_body),
    frequency: asString(record.frequency, 'Monthly') as CatalogReport['frequency'],
    due_day: asNullableNumber(record.due_day),
    sla_profile_id: asNullableString(record.sla_profile_id),
    description: asString(record.description),
    queries: asString(record.queries),
    report_formats: asStringArray(record.report_formats),
    submission_channel: asString(record.submission_channel),
    layout_version: asString(record.layout_version),
    approval_path: asRecordArray(record.approval_path).map(mapApprovalPathStep),
    workflow_steps: asRecordArray(record.workflow_steps).map(mapWorkflowStepRecord),
    is_active: asNumber(record.is_active, 1),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
    deactivated_at: asNullableString(record.deactivated_at),
    deactivated_by: asNullableString(record.deactivated_by),
  };
}

export function mapCatalogEditorData(value: unknown): CatalogEditorData {
  const record = asRecord(value) ?? {};
  return {
    ...mapCatalogReport(record),
    selected_layout_template_id: asString(record.selected_layout_template_id),
    workflow_timeline: mapWorkflowTimeline(record.workflow_timeline),
    layout_templates: asRecordArray(record.layout_templates).map(mapLayoutTemplateRecord),
    sql_queries: asRecordArray(record.sql_queries).map(mapSqlQueryRecord),
    storage_links: asRecordArray(record.storage_links).map(mapStorageLinkRecord),
    notes: asRecordArray(record.notes).map(mapReportNote),
    comments: asRecordArray(record.comments).map(mapReportComment),
    email_template: record.email_template ? mapEmailTemplateRecord(record.email_template) : null,
  };
}
