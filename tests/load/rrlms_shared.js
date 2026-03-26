import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.RRLMS_BASE_URL || "http://127.0.0.1:3001";
const REQUEST_TIMEOUT = __ENV.RRLMS_LOAD_TIMEOUT || "30s";

const ANALYST_HEADERS = forwardedHeaders("mike.chen@rrlms.local", "Mike Chen");
const MANAGER_HEADERS = forwardedHeaders("sarah.johnson@rrlms.local", "Sarah Johnson");
const ADMIN_HEADERS = forwardedHeaders("admin-1@rrlms.local", "Admin User");

export function buildOptions(stages) {
  return {
    stages,
    thresholds: {
      http_req_failed: ["rate<0.005"],
      "http_req_duration{route:health}": ["p(95)<2000", "p(99)<5000"],
      "http_req_duration{route:me-access}": ["p(95)<1500", "p(99)<3000"],
      "http_req_duration{route:dashboard}": ["p(95)<1500", "p(99)<3000"],
      "http_req_duration{route:catalog}": ["p(95)<2500", "p(99)<5000"],
      "http_req_duration{route:catalog-editor}": ["p(95)<2500", "p(99)<5000"],
      "http_req_duration{route:catalog-form-config}": ["p(95)<2500", "p(99)<5000"],
      "http_req_duration{route:submissions-list}": ["p(95)<1500", "p(99)<3000"],
      "http_req_duration{route:submission-detail}": ["p(95)<1500", "p(99)<3000"],
      "http_req_duration{route:approvals-pending}": ["p(95)<1500", "p(99)<3000"],
      "http_req_duration{route:config-read}": ["p(95)<2500", "p(99)<5000"],
    },
    userAgent: "rrlms-k6",
  };
}

export default function runWeightedSession() {
  const roll = Math.random();
  if (roll < 0.3) {
    startupSession();
    return;
  }
  if (roll < 0.55) {
    analystBrowseSession();
    return;
  }
  if (roll < 0.75) {
    catalogSession();
    return;
  }
  if (roll < 0.9) {
    approvalReviewSession();
    return;
  }
  adminReportingSession();
}

export function startupSession() {
  apiGet("/api/health?refresh=true", ANALYST_HEADERS, "health");
  thinkTime();
  apiGet("/api/me/access", ANALYST_HEADERS, "me-access");
  thinkTime();
  apiGet("/api/dashboard", ANALYST_HEADERS, "dashboard");
  thinkTime();
}

export function analystBrowseSession() {
  apiGet("/api/dashboard", ANALYST_HEADERS, "dashboard");
  thinkTime();
  const submissions = apiGet("/api/submissions", ANALYST_HEADERS, "submissions-list");
  const submissionId = firstSubmissionId(submissions);
  if (submissionId) {
    thinkTime();
    apiGet(`/api/submissions/${submissionId}`, ANALYST_HEADERS, "submission-detail");
  }
  thinkTime();
}

export function catalogSession() {
  const catalog = apiGet("/api/catalog", ANALYST_HEADERS, "catalog");
  const reportId = firstReportId(catalog);
  thinkTime();
  apiGet("/api/catalog/form-config", ADMIN_HEADERS, "catalog-form-config");
  if (reportId) {
    thinkTime();
    apiGet(`/api/catalog/${reportId}/editor`, ADMIN_HEADERS, "catalog-editor");
  }
  thinkTime();
}

export function approvalReviewSession() {
  const pending = apiGet("/api/approvals/pending", MANAGER_HEADERS, "approvals-pending");
  const assignment = firstItem(pending);
  const submissionId = readField(assignment, ["submission_id", "submissionId"]);
  const assignmentId = readField(assignment, ["id", "assignment_id", "assignmentId"]);
  if (submissionId) {
    thinkTime();
    apiGet(`/api/submissions/${submissionId}`, MANAGER_HEADERS, "submission-detail");
  }
  if (submissionId && assignmentId) {
    thinkTime();
    apiPost(
      `/api/submissions/${submissionId}/approvals/${assignmentId}/remind`,
      {},
      MANAGER_HEADERS,
      "approval-remind",
    );
  }
  thinkTime();
}

export function adminReportingSession() {
  apiGet("/api/analytics", ADMIN_HEADERS, "analytics-summary");
  thinkTime();
  apiGet("/api/analytics/reports?dateRange=last-6-months", ADMIN_HEADERS, "analytics-report");
  thinkTime();
  const exportJob = apiPost(
    "/api/analytics/exports",
    { report_type: "operational", format: "csv" },
    ADMIN_HEADERS,
    "analytics-export-create",
  );
  const exportJobId = readField(exportJob, ["job.id", "jobId", "job.id"]);
  if (exportJobId) {
    thinkTime();
    apiGet(`/api/analytics/exports/${exportJobId}/download`, ADMIN_HEADERS, "analytics-export-download");
  }
  thinkTime();
  apiGet("/api/config", ADMIN_HEADERS, "config-read");
  thinkTime();
}

function apiGet(path, headers, routeTag) {
  const response = http.get(`${BASE_URL}${path}`, requestParams(headers, routeTag));
  check(response, {
    [`${routeTag} status under 500`]: (result) => result.status < 500,
  });
  return safeJson(response);
}

function apiPost(path, payload, headers, routeTag) {
  const response = http.post(
    `${BASE_URL}${path}`,
    JSON.stringify(payload),
    requestParams({ ...headers, "Content-Type": "application/json" }, routeTag),
  );
  check(response, {
    [`${routeTag} status under 500`]: (result) => result.status < 500,
  });
  return safeJson(response);
}

function requestParams(headers, routeTag) {
  return {
    headers,
    tags: { route: routeTag },
    timeout: REQUEST_TIMEOUT,
  };
}

function forwardedHeaders(email, displayName) {
  return {
    "x-forwarded-access-token": `k6-token-${email}`,
    "x-forwarded-email": email,
    "x-forwarded-preferred-username": displayName,
  };
}

function firstSubmissionId(payload) {
  const first = firstItem(payload);
  return (
    readField(first, ["submission.id", "submissionId", "submission_id"]) ||
    readField(first, ["id"])
  );
}

function firstReportId(payload) {
  const first = firstItem(payload);
  return readField(first, ["id", "report_id", "reportId"]);
}

function firstItem(payload) {
  if (Array.isArray(payload) && payload.length > 0) {
    return payload[0];
  }
  if (payload && Array.isArray(payload.items) && payload.items.length > 0) {
    return payload.items[0];
  }
  return null;
}

function readField(target, candidatePaths) {
  if (!target) {
    return null;
  }
  for (const candidatePath of candidatePaths) {
    const value = candidatePath.split(".").reduce((current, segment) => {
      if (current && Object.prototype.hasOwnProperty.call(current, segment)) {
        return current[segment];
      }
      return undefined;
    }, target);
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }
  return null;
}

function safeJson(response) {
  try {
    return response.json();
  } catch (error) {
    return null;
  }
}

function thinkTime() {
  sleep(randomBetween(5, 15));
}

function randomBetween(minimumSeconds, maximumSeconds) {
  return minimumSeconds + Math.random() * (maximumSeconds - minimumSeconds);
}
