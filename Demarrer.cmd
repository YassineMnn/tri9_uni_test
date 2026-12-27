@echo off
cd /d "%~dp0"
node configure.cjs || goto error
docker compose config --quiet || goto error
docker compose up -d --build || goto error
powershell -NoProfile -Command "foreach ($i in 1..60){try {if ((Invoke-RestMethod http://localhost:14100/api/health -TimeoutSec 4).status -eq 'ok'){exit 0}}catch{}; Start-Sleep 3}; exit 1"
if errorlevel 1 goto error
cd mobile
call npm.cmd ci
if errorlevel 1 goto error
call npx.cmd expo start --lan --clear
pause
exit /b
:error
echo Echec du lancement. Verifiez Docker Desktop, Node et les logs.
cd /d "%~dp0"
docker compose ps -a
docker compose logs --tail 10 api postgres-standby graph-init
pause
exit /b 1
