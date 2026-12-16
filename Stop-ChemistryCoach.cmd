@echo off
setlocal
title Chemistry Error Coach
pushd "%~dp0" || exit /b 1
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
  "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" -B -X utf8 server.py --stop
) else (
  python -B -X utf8 server.py --stop
)
if errorlevel 1 pause
popd

