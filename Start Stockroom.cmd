@echo off
setlocal
cd /d "%~dp0"
if exist "..\.tools\node_modules\node-win-x64\bin\node.exe" set "PATH=%CD%\..\.tools\node_modules\node-win-x64\bin;%PATH%"
if not exist node_modules\typescript\bin\tsc (
 echo Install dependencies with npm ci in this folder first. See STOCKROOM-GUIDE.md.
 pause
 exit /b 1
)
echo Starting Stockroom on this PC. Open http://127.0.0.1:4520 when ready.
echo Leave this window open while using Stockroom. Ctrl+C stops the demo.
node stockroom.mjs start 20
pause
