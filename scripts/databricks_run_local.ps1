# Breadcrumbs: scripts > databricks run local
# Purpose: Start the local Databricks app proxy so the repo can be tested with Databricks-style runtime behavior.
# Public contract: Run this script to execute `databricks apps run-local` against the repo app.yaml.

[CmdletBinding()]
param(
    [string]$Profile,
    [string]$WorkspaceHost,
    [switch]$EnableDebug,
    [switch]$PrepareEnvironment
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "databricks_cli_support.ps1")

$databricksCli = Get-DatabricksCliCommand
$resolvedHost = Get-RrlmsWorkspaceHost -WorkspaceHost $WorkspaceHost
$resolvedProfile = Resolve-RrlmsCliProfile `
    -Profile $Profile `
    -WorkspaceHost $resolvedHost `
    -DatabricksCliPath $databricksCli
$arguments = @()
if (-not [string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $arguments += @("--profile", $resolvedProfile)
}
$arguments += @("apps", "run-local")
if ($EnableDebug) {
    $arguments += "--debug"
}
if ($PrepareEnvironment) {
    $arguments += "--prepare-environment"
}

Write-Host "Starting the Databricks local app proxy..."
$workspaceHostForInvocation = $null
if ([string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $workspaceHostForInvocation = $resolvedHost
}
exit (Invoke-RrlmsDatabricksCli `
    -DatabricksCliPath $databricksCli `
    -Arguments $arguments `
    -WorkspaceHost $workspaceHostForInvocation)
