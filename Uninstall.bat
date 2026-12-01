@echo off
setlocal
rem Removes the Live Diagram panel for the current Windows user.
set "DEST=%APPDATA%\Adobe\CEP\extensions\LiveDiagram"
if exist "%DEST%" (
  rmdir /s /q "%DEST%"
  echo Removed the Live Diagram panel.
) else (
  echo The Live Diagram panel was not installed.
)
echo.
echo Install.bat also switched on "allow home-made panels" (PlayerDebugMode).
echo Other home-made panels may need it, so only remove it if you are sure.
choice /c YN /n /m "Remove that setting too? [Y/N] "
if errorlevel 2 goto done
for %%v in (9 10 11 12 13) do reg delete "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /f >nul 2>&1
echo Setting removed.
:done
echo.
echo The Diagram scripts in your Scripts folder still work without the panel.
pause
