# Azure Databricks Environment Notes

Breadcrumbs: AZURE DATABRICKS ENVIRONMENT

Last verified against official Azure Databricks and Microsoft Learn documentation on 2026-03-19.

## Purpose

This file captures the deployment assumptions that matter for RRLMS when it runs as an Azure Databricks app.

Use this file to prevent coding for the wrong environment.

If local development behavior conflicts with Azure Databricks runtime behavior, treat Azure Databricks behavior as the production source of truth and update the code accordingly.

## Core Rules For This Repo

- Build for Azure Databricks Apps, not generic VM or container hosting.
- Use Microsoft Entra ID and Azure Databricks as the identity source of truth.
- Use Databricks app resources and `app.yaml` environment wiring instead of hardcoded warehouse IDs, table names, URLs, or secrets when platform-managed resources are available.
- Use OAuth-based authentication flows, not username/password authentication and not app-local sign-in.
- Keep production state in governed Databricks resources, not in process memory, local files, or SQLite.
- Do not rely on the running app to create schemas, create tables, alter tables, or drop data in Databricks.
- Provision Unity Catalog schemas and `RRLMS_` tables before app startup. The production app process must stay read-only at startup and must not bootstrap schema, seed data, or backfills implicitly.
- Any seed or backfill flow for Databricks must stay explicit and operator-invoked. RRLMS now has separate schema bootstrap, standard dummy seed, access-review demo seed, and UI-volume seed commands; none of them may run automatically at app startup.
- For large list-density or detail-density test data, prefer the repo-owned Databricks notebook under `databricks/notebooks/ui_volume_seed.ipynb` so operators can run one table cell at a time inside Databricks instead of relying only on long-running external CLI jobs.
- RRLMS startup now runs a read-only readiness check against the configured database and required `RRLMS_` tables. When that check fails, `/api/health` must return `503` and the frontend must stay on a dedicated startup error page instead of attempting normal access resolution.
- Production Databricks runtime permissions should be limited to the minimum needed for reads plus application inserts and updates.

## Identity And Access

### Microsoft Entra ID is the source of truth

- Azure Databricks can automatically sync users, service principals, and groups from Microsoft Entra ID through automatic identity management.
- Automatic identity management is the preferred sync model and supports nested groups.
- Do not build a parallel user directory, custom sign-in flow, or independent group model inside RRLMS.
- Avoid code that depends on Azure Databricks `externalId`; Microsoft documents that it can change over time.
- Do not mix automatic identity management and SCIM casually. The official docs warn that mixed provisioning can create duplicate identities and permission conflicts.

### App permissions are not the same as data authorization

- App permissions such as `CAN USE` and `CAN MANAGE` control who can access or manage the app itself.
- Resource authorization controls what the app can do once running.
- Azure Databricks supports two authorization models for apps:
  - app authorization: the app acts as its own service principal
  - user authorization: the app acts on behalf of the signed-in user
- Use app authorization for shared background or system actions.
- Use user authorization when the app must respect individual Unity Catalog permissions.

### Every app gets its own service principal

- Azure Databricks creates a dedicated service principal for each app.
- The app uses that identity for app authorization.
- In runtime, Azure Databricks injects `DATABRICKS_CLIENT_ID` and `DATABRICKS_CLIENT_SECRET` for the app service principal.
- Do not hardcode personal access tokens.
- Do not reuse one app's credentials across multiple apps.
- Grant least privilege to the app service principal. If it only queries a SQL warehouse, prefer `CAN USE` over broader permissions.

### User authorization headers exist only inside Databricks Apps

- For user authorization, Azure Databricks forwards the user's identity and access token to the app in HTTP headers.
- Relevant forwarded headers include:
  - `x-forwarded-access-token`
  - `x-forwarded-preferred-username`
  - `x-forwarded-user`
  - `x-forwarded-email`
  - `x-real-ip`
  - `x-request-id`
- These headers are available only when the app runs inside Databricks Apps.
- Local development must simulate them when testing Databricks-specific auth behavior.
- Do not treat arbitrary internet-supplied copies of these headers as trusted identity outside the Databricks reverse proxy.

