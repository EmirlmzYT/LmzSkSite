@echo off
setlocal
cd /d "%~dp0"

echo [LMZSK] Baslatiliyor...

where npm >nul 2>nul
if errorlevel 1 (
  echo [HATA] npm bulunamadi. Node.js kurulu oldugundan emin olun.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [LMZSK] Bagimliliklar yukleniyor...
  call npm install
  if errorlevel 1 (
    echo [HATA] npm install basarisiz.
    pause
    exit /b 1
  )
)

echo [LMZSK] Prisma istemcisi olusturuluyor...
call npm run prisma:generate
if errorlevel 1 (
  echo [HATA] prisma:generate basarisiz.
  pause
  exit /b 1
)

echo [LMZSK] Veritabani senkronize ediliyor...
call npm run db:push
if errorlevel 1 (
  echo [HATA] db:push basarisiz.
  pause
  exit /b 1
)

echo [LMZSK] Gelistirme sunucusu aciliyor: http://localhost:3000
call npm run dev

endlocal
