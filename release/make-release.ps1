# Builds the release zip: dist\Live-Diagram-<version>.zip, with everything already in the right folders.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File release\make-release.ps1
# The version is read from panel\CSXS\manifest.xml.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
[xml]$manifest = Get-Content -Raw (Join-Path $root "panel\CSXS\manifest.xml")
$ver = $manifest.ExtensionManifest.ExtensionBundleVersion
$name = "Live Diagram $ver"
$dist = Join-Path $root "dist"
$stage = Join-Path $dist $name
$zip = Join-Path $dist ("Live-Diagram-" + $ver + ".zip")

if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
if (Test-Path $zip) { Remove-Item -Force $zip }
New-Item -ItemType Directory -Force $stage | Out-Null

# Top level: the guide and the two scripts people double-click.
$howto = (Get-Content -Raw (Join-Path $root "release\HOW TO INSTALL.txt")).Replace("__VER__", $ver)
[IO.File]::WriteAllText((Join-Path $stage "HOW TO INSTALL.txt"), $howto)
Copy-Item (Join-Path $root "Install.bat"), (Join-Path $root "Uninstall.bat") $stage

# Install by hand: the panel already in its final folder path, plus the registry switch.
$hand = Join-Path $stage "Install by hand"
$panel = Join-Path $hand "Adobe\CEP\extensions\LiveDiagram"
New-Item -ItemType Directory -Force $panel | Out-Null
Copy-Item -Recurse (Join-Path $root "panel\*") $panel
Copy-Item -Recurse (Join-Path $root "lib") $panel
Copy-Item (Join-Path $root "release\Allow unsigned panels.reg"), (Join-Path $root "release\Undo allow unsigned panels.reg") $hand

# Shortcut scripts: the "Diagram - *.jsx" scripts with their lib, ready for Presets\Scripts.
$sc = Join-Path $stage "Shortcut scripts (optional)"
New-Item -ItemType Directory -Force $sc | Out-Null
Copy-Item (Join-Path $root "Diagram - *.jsx") $sc
Copy-Item -Recurse (Join-Path $root "lib") $sc

# Leave out files the panel writes while running (timing, checks).
Get-ChildItem -Recurse $stage -Include "timing.txt", "check.txt" | Remove-Item -Force

# Zip by hand so entry names use "/" (Windows PowerShell's ZipFile writes "\", which other unzip tools mangle).
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::Open($zip, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($f in Get-ChildItem -Recurse -File $stage) {
        $entry = $name + "/" + $f.FullName.Substring($stage.Length + 1).Replace("\", "/")
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $entry, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally { $archive.Dispose() }
Write-Host "Built $zip"
