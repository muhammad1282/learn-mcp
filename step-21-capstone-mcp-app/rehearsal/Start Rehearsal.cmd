@echo off
setlocal
cd /d "%~dp0"
if exist "..\.tools\node_modules\node-win-x64\bin\node.exe" set "PATH=%CD%\..\.tools\node_modules\node-win-x64\bin;%PATH%"
if not exist "node_modules\esbuild\package.json" (
 echo On a new PC install Node 24.24.0 and run npm ci here first. See README.md.
 pause
 exit /b 1
)
echo Rehearsal - private local workspace
echo Open http://127.0.0.1:4737 after the ready message.
echo Keep this window open. Press Ctrl+C to stop the app.
node build.mjs
if errorlevel 1 (
 pause
 exit /b 1
)
node server.mjs
pause