### RRLMS request identity states

- RRLMS uses three request identity states:
  - `user`: the request includes trusted forwarded Databricks user identity headers; when `RRLMS_SQL_AUTH_MODE=user`, a forwarded Databricks user token is also required for user-delegated SQL
  - `anonymous`: the HTTP request is missing a usable forwarded Databricks user identity
  - `app`: the backend created an explicit internal system actor for background work
- Only `user` requests may access protected user-facing routes.
- `anonymous` is deny-by-default for protected HTTP routes and for protected frontend shell rendering.
- `app` must never be inferred from a missing forwarded user token. It is reserved for internal code paths such as notification dispatch.
- In the current RRLMS deployment, HTTP request authentication and SQL authentication are intentionally separate. With `RRLMS_SQL_AUTH_MODE=app`, the app may authenticate a Databricks user from forwarded identity headers even if `x-forwarded-access-token` is absent, because SQL still runs through the app identity.

### Closed-by-default login policy

- RRLMS is closed by default whenever login is required.
- Protected pages and protected API routes stay unavailable until `/api/me/access` resolves an authenticated Databricks user and `access_granted=true`.
- Missing or unusable forwarded identity must return a deny response for protected routes instead of falling back to app or admin behavior.
- The only intentionally public routes should remain small and explicit. In the current implementation those are `/api/health` and `/api/me/access`.
- `/api/health` is the shell's startup gate. It should expose readiness details for operators and must remain safe to call even when the rest of the API is failing closed because the database is unavailable or the schema is incomplete.
- Access-request submission and agreement acceptance still require an authenticated Databricks user context even when the caller does not yet have an approved RRLMS role.

### OAuth and scopes

- Azure Databricks documents OAuth 2.0 as the preferred authentication and authorization model.
- Use U2M OAuth for user-driven access patterns.
- Use M2M OAuth for service-principal-driven automation and app authorization.
- User authorization in apps is scope-based.
- The default scopes only allow basic identity reads.
- If the app needs to query SQL on behalf of the user, it must request the `sql` scope.
- If a token does not include the required scopes, app requests can fail even when the user otherwise has access.

## Genie Integration

### Use the Conversation API for in-app Genie experiences

- Databricks documents Genie application integration through the Genie Conversation API.
- For custom app shells, do not rely on iframe-style embedding of the Genie chat UI.
- Databricks explicitly documents that Ask Genie is not supported for external embedding scenarios and recommends the Genie Conversation API for custom applications.
- In RRLMS, the right-side Genie drawer should stay a native application surface backed by backend API calls to Databricks Genie.

### Provision Genie as an app resource

- Add the target Genie space to the Databricks app as a `genie-space` resource with at least `Can run` permission.
- Wire the injected space identifier into the app environment through `app.yaml` rather than hardcoding a space ID in code.
- The official Databricks Apps Genie resource documentation uses an injected `GENIE_SPACE_ID` environment variable; RRLMS also exposes `RRLMS_GENIE_SPACE_ID` as the repo-specific alias.

### Permission model for Genie requests

- The Databricks Apps Genie resource documentation states that the app service principal needs permission on the Genie space and on the underlying data sources used by that space.
- The Genie Conversation API documentation recommends OAuth user authorization for browser-present production experiences.
- RRLMS should prefer forwarded Databricks user authorization when a forwarded access token is available and fall back to app authorization only when user authorization is not available.
- If Genie requests run with app authorization, the app service principal must have the required warehouse and Unity Catalog access for the curated Genie datasets.

## Entra ID Integration And User Lookup

### Recommended identity architecture for RRLMS

1. **Use automatic identity management** (Entra ID → Databricks sync)
   - Let Databricks sync users and groups from Entra ID automatically
   - Nested groups are supported and preferred over flat structures
   - Avoid manual user provisioning in production

2. **Do not duplicate Entra ID data in RRLMS tables**
   - Do not create a `users` table that mirrors Entra ID identity
   - Store only RRLMS-specific attributes (roles, preferences, last_login)
   - Reference users by their stable Databricks workspace identity, not by copying displayName or email

