# Runs test\RunLiveTest.jsx in the open Photoshop (via COM, no Creative Cloud needed) and prints the result.
# Usage (PowerShell, Photoshop open):  powershell -ExecutionPolicy Bypass -File test\run-photoshop-test.ps1
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$jsx  = (Join-Path $here "RunLiveTest.jsx") -replace "\\", "/"
$log  = Join-Path $here "out\live-log.txt"
if (Test-Path $log) { Remove-Item $log }
$ps = New-Object -ComObject Photoshop.Application
$ps.DoJavaScript("`$.global.LD_NO_ALERT = true; `$.evalFile(new File('$jsx')); 'done'") | Out-Null
if (Test-Path $log) { Get-Content $log } else { Write-Output "No log written: the test did not finish (see Photoshop)." ; exit 1 }
if (Select-String -Path $log -Pattern "^FAIL" -Quiet) { exit 1 }
