@echo off
rem SPDX-License-Identifier: GPL-3.0-or-later
setlocal
cd /d "%~dp0.." || exit /b 1
set "CARGO_TARGET_DIR=%CD%\target"
powershell.exe -NoProfile -File tools\build-release.ps1 || exit /b 1
if not exist dist\work mkdir dist\work || exit /b 1
for %%F in (PryvoxDeck PryvoxDeckStudio) do copy /y "target\release\%%F.exe" "dist\" >nul || exit /b 1
for %%F in (LICENSE THIRD_PARTY.md README.md CHANGELOG.md CONTRIBUTING.md) do copy /y "%%F" "dist\" >nul || exit /b 1
for %%D in (licenses docs previews assets) do xcopy "%%D" "dist\%%D\" /I /E /Y /Q || exit /b 1
echo Built in "%CD%\dist"
