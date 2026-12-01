@echo off
setlocal
rem Installs the Live Diagram panel for the current Windows user (no admin rights, no Creative Cloud).
set "SRC=%~dp0"
set "DEST=%APPDATA%\Adobe\CEP\extensions\LiveDiagram"
echo Installing the Live Diagram panel to:
echo   %DEST%
if exist "%DEST%" rmdir /s /q "%DEST%"
xcopy "%SRC%panel" "%DEST%\" /e /i /y /q >nul || goto fail
xcopy "%SRC%lib" "%DEST%\lib\" /e /i /y /q >nul || goto fail
rem Allow unsigned (home-made) panels: CSXS 9-13 covers Photoshop 2019-2026.
for %%v in (9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
echo.
echo Done. Restart Photoshop, then open:  Window ^> Extensions (legacy) ^> Live Diagram
pause
exit /b 0
:fail
echo.
echo Copying failed. Is Photoshop locking the folder? Close Photoshop and run this again.
pause
exit /b 1
