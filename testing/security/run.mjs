#!/usr/bin/env node
/**
 * Breadcrumbs: testing > security > run
 * Purpose: Provide a CLI entry point for the shared security runner so local and hosted certification packs do not depend on the browser GUI.
 * Public contract: Lists suites, runs filtered suites, writes an evidence pack, and exits non-zero on failing controls.
 */

import process from "node:process";

import { loadSuites, buildActorConfig, runSuites, writeEvidencePack } from "./runner.mjs";

const HELP_TEXT = `
RRLMS security runner

Usage:
  node testing/security/run.mjs [options]

Options:
  --list                          List suites with metadata and exit
  --suite <id>                    Run a specific suite id (repeatable)
  --environment <value>           all | local | hosted | both
  --lane <value>                  all | policy | edge | workflow | dependency | performance
  --evidence-kind <value>         Filter tests by evidence kind
  --base-url <url>                Target application URL
  --output-root <path>            Parent folder for the evidence pack
  --label <value>                 Label appended to the evidence pack folder name
  --json                          Print the final report JSON to stdout
  --help                          Show this help text
`;

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log(HELP_TEXT.trim());
    return;
  }

  if (options.list) {
    const suites = await loadSuites();
    for (const suite of suites) {
      console.log(
        `${suite.id}  ${suite.name}  [environment=${suite.environment}] [lane=${suite.lane}] [evidence_kind=${suite.evidence_kind}]`,
      );
      for (const testDefinition of suite.tests) {
        console.log(
          `  - ${testDefinition.id}  ${testDefinition.name}  [environment=${testDefinition.environment}] [lane=${testDefinition.lane}] [evidence_kind=${testDefinition.evidence_kind}]`,
        );
      }
    }
    return;
  }

  const actorConfig = buildActorConfig({
    baseUrl: options.baseUrl,
  });

  const { report, events } = await runSuites({
    selectedIds: options.suites.length > 0 ? options.suites : ["all"],
    filters: {
      environment: options.environment,
      lane: options.lane,
      evidence_kind: options.evidenceKind,
    },
    cfg: actorConfig,
    onEvent(eventRecord) {
      if (eventRecord.type === "test_result") {
        const status = eventRecord.skipped
          ? "SKIP"
          : !eventRecord.pass
            ? "FAIL"
            : eventRecord.warning
              ? "WARN"
              : "PASS";
        console.log(
          `[${status}] ${eventRecord.testId} ${eventRecord.name} (${eventRecord.elapsed}ms)`,
        );
      }
    },
  });

  const evidencePack = await writeEvidencePack({
    report,
    events,
    outputRoot: options.outputRoot,
    label: options.label,
  });

  const status = report.summary.fail > 0 ? "FAIL" : report.summary.warn > 0 ? "WARN" : "PASS";
  console.log(
    `${status}  ${report.summary.pass} pass / ${report.summary.fail} fail / ${report.summary.warn} warn / ${report.summary.total} total`,
  );
  console.log(`Evidence pack: ${evidencePack.relative_pack_dir}`);

  if (options.json) {
    console.log(JSON.stringify({ report, evidence_pack: evidencePack }, null, 2));
  }

  process.exitCode = report.summary.fail > 0 ? 1 : 0;
}

function parseArgs(argv) {
  const options = {
    baseUrl: undefined,
    outputRoot: undefined,
    label: "security-runner",
    list: false,
    json: false,
    help: false,
    environment: "all",
    lane: "all",
    evidenceKind: "all",
    suites: [],
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    switch (token) {
      case "--list":
        options.list = true;
        break;
      case "--json":
        options.json = true;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      case "--suite":
        options.suites.push(readArgValue(argv, ++index, token));
        break;
      case "--environment":
        options.environment = readArgValue(argv, ++index, token);
        break;
      case "--lane":
        options.lane = readArgValue(argv, ++index, token);
        break;
      case "--evidence-kind":
        options.evidenceKind = readArgValue(argv, ++index, token);
        break;
      case "--base-url":
        options.baseUrl = readArgValue(argv, ++index, token);
        break;
      case "--output-root":
        options.outputRoot = readArgValue(argv, ++index, token);
        break;
      case "--label":
        options.label = readArgValue(argv, ++index, token);
        break;
      default:
        throw new Error(`Unknown argument: ${token}`);
    }
  }

  return options;
}

function readArgValue(argv, index, flag) {
  const value = argv[index];
  if (!value) {
    throw new Error(`Missing value for ${flag}`);
  }
  return value;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