3. **Use SCIM API for real-time user lookups**
   - Query Databricks SCIM API when you need current displayName, email, or group membership
   - Do not cache identity attributes long-term in application tables
   - SCIM provides the source of truth for who exists and what groups they belong to

4. **Design role assignment with groups**
   - Create Entra ID groups like `RRLMS_Admins`, `RRLMS_Managers`, `RRLMS_Analysts`
   - Map Databricks workspace groups to RRLMS application roles in configuration
   - Support both direct user-to-role and group-to-role assignment
   - Prefer group-based assignment for operational simplicity

### SCIM API user lookup pattern

Azure Databricks exposes a SCIM 2.0 API for identity queries. Use the Databricks SDK or REST API to look up users and groups.

**Lookup user by userName (email):**
```python
# Using Databricks SDK for Python
from databricks.sdk import WorkspaceClient

w = WorkspaceClient()  # Uses unified auth (app service principal or forwarded user token)

# Get user details by email/userName
user = w.users.get(id="user@example.com")  # or by workspace user ID
print(f"Display name: {user.display_name}")
print(f"Email: {user.emails[0].value if user.emails else None}")
print(f"Active: {user.active}")
print(f"Groups: {[g.display for g in user.groups] if user.groups else []}")
```

**Lookup user groups:**
```python
# Get all groups a user belongs to (including nested)
groups = w.groups.list(filter=f'members.value eq "{user.id}"')
for group in groups:
    print(f"User is member of: {group.display_name}")
```

**Check if user is in a specific group:**
```python
def user_in_group(w: WorkspaceClient, user_id: str, group_name: str) -> bool:
    """Check if user is member of group (direct or via nested groups)."""
    try:
        groups = w.groups.list(filter=f'displayName eq "{group_name}"')
        for group in groups:
            if group.id:
                members = w.groups.get(id=group.id).members or []
                if any(m.value == user_id for m in members):
                    return True
    except Exception:
        return False
    return False
```

### Best practices for RRLMS role assignment

**Store role mappings in configuration, not identity copies:**

In `RRLMS_CONFIG_VALUES` or `RRLMS_ROLE_SCOPES`, store mappings like:
```
config_key: "role_mapping_admin"
config_value: '{"databricks_group": "RRLMS_Admins", "rrlms_role": "ADMIN"}'

config_key: "role_mapping_manager"
config_value: '{"databricks_group": "RRLMS_Managers", "rrlms_role": "MANAGER"}'

config_key: "direct_user_role_override"
config_value: '{"user_email": "special.user@example.com", "rrlms_role": "ADMIN"}'
```

**Resolve role at request time:**
```python
def get_user_role(user_email: str, workspace_groups: list[str]) -> str:
    """
    Determine RRLMS role for user based on group membership and direct assignment.
    
    Priority order:
    1. Direct user role override (highest)
    2. Group-based role assignment
    3. Default role (lowest)
    """
    # Check direct user assignment first
    direct_role = check_direct_role_override(user_email)
    if direct_role:
        return direct_role
    
    # Check group membership (priority: ADMIN > MANAGER > ANALYST > REVIEWER)
    role_priority = {"ADMIN": 4, "MANAGER": 3, "ANALYST": 2, "REVIEWER": 1}
    assigned_role = "REVIEWER"  # default
    highest_priority = 0
    
    for group in workspace_groups:
        mapped_role = get_role_for_group(group)
        if mapped_role and role_priority.get(mapped_role, 0) > highest_priority:
            assigned_role = mapped_role
            highest_priority = role_priority[mapped_role]
    
    return assigned_role
```

**Cache user attributes temporarily (request scope only):**
- Cache displayName and email for the duration of a single request
- Do not persist these in long-lived app tables
- Refresh from SCIM API on each user session or API call
- Use in-memory cache (e.g., functools.lru_cache with short TTL) for repeated lookups within the same request

### Group membership resolution strategy

1. **At user login/request time:**
   - Extract user identity from `x-forwarded-user` or `x-forwarded-email` header
   - Query SCIM API to get current group memberships
   - Resolve RRLMS role based on group membership and direct assignment
   - Store resolved role in request context (not in database)

