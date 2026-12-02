@echo off
title Sesli Kitaplik
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0araclar\sunucu.ps1"
if errorlevel 1 pause
