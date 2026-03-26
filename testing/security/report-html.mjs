/**
 * Breadcrumbs: testing > security > report html
 * Purpose: Render a standalone HTML report for security-runner evidence packs and manual audit review.
 * Public contract: Exports a pure renderer that accepts the completed report plus artifact manifest metadata.
 */

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderFrameworkRows(frameworks) {
  return Object.entries(frameworks)
    .map(
      ([frameworkName, counts]) => `
        <tr>
          <td>${escapeHtml(frameworkName)}</td>
          <td>${counts.pass}</td>
          <td>${counts.fail}</td>
          <td>${counts.warn}</td>
          <td>${counts.total}</td>
        </tr>`,
    )
    .join("");
}

function renderResultRows(results) {
  return results
    .map((result) => {
      const status = result.skipped
        ? "SKIP"
        : !result.pass
          ? "FAIL"
          : result.warning
            ? "WARN"
            : "PASS";
      const statusClass = status.toLowerCase();
      return `
        <tr>
          <td class="status ${statusClass}">${status}</td>
          <td>${escapeHtml(result.suiteId)}</td>
          <td>${escapeHtml(result.testId)}</td>
          <td>${escapeHtml(result.name)}</td>
          <td>${escapeHtml(result.environment)}</td>
          <td>${escapeHtml(result.lane)}</td>
          <td>${escapeHtml(result.evidence_kind)}</td>
          <td>${escapeHtml(result.severity)}</td>
          <td>${escapeHtml(result.message)}</td>
          <td>${escapeHtml((result.frameworks ?? []).join(", "))}</td>
          <td>${escapeHtml(result.remediation ?? "")}</td>
        </tr>`;
    })
    .join("");
}

export function renderSecurityReportHtml(report, artifactManifest) {
  const frameworkRows = renderFrameworkRows(report.frameworks ?? {});
  const resultRows = renderResultRows(report.results ?? []);
  const unresolvedManualChecks =
    artifactManifest.unresolved_manual_checks?.length > 0
      ? `<ul>${artifactManifest.unresolved_manual_checks
          .map((entry) => `<li>${escapeHtml(entry)}</li>`)
          .join("")}</ul>`
      : "<p>None recorded for this run.</p>";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RRLMS Security Evidence Report</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0f172a;
      --surface: #111827;
      --surface2: #1f2937;
      --border: #334155;
      --text: #e2e8f0;
      --dim: #94a3b8;
      --pass: #22c55e;
      --warn: #f59e0b;
      --fail: #ef4444;
      --skip: #64748b;
      --accent: #60a5fa;
    }
    body {
      margin: 0;
      padding: 24px;
      background: var(--bg);
      color: var(--text);
      font-family: "Segoe UI", system-ui, sans-serif;
      font-size: 14px;
    }
    h1, h2 {
      margin: 0 0 12px;
    }
    p, li {
      color: var(--dim);
      line-height: 1.5;
    }
    .surface {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(4, minmax(120px, 1fr));
      gap: 12px;
      margin-top: 12px;
    }
    .stat {
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px;
    }
    .stat strong {
      display: block;
      font-size: 24px;
      margin-bottom: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      text-align: left;
      border-bottom: 1px solid var(--border);
      padding: 10px;
      vertical-align: top;
    }
    th {
      color: var(--dim);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .status {
      font-weight: 700;
    }
    .status.pass { color: var(--pass); }
    .status.warn { color: var(--warn); }
    .status.fail { color: var(--fail); }
    .status.skip { color: var(--skip); }
    code {
      color: var(--accent);
      font-family: Consolas, monospace;
    }
  </style>
</head>
<body>
  <div class="surface">
    <h1>RRLMS Security Evidence Report</h1>
    <p>Generated ${escapeHtml(report.timestamp)} for <code>${escapeHtml(report.baseUrl)}</code>.</p>
    <p>
      This report produces audit evidence for HIPAA, SOC 2, OWASP, NIST, GDPR, and related internal security reviews.
      It does not, by itself, certify administrative or organizational controls.
    </p>
    <div class="summary">
      <div class="stat"><strong>${report.summary.pass}</strong><span>PASS</span></div>
      <div class="stat"><strong>${report.summary.fail}</strong><span>FAIL</span></div>
      <div class="stat"><strong>${report.summary.warn}</strong><span>WARN</span></div>
      <div class="stat"><strong>${report.summary.total}</strong><span>TOTAL</span></div>
    </div>
    <p>
      Target environment: <code>${escapeHtml(report.target_environment ?? "unspecified")}</code><br />
      Filter lane: <code>${escapeHtml(report.filters?.lane ?? "all")}</code><br />
      Artifact manifest: <code>${escapeHtml(artifactManifest.artifacts?.find((artifact) => artifact.kind === "artifact-manifest")?.path ?? "")}</code>
    </p>
  </div>

  <div class="surface">
    <h2>Framework Roll-up</h2>
    <table>
      <thead>
        <tr>
          <th>Framework</th>
          <th>Pass</th>
          <th>Fail</th>
          <th>Warn</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>${frameworkRows}</tbody>
    </table>
  </div>

  <div class="surface">
    <h2>Unresolved Manual Checks</h2>
    ${unresolvedManualChecks}
  </div>

  <div class="surface">
    <h2>Detailed Results</h2>
    <table>
      <thead>
        <tr>
          <th>Status</th>
          <th>Suite</th>
          <th>Test</th>
          <th>Name</th>
          <th>Environment</th>
          <th>Lane</th>
          <th>Evidence Kind</th>
          <th>Severity</th>
          <th>Message</th>
          <th>Frameworks</th>
          <th>Remediation</th>
        </tr>
      </thead>
      <tbody>${resultRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}
