@echo off
setlocal

if "%~1"=="" goto usage

set "COMMAND=%~1"
shift

if /I "%COMMAND%"=="audio-validate" (
  python "%~dp0scripts\generate_help_demo_audio.py" --validate-only %*
  exit /b %ERRORLEVEL%
)

if /I "%COMMAND%"=="audio-kokoro" (
  python "%~dp0scripts\generate_help_demo_audio.py" --provider kokoro %*
  exit /b %ERRORLEVEL%
)

if /I "%COMMAND%"=="audio-piper" (
  python "%~dp0scripts\generate_help_demo_audio.py" --provider piper %*
  exit /b %ERRORLEVEL%
)

if /I "%COMMAND%"=="video" (
  node "%~dp0scripts\generate_help_demo_video.mjs" %*
  exit /b %ERRORLEVEL%
)

if /I "%COMMAND%"=="install-voice" (
  python -c "print('The minimal video-studio workspace uses the checked-in audio assets and does not require an extra voice install step.')"
  exit /b %ERRORLEVEL%
)

:usage
echo Usage: video-studio.bat ^<audio-validate^|audio-kokoro^|audio-piper^|video^|install-voice^>
exit /b 1
