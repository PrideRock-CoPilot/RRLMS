<#
Breadcrumbs: scripts > update-tags
Purpose: Refresh the local ctags index for engineers navigating the repo.
Public contract: Runs ctags against the repository root and writes the configured tags file.
#>
[CmdletBinding()]
param(
    [string]$OutputPath = "tags"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# Section: ctags command discovery

$ctagsCommand = Get-Command ctags -ErrorAction SilentlyContinue
if (-not $ctagsCommand) {
    $fallbackPaths = @(
        (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Links\ctags.exe"),
        (Join-Path $env:LOCALAPPDATA "Microsoft\WindowsApps\ctags.exe")
    )

    $fallbackPath = $fallbackPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($fallbackPath) {
        $ctagsCommand = @{ Source = $fallbackPath }
    }
}

if (-not $ctagsCommand) {
    throw "ctags is not installed or not available on PATH."
}

# Section: index generation

$repoRoot = Split-Path -Parent $PSScriptRoot
$outputFile = Join-Path $repoRoot $OutputPath

$ctagsArguments = @(
    "-R",
    "-f",
    $outputFile,
    "--exclude=.git",
    "--exclude=.venv",
    "--exclude=node_modules",
    "--exclude=dist",
    "--exclude=coverage",
    "--exclude=playwright-report",
    "--exclude=test-results",
    "--exclude=backend/data",
    "--exclude=FIGMA",
    $repoRoot
)

& $ctagsCommand.Source @ctagsArguments

# Section: completion

Write-Host "Updated ctags index at $outputFile"