2. **For background jobs (app authorization):**
   - Use app service principal identity
   - Grant app service principal appropriate workspace permissions
   - Do not attempt to impersonate users in background jobs

3. **For user-facing operations:**
   - Always use user authorization and forwarded tokens
   - Let Unity Catalog enforce data permissions
   - Use RRLMS roles only for UI feature toggles and workflow rules, not as a substitute for UC permissions

### Error handling for identity lookups

- If SCIM API is unavailable, fall back to basic identity from forwarded headers (email only)
- If user not found in Databricks workspace, deny access gracefully
- If group lookup times out, log warning and use cached role if available, otherwise default to most restrictive role
- Never fail the entire request if displayName lookup fails; use email as fallback display
- Log identity resolution failures for audit and troubleshooting

### Security considerations

- Never trust `x-forwarded-*` headers from external callers; these are only valid when the app runs inside Databricks Apps
- Do not expose raw SCIM API responses to frontend; filter and map to application-specific user objects
- Validate that workspace groups referenced in role mappings actually exist
- Use service principal (app authorization) for SCIM queries, not user tokens, to avoid scope issues
- Avoid storing sensitive identity attributes (manager, department, phone) unless absolutely required
- Implement rate limiting on identity queries to prevent SCIM API abuse
- Do not log full SCIM responses; they may contain PII

### RRLMS identity implementation guidance

When implementing user and role management in RRLMS:

1. **On app startup:**
   - Load role mapping configuration from `RRLMS_CONFIG_VALUES` or `RRLMS_ROLE_SCOPES`
   - Validate that referenced Databricks groups exist (log warning if not)
   - Initialize Databricks SDK WorkspaceClient with app service principal auth

2. **On each authenticated request:**
   - Extract user identity from `x-forwarded-user` and `x-forwarded-email` headers
   - Query SCIM API (or use cached request-scope lookup) for displayName and groups
   - Resolve RRLMS role based on current group membership
   - Attach resolved identity to request context for use in authorization checks

3. **For audit logging:**
   - Log the email/userName (stable identifier) in audit records
   - Include displayName at time of action for human readability
   - Do not rely on displayName as a stable identifier (users can change display names)

4. **For UI display:**
   - Show displayName to users when available
   - Fall back to email if displayName is unavailable
   - Show user's current role based on real-time group resolution
   - Include timestamp of last role resolution to indicate freshness

5. **For testing and local development:**
   - Simulate forwarded headers with test user identities
   - Mock SCIM API responses or use test workspace users
   - Document required group setup for local development
   - Provide environment variable override for local role assignment

### Why not store users in RRLMS_USERS table

The prototype may have a `RRLMS_USERS` table with duplicated identity data. In production:

