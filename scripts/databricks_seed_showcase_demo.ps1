# Breadcrumbs: scripts > databricks seed showcase demo
# Purpose: Run the repo's explicit Help Center showcase seed using the caller's Databricks CLI login.
# Public contract: Run this script after schema bootstrap when you want the standard dummy dataset plus showcase walkthrough anchors, request-intake examples, and managed-access demo data without mixing seed behavior into app startup.

param(
    [string]$Profile,
    [string]$WorkspaceHost,
    [string]$WarehouseId,
    [string]$Catalog,
    [string]$Schema,
    [string]$WorkspaceUserEmail,
    [string]$WorkspaceUserName,
    [switch]$SkipBaseSeed,
    [switch]$SkipAccessReview,
    [switch]$SkipAgreementAcceptance
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. "$PSScriptRoot/databricks_cli_support.ps1"

$repoRoot = Split-Path -Parent $PSScriptRoot
$databricksCliPath = Get-DatabricksCliCommand
$resolvedHost = Get-RrlmsWorkspaceHost -WorkspaceHost $WorkspaceHost
$resolvedProfile = Resolve-RrlmsCliProfile `
    -Profile $Profile `
    -WorkspaceHost $resolvedHost `
    -DatabricksCliPath $databricksCliPath

$tokenArguments = @("auth", "token", "--output", "json")
if (-not [string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $tokenArguments = @("--profile", $resolvedProfile) + $tokenArguments
} else {
    $tokenArguments = @("--host", $resolvedHost) + $tokenArguments
}
$tokenJson = & $databricksCliPath @tokenArguments
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($tokenJson)) {
    throw "Unable to obtain a Databricks access token from the CLI login."
}
$tokenPayload = $tokenJson | ConvertFrom-Json
$accessToken = [string]$tokenPayload.access_token
if ([string]::IsNullOrWhiteSpace($accessToken)) {
    throw "Databricks auth token output did not include access_token."
}

$resolvedWarehouseId = $WarehouseId
if ([string]::IsNullOrWhiteSpace($resolvedWarehouseId)) {
    $resolvedWarehouseId = $env:RRLMS_SQL_WAREHOUSE_ID
}
if ([string]::IsNullOrWhiteSpace($resolvedWarehouseId) -and (Test-Path "$repoRoot/app.yaml")) {
    $appYamlLines = Get-Content "$repoRoot/app.yaml"
    for ($index = 0; $index -lt $appYamlLines.Length - 1; $index++) {
        if ($appYamlLines[$index].Trim() -eq "- name: RRLMS_SQL_WAREHOUSE_ID") {
            $nextLine = $appYamlLines[$index + 1].Trim()
            if ($nextLine.StartsWith("value:")) {
                $resolvedWarehouseId = $nextLine.Split(":", 2)[1].Trim().Trim("'`"")
                break
            }
        }
    }
}
if ([string]::IsNullOrWhiteSpace($resolvedWarehouseId)) {
    throw "Unable to resolve the Databricks SQL warehouse id. Pass -WarehouseId or set RRLMS_SQL_WAREHOUSE_ID."
}

$resolvedCatalog = $Catalog
if ([string]::IsNullOrWhiteSpace($resolvedCatalog)) {
    $resolvedCatalog = $env:RRLMS_CATALOG
}
if ([string]::IsNullOrWhiteSpace($resolvedCatalog)) {
    $resolvedCatalog = "workspace"
}

$resolvedSchema = $Schema
if ([string]::IsNullOrWhiteSpace($resolvedSchema)) {
    $resolvedSchema = $env:RRLMS_SCHEMA
}
if ([string]::IsNullOrWhiteSpace($resolvedSchema)) {
    $resolvedSchema = "rrlms"
}

