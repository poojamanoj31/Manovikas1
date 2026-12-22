@echo off
cd /d "%~dp0"
py -m pip install edge-tts
if errorlevel 1 pause & exit /b 1
py make_voices.py
pause
