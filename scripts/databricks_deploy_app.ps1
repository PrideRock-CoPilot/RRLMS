# Breadcrumbs: scripts > databricks deploy app
# Purpose: Deploy the RRLMS Databricks app from the synced workspace folder without hardcoding a personal user path.
# Public contract: Run this script to execute `databricks apps deploy <app>` using the repo sync destination.

[CmdletBinding()]
param(
    [string]$Profile,
    [string]$WorkspaceHost,
    [string]$WorkspaceUserEmail,
    [string]$ProjectFolderName,
    [string]$AppName = "regreport"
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
$arguments += @("apps", "deploy", $AppName, "--source-code-path", $workspacePath)

Write-Host "Deploying Databricks app '$AppName' from $workspacePath"
$workspaceHostForInvocation = $null
if ([string]::IsNullOrWhiteSpace($resolvedProfile)) {
    $workspaceHostForInvocation = $resolvedHost
}
exit (Invoke-RrlmsDatabricksCli `
    -DatabricksCliPath $databricksCli `
    -Arguments $arguments `
    -WorkspaceHost $workspaceHostForInvocation)