**Do not store:**
- displayName (changes in Entra ID won't propagate)
- email (Entra ID is source of truth)
- active status (Entra ID/Databricks manages this)
- group membership (SCIM provides real-time view)

**Acceptable to store:**
- User preferences (theme, language, notification settings)
- Application-specific metadata (last_login, favorite_reports)
- Transient role overrides (time-limited elevated access)
- User-specific configuration (custom dashboard layouts)

If the `RRLMS_USERS` table exists, use it only for RRLMS-specific state, not as an identity replica.

## Runtime And Configuration

### Databricks Apps runtime environment

- Azure Databricks injects default runtime environment variables, including:
  - `DATABRICKS_APP_NAME`
  - `DATABRICKS_WORKSPACE_ID`
  - `DATABRICKS_HOST`
  - `DATABRICKS_APP_PORT`
  - `DATABRICKS_CLIENT_ID`
  - `DATABRICKS_CLIENT_SECRET`
- The deployed app should listen on `DATABRICKS_APP_PORT`.
- Do not hardcode a production listen port such as `3001` and assume it is always correct in Databricks Apps.
- Databricks Apps runs each app in an isolated managed environment.
- Dependency versions should be declared explicitly in repo-managed package metadata.

### app.yaml and resource-backed environment variables

- `app.yaml` defines how the app runs and which extra environment variables are passed to it.
- RRLMS should keep `app.yaml` limited to runtime `command` and `env` settings.
- Databricks app resource lifecycle and bundle-managed app metadata belong in `resources/rrlms.app.yml`, not in `app.yaml`.
- In `app.yaml`, each environment variable should use either `value` or `valueFrom`.
- Use `valueFrom` for Databricks-managed resources such as SQL warehouses, secrets, tables, and other supported app resources.
- Keep environment-specific resource IDs out of application code whenever Azure Databricks can inject them through resources.

### RRLMS Databricks credential wiring

- RRLMS now treats `app.yaml` as the app-owned control plane for Databricks authentication wiring.
- Actual secret values should still remain Databricks-managed runtime or secret-resource values. Do not commit plaintext client secrets into `app.yaml`.
- Current deployment mode uses these `app.yaml` variables to tell the backend which runtime variables contain the Databricks app credentials:
  - `RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS=false`
  - `RRLMS_DATABRICKS_HOST_ENV=DATABRICKS_HOST`
  - `RRLMS_DATABRICKS_CLIENT_ID_ENV=DATABRICKS_CLIENT_ID`
  - `RRLMS_DATABRICKS_CLIENT_SECRET_ENV=DATABRICKS_CLIENT_SECRET`
  - optional local or alternate token path: `RRLMS_DATABRICKS_TOKEN_ENV=DATABRICKS_TOKEN`
- Future resource-binding mode is a one-flag switch:
  - set `RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS=true`
  - provide `RRLMS_DATABRICKS_HOST`, `RRLMS_DATABRICKS_CLIENT_ID`, and `RRLMS_DATABRICKS_CLIENT_SECRET` through supported resource or secret bindings
  - if token auth is preferred, provide `RRLMS_DATABRICKS_TOKEN` instead of OAuth client credentials
- For SQL warehouse access, RRLMS derives the Databricks SQL connector HTTP path from `RRLMS_SQL_WAREHOUSE_ID` as `/sql/1.0/warehouses/<warehouse-id>`.
- `RRLMS_DATABRICKS_HTTP_PATH` remains available only as an explicit advanced override.
- Request identity and SQL identity are now separate controls:
  - `RRLMS_USE_DATABRICKS_USER_AUTH` still controls whether HTTP request identity is resolved from Databricks forwarded user headers
  - `RRLMS_SQL_AUTH_MODE` controls the SQL connector identity independently
  - `RRLMS_SQL_AUTH_MODE=user` passes the forwarded Databricks access token to SQL
  - `RRLMS_SQL_AUTH_MODE=app` ignores the forwarded user token for SQL and uses the Databricks app identity instead
  - this split keeps API authorization user-aware while allowing a bounded shared SQL connection budget for capacity testing and app-identity production operation
- RRLMS now routes Databricks SQL traffic through a single in-process SQL gateway with bounded idle reuse and a hard active-lease cap:
  - `RRLMS_SQL_GATEWAY_IDLE_TTL_SECONDS` controls how long an authenticated SQL connection may stay open in the idle cache
  - `RRLMS_SQL_GATEWAY_MAX_IDLE_PER_KEY` controls how many idle connections may be retained per auth identity
  - `RRLMS_SQL_GATEWAY_MAX_ACTIVE` caps total active SQL leases per app instance
  - `RRLMS_SQL_GATEWAY_ACQUIRE_TIMEOUT_SECONDS` controls how long a request may wait for a SQL lease before the backend returns retryable `503`
- SQL connections are cached separately per auth key. User-authorized requests must not share a live SQL connection with a different user token.
- When `RRLMS_SQL_AUTH_MODE=app`, the recommended Databricks app defaults are:
  - `RRLMS_SQL_GATEWAY_MAX_IDLE_PER_KEY=8`
  - `RRLMS_SQL_GATEWAY_MAX_ACTIVE=32`
  - `RRLMS_SQL_GATEWAY_ACQUIRE_TIMEOUT_SECONDS=2`
- RRLMS now reuses one SQL lease across nested repository calls inside a single HTTP request. This is important because submission detail, dashboard, analytics, and approval flows each make multiple repository reads.
- RRLMS also uses short-lived auth metadata caches to reduce repeated Databricks and metadata round trips while staying fail-closed:
  - `RRLMS_AUTHORIZATION_CACHE_TTL_SECONDS` controls how long role scopes and role assignments may stay cached in memory
  - `RRLMS_IDENTITY_CACHE_TTL_SECONDS` controls how long Databricks directory user and group lookups may stay cached in memory
- Actor resolution should happen once per request and then be reused from request state rather than re-running directory and role resolution inside the same request path.
- For diagnostics and perf certification, RRLMS exposes an admin-only internal endpoint at `GET /api/config/runtime-metrics` with request counters, latency buckets, DB-borrow counts, and SQL gateway lease metrics.
- RRLMS now supports low-overhead threshold-based performance logging for Databricks diagnostics:
  - `RRLMS_SLOW_REQUEST_THRESHOLD_MS` logs only API requests that cross the configured latency threshold
  - `RRLMS_SLOW_SQL_THRESHOLD_MS` logs only SQL operations that cross the configured latency threshold
  - `RRLMS_SLOW_SQL_GATEWAY_WAIT_THRESHOLD_MS` logs only SQL gateway lease waits that cross the configured latency threshold
- These logs are intended to stay enabled in shared environments because they emit only threshold crossings, not every request or every query.
- The admin review flow should prefer local state updates over full `/api/config` reloads after approve and deny actions so Databricks latency does not blank the entire admin page between clicks.

### RRLMS system actor configuration

- Internal background tasks should use explicit system-actor settings:
  - `RRLMS_SYSTEM_ACTOR_NAME`
  - `RRLMS_SYSTEM_ACTOR_EMAIL`
  - `RRLMS_SYSTEM_ACTOR_ROLE`
- `RRLMS_DEFAULT_ACTOR_*` remains a short-lived backward-compatible alias only and must not be used as a production request-auth fallback.
- Production HTTP requests must never inherit admin access from environment defaults when forwarded user identity is missing.

### RRLMS approval runtime delivery configuration

- Native approval reminders, escalations, review links, and delivery telemetry now depend on explicit notification runtime settings rather than a hard-coded provider path.
- `RRLMS_NOTIFICATION_SINK` selects the provider adapter:
  - `log` for local development and low-risk smoke testing
  - `disabled` when delivery must be fully suppressed
  - `smtp` when the app should send real email
- SMTP-backed delivery also requires:
  - `RRLMS_NOTIFICATION_SMTP_HOST`
  - `RRLMS_NOTIFICATION_SMTP_PORT`
  - optional auth: `RRLMS_NOTIFICATION_SMTP_USERNAME`, `RRLMS_NOTIFICATION_SMTP_PASSWORD`
  - sender identity: `RRLMS_NOTIFICATION_SENDER_EMAIL`, `RRLMS_NOTIFICATION_SENDER_NAME`
  - transport toggle: `RRLMS_NOTIFICATION_SMTP_USE_TLS`
- Approval review links are context grants, not auth bypasses:
  - RRLMS stores only hashed review-link tokens in `RRLMS_REVIEW_LINK_TOKENS`
  - review links resolve into `/submission/:id?tab=workflow&assignmentId=...`
  - the caller must still arrive as an authenticated Databricks user before the app should expose submission content
- Approval automation and notification dispatch use the explicit system actor and must keep operating safely when no forwarded user token is present.
- RRLMS background workflow automation is now packaged in `scripts/run_background_automation.py`.
- Production reminder emails, request due-date scans, attestation and corrective-action scans, approval escalations, and queued delivery must be driven by a scheduled Databricks Job that runs this script on a fixed cadence.
- Do not rely on interactive browser traffic or one-off FastAPI background tasks as the only mechanism for unattended follow-up work.

### Manual schema provisioning

- If you need to create the current RRLMS table set outside application startup, use the generated DDL at `backend/app/sql/ddl/create_all_tables.sql`.
- That file is generated from `backend/app/sql/bootstrap.py`; do not hand-edit the SQL file and the bootstrap module separately.
- Refresh the checked-in script with `python scripts/generate_schema_sql.py --catalog <catalog> --schema <schema>` when the schema changes.
- The checked-in script defaults to `main.rrlms`, but operational bootstrap commands must prefer the deployed app's `RRLMS_CATALOG` and `RRLMS_SCHEMA` settings from `app.yaml` so schema provisioning matches the runtime validation target.
- When typed external filing events are introduced after legacy submission actions already exist, use the explicit one-time backfill command `python scripts/backfill_submission_external_events.py [--apply]` rather than relying on startup or request-time mutation.
- For local development and E2E only, run `python scripts/bootstrap_runtime.py` before starting the backend when you need schema setup plus optional dev seed data.
- For Databricks perf environments only, run `python scripts/bootstrap_perf_runtime.py` after schema provisioning when you need a high-scale dataset for `k6` capacity tests. This perf bootstrap must run with `RRLMS_NOTIFICATION_SINK=disabled`.

## Databricks App Resources

### SQL warehouse resources

- If the app runs SQL, prefer a Databricks SQL warehouse resource configured through the app.
- A SQL warehouse resource exposes the warehouse ID through environment-variable wiring that can be referenced with `valueFrom`.
- `CAN USE` is the minimum permission for most query workloads.
- `CAN MANAGE` should be reserved for apps that actually administer warehouse settings.

### Unity Catalog table resources

- If the app needs governed table access, use Unity Catalog table resources.
- When added as a resource, the app service principal receives the required catalog, schema, and table privileges automatically if the deploying user can grant them.
- Use `SELECT` unless the app truly needs write access.
- Combine UC table resources with a SQL warehouse resource when the app queries those tables through SQL.

### Secret resources

- Use Databricks secret resources for sensitive values.
- Do not store raw secrets in source code.
- Do not place plaintext secrets in static environment definitions when a Databricks secret resource can be used instead.
- Use separate secret scopes per app when practical to keep blast radius small.

### Persistent app state

- Databricks Apps does not preserve in-memory state across restarts.
- Local filesystem state is temporary and is lost on restart.
- Persistent structured state should live in governed Databricks data stores such as Unity Catalog tables.
- For persistent relational app state, Azure Databricks also documents Lakebase database resources, which persist across deployments.
- Persistent unstructured files should live in workspace files or Unity Catalog volumes, not on the local app filesystem.

## SQL Execution And Parameter Passing

### Python connector expectations

- For Python SQL access, RRLMS should use `databricks-sql-connector` 3.0.0 or newer.
- Microsoft documents that version 3.0.0 and above supports native parameterized query execution.
- Native parameters prevent SQL injection and avoid older inline-parameter behavior.

### How parameters are passed

- Use positional `?` markers in SQL text and pass parameter values separately as a sequence.
- Example shape: `cursor.execute("... WHERE report_id = ? LIMIT ?", [report_id, limit])`
- For batch writes, use `executemany(...)` with sequences of parameter values.
- Never build production query values by string concatenation or f-strings.
- Continue following the repo rule that committed queries must avoid `SELECT *`.

### Compute and connector constraints

- The Databricks SQL Connector for Python supports SQL warehouses and all-purpose compute.
- Microsoft documents that it does not support jobs compute.
- For Databricks Apps, use SQL warehouse resources for governed query access unless there is a documented reason to do otherwise.

### Auth model affects query behavior

- For app authorization, use Databricks unified authentication so SDKs and connectors can consume the app service principal credentials from the environment.
- For user authorization, pass the forwarded `x-forwarded-access-token` to the SQL connector.
- When queries run with user authorization, Azure Databricks applies the user's Unity Catalog permissions, including row filters and column masks, automatically.
- Do not re-implement row-level filtering in application code as a substitute for Unity Catalog policy enforcement.

## API Access Patterns

- Databricks apps that expose APIs are called on `/api/` routes with Bearer token authentication.
- Callers need `CAN USE` permission on the app.
- Local development callers should use Databricks CLI or SDK auth, preferably U2M OAuth.
- External system-to-system callers should use service principal M2M OAuth.
- If an endpoint ultimately relies on user authorization scopes, token scope mismatches can produce `401` or `403` responses.
- Never log user access tokens, app client secrets, or raw secret values.

## RRLMS-Specific Implications

- `backend/app/lib/auth.py` should continue treating forwarded Databricks headers as runtime integration points, not as a generic public-internet auth contract.
- `backend/app/lib/auth.py` should continue returning `anonymous` for missing forwarded Databricks identity on HTTP requests instead of upgrading the request to app mode.
- `backend/app/repositories/rrlms_repository.py` should continue using connector parameter APIs and should not interpolate user input into SQL text.
- `backend/app/config.py` should resolve Databricks host and app credentials through the `app.yaml`-owned `RRLMS_*` wiring layer and should avoid assuming a fixed local port.
- Protected routes should continue requiring explicit backend authentication, `access_granted`, and minimum-role checks even when the frontend hides the entry points.
- Production persistence should target Databricks resources, not the prototype SQLite path.
- New deployment assumptions belong in this file with a verification date and official source links.

## Local Push And Test Workflow

- The current repo bundle targets are wired to `https://dbc-e26a2f07-7a87.cloud.databricks.com`.
- Keep the synced workspace source folder under `/Workspace/Users/<user-email>/regreport` so `databricks sync` and `databricks apps deploy` operate on a stable, human-readable path.
- Use repo-owned helper wrappers instead of ad hoc command variants when possible:
  - `scripts/databricks_bundle_deploy.ps1`
  - `scripts/databricks_bundle_validate.ps1`
  - `scripts/databricks_sync.ps1`
  - `scripts/databricks_deploy_app.ps1`
  - `scripts/databricks_run_local.ps1`
  - `scripts/test_databricks_connection.py`
- `databricks apps run-local` is the preferred local test path when you need Databricks-style request headers and app wiring without deploying every small change.
- The connection check script should stay read-only:
  - workspace check verifies unified authentication against the configured host
  - SQL check runs only when `RRLMS_SQL_WAREHOUSE_ID` or `RRLMS_DATABRICKS_HTTP_PATH` plus Databricks app credentials are available
  - do not turn the smoke check into a bootstrap or data mutation script

## Official Sources

- Azure Databricks app authorization:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/auth
- Azure Databricks app permissions:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/permissions
- Azure Databricks app HTTP headers:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/http-headers
- Azure Databricks app runtime and `app.yaml`:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/app-runtime
- Azure Databricks app environment variables:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/environment-variables
- Azure Databricks app system environment:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/system-env
- Azure Databricks app key concepts:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/key-concepts
- Azure Databricks automatic identity management with Microsoft Entra ID:
  - https://learn.microsoft.com/en-us/azure/databricks/admin/users-groups/automatic-identity-management
- Azure Databricks SQL Connector for Python:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/python-sql-connector
- Azure Databricks OAuth U2M:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/auth/oauth-u2m
- Azure Databricks OAuth M2M:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/auth/oauth-m2m
- Azure Databricks app resources:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/resources
- Azure Databricks SQL warehouse resources for apps:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/sql-warehouse
- Azure Databricks Unity Catalog table resources for apps:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/tables
- Azure Databricks secret resources for apps:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/secrets
- Azure Databricks Lakebase resources for apps:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/lakebase
- Azure Databricks SCIM API:
  - https://learn.microsoft.com/en-us/azure/databricks/dev-tools/api/latest/scim/
- Azure Databricks SDK for Python (includes SCIM operations):
  - https://docs.databricks.com/en/dev-tools/sdk-python.html
- Azure Databricks identity and access management:
  - https://learn.microsoft.com/en-us/azure/databricks/security/auth-authz/
- Azure Databricks account-level SCIM vs workspace-level SCIM:
  - https://learn.microsoft.com/en-us/azure/databricks/admin/users-groups/scim/
- Microsoft Entra ID provisioning to Databricks:
  - https://learn.microsoft.com/en-us/azure/databricks/admin/users-groups/scim/aad
