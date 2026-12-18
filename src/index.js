require('dotenv').config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');

process.on('unhandledRejection', (err) => console.error('❌ Unhandled rejection:', err));
process.on('uncaughtException',  (err) => { console.error('❌ Uncaught exception:', err); process.exit(1); });

const token = process.env.DISCORD_TOKEN || process.env.BOT_TOKEN;

if (!token) {
  console.error('❌ Token não definido.');
  process.exit(1);
}

const commands = [
  // ── Painel ────────────────────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('painel')
    .setDescription('Publica o painel de SET.')
    .toJSON(),

  // ── Configurar canais ─────────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('configurar_canais')
    .setDescription('Configura os canais do bot. (Dev)')
    .addStringOption(o => o
      .setName('tipo')
      .setDescription('Qual canal configurar')
      .setRequired(true)
      .addChoices(
        { name: 'Solicitações', value: 'solicitacoes' },
        { name: 'Logs',         value: 'logs' },
        { name: 'Boas-vindas',  value: 'boas_vindas' },
        { name: 'Hierarquia',   value: 'hierarquia' },
      )
    )
    .addChannelOption(o => o.setName('canal').setDescription('Canal').setRequired(true))
    .toJSON(),

  // ── Configurar cargo/patente ──────────────────────────────────────
  new SlashCommandBuilder()
    .setName('configurar_cargo')
    .setDescription('Cadastra uma patente e cargo. (Dev)')
    .addStringOption(o => o.setName('nome').setDescription('Nome da patente').setRequired(true))
    .addRoleOption(o => o.setName('cargo').setDescription('Cargo do Discord').setRequired(true))
    .addStringOption(o => o.setName('prefixo').setDescription('Prefixo do apelido. Ex: RCT').setRequired(true))
    .toJSON(),

  // ── Listar patentes ───────────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('listar_patentes')
    .setDescription('Lista as patentes cadastradas.')
    .toJSON(),

  // ── Remover patente ───────────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('remover_patente')
    .setDescription('Remove uma patente. (Dev)')
    .addRoleOption(o => o.setName('cargo').setDescription('Cargo da patente').setRequired(true))
    .toJSON(),

  // ── Permissões de SET ─────────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('set_permissao')
    .setDescription('Gerencia quem pode aprovar SETs. (Dev)')
    .addSubcommand(s => s
      .setName('adicionar')
      .setDescription('Autoriza um cargo a aprovar SET.')
      .addRoleOption(o => o.setName('cargo').setDescription('Cargo').setRequired(true))
    )
    .addSubcommand(s => s
      .setName('remover')
      .setDescription('Remove a autorização de um cargo.')
      .addRoleOption(o => o.setName('cargo').setDescription('Cargo').setRequired(true))
    )
    .addSubcommand(s => s
      .setName('listar')
      .setDescription('Lista os cargos autorizados.')
    )
    .toJSON(),

  // ── Configurar hierarquia ─────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('configurar_hierarquia')
    .setDescription('Gerencia a estrutura da hierarquia. (Dev)')
    .addStringOption(o => o
      .setName('acao')
      .setDescription('Ação')
      .setRequired(true)
      .addChoices(
        { name: 'Criar seção',    value: 'criar_secao' },
        { name: 'Adicionar cargo', value: 'adicionar_cargo' },
        { name: 'Remover cargo',  value: 'remover_cargo' },
        { name: 'Remover seção',  value: 'remover_secao' },
        { name: 'Listar',         value: 'listar' },
      )
    )
    .addStringOption(o => o.setName('secao').setDescription('Nome da seção'))
    .addRoleOption(o => o.setName('cargo').setDescription('Cargo'))
    .addStringOption(o => o.setName('nome').setDescription('Nome do cargo na hierarquia'))
    .toJSON(),

  // ── Atualizar hierarquia ──────────────────────────────────────────
  new SlashCommandBuilder()
    .setName('atualizar_hierarquia')
    .setDescription('Atualiza a mensagem da hierarquia.')
    .toJSON(),
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

require('./events/guildMemberAdd')(client);
require('./events/interactionCreate')(client);

async function registerCommands() {
  const clientId = process.env.CLIENT_ID || client.user.id;
  const rest     = new REST({ version: '10' }).setToken(token);
  const guildIds = process.env.GUILD_ID ? [process.env.GUILD_ID] : [...client.guilds.cache.keys()];

  for (const guildId of guildIds) {
    try {
      const data = await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log(`✅ ${data.length} comandos registrados no servidor ${guildId}`);
    } catch (err) {
      console.error(`❌ Falha ao registrar comandos no servidor ${guildId}:`, err?.message || err);
    }
  }
}

client.once('ready', async () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
  console.log(`📊 Servidores: ${client.guilds.cache.size}`);
  await registerCommands();
});

client.login(token).catch((err) => {
  console.error('❌ Falha ao iniciar o bot:', err?.message || err);
  process.exit(1);
});
