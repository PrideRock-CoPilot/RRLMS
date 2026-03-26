/**
 * Breadcrumbs: testing > security > server
 * Purpose: Serve the manual security viewer while delegating suite execution to the shared runner used by certification packs and the CLI.
 * Public contract:
 * - GET  /             -> serve index.html
 * - GET  /api/suites   -> list suites + metadata
 * - POST /api/run      -> stream suite execution events over SSE
 * - POST /api/abort    -> request stop for the active run
 * - GET  /api/report   -> return the latest completed report
 */

import http from "node:http";
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildActorConfig,
  loadSuites,
  runSuites,
  writeEvidencePack,
} from "./runner.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INDEX_HTML = join(__dirname, "index.html");

let lastReport = null;
let abortFlag = false;

function sseEvent(response, type, data) {
  response.write(`data: ${JSON.stringify({ type, ...data })}\n\n`);
}

async function handleRequest(request, response) {
  const url = new URL(request.url, "http://localhost");

  if (request.method === "GET" && url.pathname === "/") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(fs.readFileSync(INDEX_HTML, "utf8"));
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/suites") {
    const suites = await loadSuites();
    const payload = suites.map((suite) => ({
      id: suite.id,
      name: suite.name,
      description: suite.description,
      frameworks: suite.frameworks,
      environment: suite.environment,
      lane: suite.lane,
      evidence_kind: suite.evidence_kind,
      prerequisites: suite.prerequisites,
      tests: suite.tests.map((testDefinition) => ({
        id: testDefinition.id,
        name: testDefinition.name,
        description: testDefinition.description,
        severity: testDefinition.severity,
        frameworks: testDefinition.frameworks ?? [],
        remediation: testDefinition.remediation ?? null,
        environment: testDefinition.environment,
        lane: testDefinition.lane,
        evidence_kind: testDefinition.evidence_kind,
        prerequisites: testDefinition.prerequisites,
      })),
    }));
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(payload));
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/report") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(lastReport ?? { message: "No run completed yet." }));
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/abort") {
    abortFlag = true;
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ aborted: true }));
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/run") {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", async () => {
      let parsedBody;
      try {
        parsedBody = JSON.parse(body);
      } catch {
        parsedBody = {};
      }

      abortFlag = false;
      const actorConfig = buildActorConfig(parsedBody);
      const selectedIds = parsedBody.suites ?? ["all"];
      const filters = {
        environment: parsedBody.environment ?? "all",
        lane: parsedBody.lane ?? "all",
        evidence_kind: parsedBody.evidence_kind ?? "all",
      };

      response.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
      });

      try {
        const { report, events } = await runSuites({
          selectedIds,
          filters,
          cfg: actorConfig,
          shouldAbort: () => abortFlag,
          onEvent(eventRecord) {
            sseEvent(response, eventRecord.type, eventRecord);
          },
        });

        const evidencePack = await writeEvidencePack({
          report,
          events,
          label: "security-viewer",
        });

        lastReport = {
          ...report,
          evidence_pack: evidencePack,
        };

        sseEvent(response, "evidence_pack", evidencePack);
      } catch (error) {
        sseEvent(response, "error", { message: error.message });
      }

      response.end();
    });
    return;
  }

  response.writeHead(404, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ error: "Not found" }));
}

function handleCors(request, response) {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return true;
  }
  return false;
}

export function createServer() {
  return http.createServer(async (request, response) => {
    if (handleCors(request, response)) {
      return;
    }

    try {
      await handleRequest(request, response);
    } catch (error) {
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: error.message }));
      }
    }
  });
}
