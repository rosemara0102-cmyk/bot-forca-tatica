/**
 * Registra os slash commands no Discord.
 * Execute UMA VEZ:
 *   node src/deploy-commands.js
 */
require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('solicitar-set')
    .setDescription('Abre o formulário de solicitação de SET — FORÇA TÁTICA.')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('painel')
    .setDescription('Envia o painel de solicitação de SET neste canal. (Staff)')
    .toJSON(),
];

const BOT_TOKEN = process.env.DISCORD_TOKEN || process.env.BOT_TOKEN;
const { CLIENT_ID, GUILD_ID } = process.env;

if (!BOT_TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error('❌ Defina DISCORD_TOKEN (ou BOT_TOKEN), CLIENT_ID e GUILD_ID antes de registrar os comandos.');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(BOT_TOKEN);

(async () => {
  try {
    console.log('⏳ Registrando slash commands...');
    const data = await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );
    console.log(`✅ ${data.length} slash commands registrados com sucesso no servidor ${GUILD_ID}!`);
    console.log('Comandos:', data.map((c) => `/${c.name}`).join(', '));
  } catch (error) {
    console.error('❌ Erro ao registrar comandos:', error);
    process.exit(1);
  }
})();