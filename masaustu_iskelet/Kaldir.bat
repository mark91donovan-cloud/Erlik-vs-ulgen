@echo off
chcp 65001 >nul
copy /y "%~dp0kaldir.ps1" "%TEMP%\evu_kaldir.ps1" >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%TEMP%\evu_kaldir.ps1"
