param(
    [switch]$InstallPrerequisites,
    [switch]$Voice,
    [switch]$ModelDownloader
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$studioRoot = $PSScriptRoot
Set-Location $studioRoot

function Invoke-Checked {
    param([string]$File, [string[]]$Arguments)
    & $File @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Command failed: $File (exit $LASTEXITCODE)" }
}

function Update-ProcessPath {
    $env:Path = $env:Path + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}

function Find-StudioPython {
    $candidates = @(
        @{ Command = 'py'; Prefix = @('-3.11') },
        @{ Command = 'py'; Prefix = @('-3.12') },
        @{ Command = 'python'; Prefix = @() }
    )
    foreach ($candidate in $candidates) {
        $command = Get-Command $candidate.Command -ErrorAction SilentlyContinue
        if ($null -eq $command) { continue }
        if ($command.Source -like '*WindowsApps*python.exe') { continue }
        try {
            $probeArguments = @($candidate.Prefix) + @('-c', 'import sys; assert (3,10) <= sys.version_info[:2] < (3,13); print(sys.executable)')
            $probeOutput = & $command.Source @probeArguments 2>$null
            if ($LASTEXITCODE -eq 0 -and $probeOutput) { return [string]($probeOutput | Select-Object -Last 1) }
        } catch { continue }
    }
    return $null
}

$pythonExecutable = Find-StudioPython
if (-not $pythonExecutable -and $InstallPrerequisites) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'WinGet is missing. Install Python 3.11 from python.org, reopen the terminal, and rerun setup.' }
    Invoke-Checked 'winget' @('install', '--exact', '--id', 'Python.Python.3.11', '--source', 'winget')
    Update-ProcessPath
    $pythonExecutable = Find-StudioPython
}
if (-not $pythonExecutable) { throw 'Python 3.10-3.12 is required. Run setup with -InstallPrerequisites or install Python 3.11 first.' }

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue) -and -not $env:STUDIO_FFMPEG -and $InstallPrerequisites) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'WinGet is missing. Install FFmpeg from the official download links.' }
    Invoke-Checked 'winget' @('install', '--exact', '--id', 'Gyan.FFmpeg', '--source', 'winget')
    Update-ProcessPath
}

$venvPython = Join-Path $studioRoot '.venv\Scripts\python.exe'
if (-not (Test-Path $venvPython)) { Invoke-Checked $pythonExecutable @('-m', 'venv', (Join-Path $studioRoot '.venv')) }
Invoke-Checked $venvPython @('-m', 'pip', 'install', '--upgrade', 'pip')
Invoke-Checked $venvPython @('-m', 'pip', 'install', '-r', 'requirements.txt')
if ($Voice) {
    Invoke-Checked $venvPython @('-m', 'pip', 'install', 'torch', '--index-url', 'https://download.pytorch.org/whl/cpu')
    Invoke-Checked $venvPython @('-m', 'pip', 'install', '-r', 'requirements-voice.txt')
    Write-Host 'Kokoro on Windows also needs espeak-ng. See docs/INSTALL_WINDOWS.md for its official installer.'
}
if ($ModelDownloader) { Invoke-Checked $venvPython @('-m', 'pip', 'install', '-r', 'requirements-download.txt') }
Invoke-Checked $venvPython @('tools/doctor.py')
if ((-not (Get-Command ffmpeg -ErrorAction SilentlyContinue) -and -not $env:STUDIO_FFMPEG) -or (-not (Get-Command ffprobe -ErrorAction SilentlyContinue) -and -not $env:STUDIO_FFPROBE)) {
    throw 'FFmpeg/ffprobe are not on PATH yet. Reopen the terminal or set STUDIO_FFMPEG and STUDIO_FFPROBE to their executable paths.'
}
Write-Host 'Core setup finished. Next: .\.venv\Scripts\python.exe tools\smoke_test.py'
Write-Host 'ComfyUI, SDXL weights, and FramePack are separate installs. Follow docs/INSTALL_WINDOWS.md.'
