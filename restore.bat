@echo off
setlocal
echo === Kembalikan Antigravity ke Asli (Restore) ===
tasklist /FI "IMAGENAME eq Antigravity IDE.exe" 2>NUL | find /I /N "Antigravity IDE.exe">NUL
if "%ERRORLEVEL%"=="0" (
  echo [ERROR] Tutup aplikasi Antigravity terlebih dahulu sebelum melakukan restore.
  pause
  exit /b 1
)
tasklist /FI "IMAGENAME eq Antigravity.exe" 2>NUL | find /I /N "Antigravity.exe">NUL
if "%ERRORLEVEL%"=="0" (
  echo [ERROR] Tutup aplikasi Antigravity terlebih dahulu sebelum melakukan restore.
  pause
  exit /b 1
)
node "%~dp0manage-theme.cjs" restore %*
echo.
pause
