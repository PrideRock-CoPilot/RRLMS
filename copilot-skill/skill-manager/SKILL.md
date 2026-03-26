Name: Skill Manager

Short description:
- Governance and lifecycle management for skills in `copilot-skill/`: creation, review, metrics, and retirement.

When to use:
- Use this skill to onboard new skills, run periodic reviews, enforce contribution rules, and deprecate outdated skills.

Expected outcomes:
- A clear process for creating, reviewing, and maintaining `SKILL.md` artifacts, plus metrics to track usage and staleness.

Step-by-step process:
1. Intake: new skill proposal via PR using `SKILL_TEMPLATE.md` and `skill_pr_template.md`.
2. Triage: assign owner, SME, and writer; schedule initial review.
3. Publish: merge after checklist; register in `copilot-skill/skills_index.md`.
4. Monitor: track last-updated date, PRs referencing the skill, and usage metrics (adoptions, invocations).
5. Review/retire: quarterly review; retire if usage low and no active owners.

Decision points & guidance:
- Ownership gaps: if no owner within 30 days, escalate to central coordinator.
- Conflicting guidance across skills: create cross-skill working group to harmonize.

Quality criteria / completion checks:
- Every skill has `owners`, `when to use`, and `example prompts` filled.
- PR template and checklist followed on all skill PRs.

Review checklist for skill reviewers:
- Verify required fields from `SKILL_TEMPLATE.md`.
- Confirm primary file paths and agents.
- Validate examples produce the expected outcomes with a quick smoke check.

Operational notes:
- Store a small `metrics.json` (optional) per skill to track `last-updated`, `owner`, and `usage_count`.
- Recommend a GitHub Action to validate required fields on PRs.

Primary file paths:
- `copilot-skill/`, `.github/`, `docs/`

Invocations / agents:
- `agent-customization` for template enforcement; `Explore` for repo-wide references.

Owners:
- Lead: @skills-coordinator
- SME: @skills-sme
- Writer: @skills-docs

Contribution rules:
- Skill lifecycle changes require label `skill` and a reviewer from the Skills Council.

Maintenance cadence:
- Quarterly review and ad-hoc updates when platform or process changes.

Related links:
- `copilot-skill/SKILL_TEMPLATE.md`, `.github/PULL_REQUEST_TEMPLATE/skill_pr_template.md`
