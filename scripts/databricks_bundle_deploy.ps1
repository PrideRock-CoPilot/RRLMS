# Breadcrumbs: scripts > databricks bundle deploy
# Purpose: Create or update the Databricks app resource defined by the repo bundle before source-code deployment.
# Public contract: Run this script to execute `databricks bundle deploy` for the repo bundle.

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
$arguments += @("bundle", "deploy")

Write-Host "Deploying Databricks bundle resources..."
$workspaceHostForInvocation = $null
if ([string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $workspaceHostForInvocation = $resolvedHost
}
exit (Invoke-RrlmsDatabricksCli `
    -DatabricksCliPath $databricksCli `
    -Arguments $arguments `
    -WorkspaceHost $workspaceHostForInvocation)
