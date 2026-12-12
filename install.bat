@echo off
setlocal
echo === Pasang Tema Custom Antigravity ===
tasklist /FI "IMAGENAME eq Antigravity IDE.exe" 2>NUL | find /I /N "Antigravity IDE.exe">NUL
if "%ERRORLEVEL%"=="0" (
  echo [ERROR] Tutup aplikasi Antigravity terlebih dahulu sebelum memasang tema.
  pause
  exit /b 1
)
tasklist /FI "IMAGENAME eq Antigravity.exe" 2>NUL | find /I /N "Antigravity.exe">NUL
if "%ERRORLEVEL%"=="0" (
  echo [ERROR] Tutup aplikasi Antigravity terlebih dahulu sebelum memasang tema.
  pause
  exit /b 1
)
node "%~dp0manage-theme.cjs" install %*
echo.
echo Selesai! Buka kembali Antigravity. Tekan Alt+Shift+T untuk ON/OFF tema.
pause
