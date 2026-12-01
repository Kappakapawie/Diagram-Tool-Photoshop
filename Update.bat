@echo off
setlocal
rem Gets the newest version of the diagram tools from GitHub into this folder.
cd /d "%~dp0"
where git >nul 2>&1 || goto nogit
if not exist ".git" goto norepo
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%b"
echo Updating from GitHub (branch %BRANCH%)...
echo.
git pull --ff-only
if errorlevel 1 goto failed
echo.
echo Up to date.
set "PANEL=%APPDATA%\Adobe\CEP\extensions\LiveDiagram"
if not exist "%PANEL%" goto done
echo.
echo The Live Diagram panel is installed. It has its own copy and needs Install.bat to update it.
echo Close Photoshop first.
choice /c YN /n /m "Update the panel now? [Y/N] "
if errorlevel 2 goto done
call "%~dp0Install.bat"
exit /b 0
:done
echo.
echo Restart Photoshop (or run the scripts again) to use the new version.
pause
exit /b 0
:failed
echo.
echo Updating failed. If git says you have local changes, it will not overwrite them:
echo   - to keep them, copy the changed files somewhere else, then run:  git checkout -- .
echo   - then run Update.bat again.
pause
exit /b 1
:nogit
echo Git is not installed (or not on the PATH). Install it from https://git-scm.com and run this again.
pause
exit /b 1
:norepo
echo This folder is not a git clone of the repository, so it cannot be updated with git.
echo Clone it once with:
echo   git clone https://github.com/Kappakapawie/Diagram-Tool-Photoshop
pause
exit /b 1
