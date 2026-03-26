# Breadcrumbs: scripts > databricks sync
# Purpose: Sync the repo into a stable Databricks workspace folder for app deployment and fast iteration.
# Public contract: Run this script to execute `databricks sync` against `/Workspace/Users/<user>/regreport` by default.

[CmdletBinding()]
param(
    [string]$Profile,
    [string]$WorkspaceHost,
    [string]$WorkspaceUserEmail,
    [string]$ProjectFolderName,
    [switch]$Watch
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
$workspacePath = Resolve-RrlmsWorkspacePath `
    -WorkspaceUserEmail $WorkspaceUserEmail `
    -ProjectFolderName $ProjectFolderName `
    -DatabricksCliPath $databricksCli `
    -Profile $resolvedProfile

$arguments = @()
if (-not [string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $arguments += @("--profile", $resolvedProfile)
}
$arguments += "sync"
if ($Watch) {
    $arguments += "--watch"
}
$arguments += @(".", $workspacePath)

Write-Host "Syncing repo to $workspacePath"
$workspaceHostForInvocation = $null
if ([string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $workspaceHostForInvocation = $resolvedHost
}
exit (Invoke-RrlmsDatabricksCli `
    -DatabricksCliPath $databricksCli `
    -Arguments $arguments `
    -WorkspaceHost $workspaceHostForInvocation)
