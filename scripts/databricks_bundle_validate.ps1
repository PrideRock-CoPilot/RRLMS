# Breadcrumbs: scripts > databricks bundle validate
# Purpose: Validate the Databricks bundle with repo-friendly CLI discovery and optional target selection.
# Public contract: Run this script to execute `databricks bundle validate` for the repo bundle.

[CmdletBinding()]
param(
    [string]$Profile,
    [string]$Target,
    [string]$WorkspaceHost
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
if (-not [string]::IsNullOrWhiteSpace($Target)) {
    $arguments += @("--target", $Target)
}
$arguments += @("bundle", "validate")

Write-Host "Validating Databricks bundle..."
$workspaceHostForInvocation = $null
if ([string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $workspaceHostForInvocation = $resolvedHost
}
exit (Invoke-RrlmsDatabricksCli `
    -DatabricksCliPath $databricksCli `
    -Arguments $arguments `
    -WorkspaceHost $workspaceHostForInvocation)
