# Breadcrumbs: scripts > databricks cli support
# Purpose: Resolve the Databricks CLI command and stable workspace paths for repo automation scripts.
# Public contract: Dot-source this file from Databricks helper scripts to reuse CLI and workspace-path helpers.

Set-StrictMode -Version Latest

function Get-DatabricksCliCommand {
    $command = Get-Command databricks -ErrorAction SilentlyContinue
    if ($null -ne $command) {
        return $command.Source
    }

    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $knownPaths = @($machinePath, $userPath) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
    if ($knownPaths.Count -gt 0) {
        $env:Path = (($knownPaths -join ";") + ";" + $env:Path).Trim(";")
    }

    $command = Get-Command databricks -ErrorAction SilentlyContinue
    if ($null -ne $command) {
        return $command.Source
    }

    throw "Databricks CLI was not found on PATH. Install Databricks CLI 0.229.0 or newer and retry."
}

function Get-RrlmsWorkspaceHost {
    param([string]$WorkspaceHost)

    if (-not [string]::IsNullOrWhiteSpace($WorkspaceHost)) {
        return $WorkspaceHost.Trim().TrimEnd("/")
    }

    if (-not [string]::IsNullOrWhiteSpace($env:RRLMS_DATABRICKS_HOST)) {
        return $env:RRLMS_DATABRICKS_HOST.Trim().TrimEnd("/")
    }

    if (-not [string]::IsNullOrWhiteSpace($env:DATABRICKS_HOST)) {
        return $env:DATABRICKS_HOST.Trim().TrimEnd("/")
    }

    return "https://dbc-e26a2f07-7a87.cloud.databricks.com"
}

function Resolve-RrlmsCliProfile {
    param([string]$Profile, [string]$WorkspaceHost, [string]$DatabricksCliPath)

    if (-not [string]::IsNullOrWhiteSpace($Profile)) {
        return $Profile.Trim()
    }

    if (-not [string]::IsNullOrWhiteSpace($env:DATABRICKS_CONFIG_PROFILE)) {
        return $env:DATABRICKS_CONFIG_PROFILE.Trim()
    }

    $resolvedHost = Get-RrlmsWorkspaceHost -WorkspaceHost $WorkspaceHost
    $profilesJson = & $DatabricksCliPath auth profiles --output json
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($profilesJson)) {
        return $null
    }

    $profiles = ($profilesJson | ConvertFrom-Json).profiles
    if ($null -eq $profiles) {
        return $null
    }

    $matchingProfiles = @(
        $profiles | Where-Object {
            ([string]$_.host).Trim().TrimEnd("/") -eq $resolvedHost
        }
    )
    $validMatchingProfiles = @(
        $matchingProfiles | Where-Object { $_.valid -eq $true }
    )
    if ($validMatchingProfiles.Count -eq 1) {
        return [string]$validMatchingProfiles[0].name
    }

    $preferredProfile = @(
        $validMatchingProfiles | Where-Object { ([string]$_.name).Trim() -eq "dev" }
    )
    if ($preferredProfile.Count -eq 1) {
        return [string]$preferredProfile[0].name
    }

    if ($matchingProfiles.Count -eq 1) {
        return [string]$matchingProfiles[0].name
    }

    $preferredProfile = @(
        $matchingProfiles | Where-Object { ([string]$_.name).Trim() -eq "dev" }
    )
    if ($preferredProfile.Count -eq 1) {
        return [string]$preferredProfile[0].name
    }

    $defaultProfile = @(
        $matchingProfiles | Where-Object { ([string]$_.name).Trim() -eq "DEFAULT" }
    )
    if ($defaultProfile.Count -eq 1) {
        return [string]$defaultProfile[0].name
    }

    return $null
}

function Resolve-RrlmsWorkspaceUserEmail {
    param([string]$WorkspaceUserEmail, [string]$DatabricksCliPath, [string]$Profile)

    if (-not [string]::IsNullOrWhiteSpace($WorkspaceUserEmail)) {
        return $WorkspaceUserEmail.Trim()
    }

    if (-not [string]::IsNullOrWhiteSpace($env:RRLMS_DATABRICKS_WORKSPACE_USER_EMAIL)) {
        return $env:RRLMS_DATABRICKS_WORKSPACE_USER_EMAIL.Trim()
    }

    $arguments = @()
    if (-not [string]::IsNullOrWhiteSpace($Profile)) {
        $arguments += @("--profile", $Profile)
    }
    $arguments += @("current-user", "me", "--output", "json")

    $currentUserJson = & $DatabricksCliPath @arguments
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($currentUserJson)) {
        throw "Unable to resolve the Databricks workspace user. Pass -WorkspaceUserEmail or set RRLMS_DATABRICKS_WORKSPACE_USER_EMAIL."
    }

    $currentUser = $currentUserJson | ConvertFrom-Json
    $resolvedEmail = [string]$currentUser.userName
    if ([string]::IsNullOrWhiteSpace($resolvedEmail)) {
        throw "Databricks current-user response did not include userName."
    }

    return $resolvedEmail.Trim()
}

function Resolve-RrlmsWorkspacePath {
    param([string]$WorkspaceUserEmail, [string]$ProjectFolderName, [string]$DatabricksCliPath, [string]$Profile)

    $resolvedUserEmail = Resolve-RrlmsWorkspaceUserEmail -WorkspaceUserEmail $WorkspaceUserEmail -DatabricksCliPath $DatabricksCliPath -Profile $Profile

    $resolvedProjectFolder = $ProjectFolderName
    if ([string]::IsNullOrWhiteSpace($resolvedProjectFolder)) {
        $resolvedProjectFolder = $env:RRLMS_DATABRICKS_WORKSPACE_PROJECT_FOLDER
    }
    if ([string]::IsNullOrWhiteSpace($resolvedProjectFolder)) {
        $resolvedProjectFolder = "regreport"
    }

    return "/Workspace/Users/$resolvedUserEmail/$resolvedProjectFolder"
}

function Invoke-RrlmsDatabricksCli {
    param([string]$DatabricksCliPath, [string[]]$Arguments, [string]$WorkspaceHost)

    $previousHost = [System.Environment]::GetEnvironmentVariable("DATABRICKS_HOST", "Process")

    try {
        if (-not [string]::IsNullOrWhiteSpace($WorkspaceHost)) {
            [System.Environment]::SetEnvironmentVariable(
                "DATABRICKS_HOST",
                $WorkspaceHost.Trim().TrimEnd("/"),
                "Process"
            )
        }

        & $DatabricksCliPath @Arguments
        return $LASTEXITCODE
    }
    finally {
        if ($null -eq $previousHost) {
            [System.Environment]::SetEnvironmentVariable("DATABRICKS_HOST", $null, "Process")
        }
        else {
            [System.Environment]::SetEnvironmentVariable("DATABRICKS_HOST", $previousHost, "Process")
        }
    }
}
