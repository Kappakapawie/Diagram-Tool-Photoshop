@echo off
setlocal
rem Installs the Live Diagram panel for the current Windows user (no admin rights, no Creative Cloud).
rem It works from the release zip and from a copy of the source (git clone).
set "SRC=%~dp0"
set "DEST=%APPDATA%\Adobe\CEP\extensions\LiveDiagram"
set "ZIPPED=%SRC%Install by hand\Adobe\CEP\extensions\LiveDiagram"
echo Live Diagram - install
echo.
:checkps
tasklist /fi "imagename eq Photoshop.exe" 2>nul | find /i "Photoshop.exe" >nul
if errorlevel 1 goto copy
echo Photoshop is open. Please close it, then press any key here.
pause >nul
goto checkps
:copy
echo Copying the panel to:
echo   %DEST%
if exist "%DEST%" rmdir /s /q "%DEST%"
if exist "%ZIPPED%\CSXS\manifest.xml" (
  xcopy "%ZIPPED%" "%DEST%\" /e /i /y /q >nul || goto fail
) else (
  xcopy "%SRC%panel" "%DEST%\" /e /i /y /q >nul || goto fail
  xcopy "%SRC%lib" "%DEST%\lib\" /e /i /y /q >nul || goto fail
)
rem Allow unsigned (home-made) panels: CSXS 9-13 covers Photoshop 2019-2026.
for %%v in (9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
echo.
echo Done. Start Photoshop, then open:  Window ^> Extensions (legacy) ^> Live Diagram
echo In the panel, switch on "Keep arrows attached".
echo.
pause
exit /b 0
:fail
echo.
echo Copying failed. Is Photoshop still open? Close Photoshop and run this again.
pause
exit /b 1