$resolvedWorkspaceUserEmail = Resolve-RrlmsWorkspaceUserEmail `
    -WorkspaceUserEmail $WorkspaceUserEmail `
    -DatabricksCliPath $databricksCliPath `
    -Profile $resolvedProfile
$resolvedWorkspaceUserName = $WorkspaceUserName
if ([string]::IsNullOrWhiteSpace($resolvedWorkspaceUserName)) {
    $resolvedWorkspaceUserName = $resolvedWorkspaceUserEmail
}

Write-Host "Seeding Databricks Help Center showcase data for $resolvedCatalog.$resolvedSchema"
Write-Host "Using workspace user: $resolvedWorkspaceUserEmail"
if (-not [string]::IsNullOrWhiteSpace($resolvedProfile)) {
    Write-Host "Using Databricks profile: $resolvedProfile"
}

$originalEnvironment = @{
    "DATABRICKS_HOST" = $env:DATABRICKS_HOST
    "DATABRICKS_TOKEN" = $env:DATABRICKS_TOKEN
    "RRLMS_DATA_BACKEND" = $env:RRLMS_DATA_BACKEND
    "RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS" = $env:RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS
    "RRLMS_DATABRICKS_HOST_ENV" = $env:RRLMS_DATABRICKS_HOST_ENV
    "RRLMS_DATABRICKS_TOKEN_ENV" = $env:RRLMS_DATABRICKS_TOKEN_ENV
    "RRLMS_SQL_WAREHOUSE_ID" = $env:RRLMS_SQL_WAREHOUSE_ID
    "RRLMS_SQL_AUTH_MODE" = $env:RRLMS_SQL_AUTH_MODE
    "RRLMS_CATALOG" = $env:RRLMS_CATALOG
    "RRLMS_SCHEMA" = $env:RRLMS_SCHEMA
    "RRLMS_ENABLE_DEV_SEED" = $env:RRLMS_ENABLE_DEV_SEED
    "RRLMS_NOTIFICATION_SINK" = $env:RRLMS_NOTIFICATION_SINK
    "RRLMS_LOCAL_DEV_USER_EMAIL" = $env:RRLMS_LOCAL_DEV_USER_EMAIL
    "RRLMS_LOCAL_DEV_USER_NAME" = $env:RRLMS_LOCAL_DEV_USER_NAME
}

try {
    $env:DATABRICKS_HOST = $resolvedHost
    $env:DATABRICKS_TOKEN = $accessToken
    $env:RRLMS_DATA_BACKEND = "databricks"
    $env:RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS = "false"
    $env:RRLMS_DATABRICKS_HOST_ENV = "DATABRICKS_HOST"
    $env:RRLMS_DATABRICKS_TOKEN_ENV = "DATABRICKS_TOKEN"
    $env:RRLMS_SQL_WAREHOUSE_ID = $resolvedWarehouseId
    $env:RRLMS_SQL_AUTH_MODE = "app"
    $env:RRLMS_CATALOG = $resolvedCatalog
    $env:RRLMS_SCHEMA = $resolvedSchema
    $env:RRLMS_ENABLE_DEV_SEED = "false"
    $env:RRLMS_NOTIFICATION_SINK = "disabled"
    $env:RRLMS_LOCAL_DEV_USER_EMAIL = $resolvedWorkspaceUserEmail
    $env:RRLMS_LOCAL_DEV_USER_NAME = $resolvedWorkspaceUserName

    $scriptArguments = @(
        "scripts/seed_showcase_demo.py",
        "--workspace-user-email",
        $resolvedWorkspaceUserEmail,
        "--workspace-user-name",
        $resolvedWorkspaceUserName
    )
    if ($SkipBaseSeed.IsPresent) {
        $scriptArguments += "--skip-base-seed"
    }
    if ($SkipAccessReview.IsPresent) {
        $scriptArguments += "--skip-access-review"
    }
    if ($SkipAgreementAcceptance.IsPresent) {
        $scriptArguments += "--skip-agreement-acceptance"
    }

    & python @scriptArguments
    if ($LASTEXITCODE -ne 0) {
        throw "Databricks showcase demo seed failed."
    }
} finally {
    foreach ($entry in $originalEnvironment.GetEnumerator()) {
        if ($null -eq $entry.Value) {
            Remove-Item "Env:$($entry.Key)" -ErrorAction SilentlyContinue
        } else {
            Set-Item "Env:$($entry.Key)" -Value $entry.Value
        }
    }
}

Write-Host "Databricks showcase demo seed completed."
