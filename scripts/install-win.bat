@echo off
setlocal EnableDelayedExpansion

title Autothropic - Windows Install
pushd %~dp0\..

echo.
echo  ============================================
echo   Autothropic IDE - Windows Install
echo  ============================================
echo.

echo  [1/4] Installing root dependencies (no scripts)...
call npm install --ignore-scripts
if !errorlevel! neq 0 (
    echo  ERROR: npm install failed
    goto end
)

echo  [2/4] Patching native modules for Windows...
call node build/npm/patch-native-win.js
if !errorlevel! neq 0 (
    echo  WARN: Some patches may have failed, continuing...
)

echo  [3/4] Running postinstall (sub-dependencies)...
call node build/npm/postinstall.js
if !errorlevel! neq 0 (
    echo  WARN: Some postinstall steps failed, continuing...
)

echo  [4/4] Done!
echo.

:end
popd
endlocal
