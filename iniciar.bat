@echo off
echo ================================
echo    BOT B.O.P.E. - INICIANDO
echo ================================

echo.
echo [1/3] Instalando dependencias...
call npm install

echo.
echo [2/3] Registrando slash commands...
call node src/deploy-commands.js

echo.
echo [3/3] Iniciando o bot...
call npm start

pause
