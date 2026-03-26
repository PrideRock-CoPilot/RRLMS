# Workflow Certification Inventory

This inventory defines the user journeys that the certification program treats as first-class workflow evidence.

Each workflow run should prove more than navigation. The browser must show a ready page state before actions continue:

- shell visible
- splash and route skeletons cleared
- route heading present
- critical CTA or data visible
- no fallback loading or error surface left behind

| Workflow | Primary persona(s) | Routes | Current automated evidence |
|---|---|---|---|
| Analyst create / edit / submit | Analyst, Admin | `/report-catalog`, `/submission/:id`, `/submission-queue` | `tests/e2e/submission-workflow.spec.ts`, local workflow screenshots |
| Manager approve / reject / request clarification | Manager | `/approval-inbox`, `/submission/:id`, `/approval-history` | `tests/e2e/submission-workflow.spec.ts`, `tests/e2e/audit-approval-history.spec.ts` |
| Compliance review and queue visibility | Compliance | `/approval-inbox`, `/submission/:id`, `/approval-history` | `tests/e2e/submission-workflow.spec.ts`, hosted route review screenshots |
| Admin configuration mutation | Admin | `/admin-config`, agreement dialog, notification/SLA tabs | `tests/e2e/admin-config.spec.ts` |
| Audit / history review | Admin | `/audit-log`, `/approval-history`, analytics export surfaces | `tests/e2e/audit-approval-history.spec.ts` |
| Shell navigation and refresh persistence | Admin, Anonymous, restricted roles | `/`, primary routes, protected routes, refresh | `tests/e2e/shell-navigation.spec.ts`, `tests/databricks-e2e/smoke/authenticated-shell.spec.ts` |
| Hosted Databricks login and protected shell render | Real Databricks user | `/`, redirected login, sidebar routes, refresh | `tests/databricks-e2e/` |
| Help / guide entry points | Admin | account menu, help center, walkthrough launchers | `tests/e2e/shell-navigation.spec.ts`, `tests/e2e/help-center.spec.ts`, `tests/e2e/page-walkthrough-launcher.spec.ts` |

## Remaining expansion targets

- export generation / download assertions in hosted mode
- explicit protected-route leakage checks before Databricks sign-in
- more than one hosted persona when production role assignments are available
- frontend review contact sheets from captured raw screenshots
