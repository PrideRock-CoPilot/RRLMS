---
name: documentation-governance
description: Keep RRLMS technical, operator, help, and release documentation aligned with the live codebase. Use when runtime assumptions change, APIs or workflows move, Databricks deployment rules change, help content drifts, or go-live evidence and runbooks need to be updated.
---

# Documentation Governance

Use this skill to keep documentation trustworthy for the next human maintainer, operator, reviewer, or trainer.

Read `references/doc-map.md` when the task spans multiple documentation surfaces or in-app help content.

## Documentation Classes

- Deployment and runtime
  `README.md`, `AZURE_DATABRICKS_ENVIRONMENT.md`, `app.yaml`, `databricks.yml`, `resources/rrlms.app.yml`
- Technical architecture and integration
  `docs/help/technical/`
- User manuals and operator playbooks
  `docs/help/manuals/`, `docs/help/support/`
- Review evidence
  `docs/security/`, `docs/reviews/`, `docs/testing/`
- In-app help center content
  `src/app/features/help-guide/content/`

## Workflow

1. Identify the reader and the doc class first.
   Operator runbooks, engineer docs, release evidence, and end-user help do not have the same contract.
2. Rebuild truth from code before editing prose.
   Verify routes, commands, environment variables, and file paths directly from the repo.
3. Update paired surfaces together.
   If a change affects both markdown docs and in-app help content, update both in the same pass.
4. Keep Databricks assumptions centralized.
   Put platform behavior in `AZURE_DATABRICKS_ENVIRONMENT.md`, not scattered across unrelated docs.
5. Keep evidence honest.
   Record exact commands run, dates reviewed, and verification gaps. Do not imply hosted validation that never happened.

## Primary File Map

- `README.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `docs/help/`
- `docs/security/`
- `docs/reviews/`
- `docs/testing/`
- `src/app/features/help-guide/content/`

## Documentation Invariants

- Keep commands copyable and current.
- Keep file paths exact.
- Keep absolute dates in operational or release-facing docs.
- Keep runtime assumptions and fallback behavior explicit.
- Keep Figma and slide artifacts as presentation aids only. Do not make `FIGMA/` a runtime dependency.

## Visual Artifacts

Use the installed `slides` skill for decks and the installed Figma skills for polished visual manuals or diagrams when needed, but keep repo markdown and in-app help content as the source of truth for operations and maintenance.

## Output Format

- Reader and document class
- Source files checked
- Docs updated
- Commands or flows re-verified
- Remaining drift or verification gap

## Use With Other Skills

- Use `go-live-readiness` when docs are part of a release gate.
- Use `databricks` when deployment or runtime behavior is the real source of doc drift.
- Use `regulatory-domain-review` when manuals or help flows need business-process validation before publishing.
