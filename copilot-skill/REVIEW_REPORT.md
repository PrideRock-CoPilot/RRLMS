# Skills Review — copilot-skill/

Date: 2026-03-25

Scope
- Reviewed all `copilot-skill/*/SKILL.md` files in this repository.

Files reviewed
- frontend
- db
- security
- databricks
- python
- frontend-mastermind
- project-management
- skill-manager

High-level summary
- All skills follow the `SKILL_TEMPLATE.md` structure and include useful guidance, examples, and contribution rules.
- Common gaps: placeholder owner handles (team- or role-based, not individuals), no `last-updated` metadata, and no lightweight usage metrics per-skill.
- Good: each skill includes primary file paths and example prompts, and we already have a `skill_pr_template.md` and `skills_index.md`.

Per-skill notes & recommendations

- frontend
  - Present: description, examples, owners (placeholder handles), maintenance cadence.
  - Recommend: add `last-updated: YYYY-MM-DD`, add one named GitHub owner (handle) for lead, and include a small usage example link to an actual file (e.g., `src/app/pages/...`).

- db
  - Present: good mapping to `backend/app/sql/` and migration notes.
  - Recommend: reference concrete SQL files (one or two) as examples and add `last-updated` and an owner alias to an actual GitHub handle.

- security
  - Present: good checklist-level guidance and references to `security/` and memories.
  - Recommend: add direct links to the repo's secret-scanning workflow (if any), add a contact rotation schedule, and add `last-updated`.

- databricks
  - Present: references to `scripts/` and validation script, contribution rule requiring runbook entries.
  - Recommend: add a short runbook template link, name the on-call/databricks owner, and include a `last-updated` field.

- python
  - Present: conventions and test guidance.
  - Recommend: add a short example test path and a note about running `python -m compileall backend/app` (or `Run Backend Tests` task), and `last-updated`.

- frontend-mastermind
  - Present: excellent checklist, step-by-step process, decision points.
  - Recommend: add a few concrete code links (example pages), and consider moving the a11y checklist into a separate `copilot-skill/frontend-mastermind/A11Y_CHECKLIST.md` for reuse.

- project-management
  - Present: project brief template and review checklist.
  - Recommend: add a short RFC PR template link and a canonical place for runbooks (e.g., `docs/runbooks/`) referenced in the file.

- skill-manager
  - Present: lifecycle steps, review checklists, and operational notes.
  - Recommend (high priority): implement a small GitHub Action that validates required fields on `SKILL.md` PRs (owners, when-to-use, example prompts). Also add `last-updated` usage_count tracking guidance and a default escalation path for orphaned skills.

Cross-skill recommendations (actionable)

1. Add `last-updated` and optional `metrics` to each `SKILL.md`.
   - Minimal example:
     - `last-updated: 2026-03-25`
     - `usage_count: 0` (optional, incremented by automation)

2. Replace placeholder owner handles with named GitHub handles, or add a team alias plus one personal owner for accountability.

3. Add an automated GitHub Action to validate `SKILL.md` files on PRs:
   - Check presence of fields: `Name`, `When to use`, `Owners`, `Example prompts`, `Primary file paths`, `Maintenance cadence`, `last-updated`.
   - Fail the PR if fields are missing and comment with a checklist.

4. Create a `copilot-skill/OWNERS.md` or add `owners` metadata in `skills_index.md` to map skills to on-call and backup owners.

5. Add a `copilot-skill/README.md` (onboarding) that explains how to propose, review, and maintain skills, and link the `skill_pr_template.md` and GitHub Action.

6. Integrate `skills_index.md` into whatever prompt customizations index you use (the extension / system that loads skills): add path references and ensure tooling knows about `copilot-skill/`.

7. For high-priority skills (security, db, databricks, skill-manager), schedule a short review meeting to confirm owners and emergency contacts.

Suggested quick fixes (low-effort)
- Add `last-updated` lines to every `SKILL.md` with today's date.
- Add a short `copilot-skill/README.md` with the basic contribution steps and link to the PR template.

Suggested medium efforts
- Implement the GitHub Action that validates `SKILL.md` fields on PRs.
- Add a `metrics.json` generator or a simple script that counts references to each skill across the repo (PRs, code comments, issues) and records `usage_count`.

Suggested large efforts
- Build a small dashboard (GitHub Action + status page) surface showing skills, owners, last-updated, and usage_count.

Next actions I can take for you
- (A) Add `last-updated` to all `SKILL.md` files and create `copilot-skill/README.md` — quick.
- (B) Create a PR with a GitHub Action that validates `SKILL.md` fields on PRs — medium.
- (C) Produce PR-ready patches to replace placeholder owner handles with suggested owners (requires you to confirm owner assignments) — medium.

If you'd like any of the next actions automated, tell me which one(s) and I'll implement them.

END OF REPORT
