@echo off
setlocal
cd /d "%~dp0"
set "NODE=node"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
echo Store: http://127.0.0.1:4886/
echo Seller: http://127.0.0.1:4886/#manager
echo Password file: %LOCALAPPDATA%\GenerationTileOffice06\password.txt
echo Keep this window open. Press Ctrl+C to stop.
"%NODE%" server.cjs
pause
