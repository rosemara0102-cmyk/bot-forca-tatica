# FORÇA TÁTICA â€” Bot de solicitaÃ§Ã£o de SET

## VariÃ¡veis de ambiente (definir no painel da hospedagem)
- `DISCORD_TOKEN` (obrigatÃ³rio) â€” token do bot (NÃƒO colocar no zip/.env)
- `CLIENT_ID` â€” Application ID do bot
- `GUILD_ID` â€” ID do servidor
- `CANAL_BOAS_VINDAS` â€” canal de boas-vindas
- `CANAL_SOLICITACOES` â€” canal onde chegam as solicitaÃ§Ãµes (staff)
- `CARGO_STAFF` â€” cargo que pode aprovar/recusar
- `CANAL_LOGS` â€” canal de logs

## Rodar
- Instalar: `npm install`
- Iniciar: `npm start`
- Registrar slash commands (1x): `node src/deploy-commands.js`

> No Discord Developer Portal, ative a **Server Members Intent** (Privileged Gateway Intent).