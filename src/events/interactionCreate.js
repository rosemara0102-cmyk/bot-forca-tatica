const {
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  UserSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');

const db = require('../database');

// Carrega comandos uma vez só
const comandos = {
  painel:                  require('../commands/painel'),
  configurar_canais:       require('../commands/configurar_canais'),
  configurar_cargo:        require('../commands/configurar_cargo'),
  listar_patentes:         require('../commands/listar_patentes'),
  remover_patente:         require('../commands/remover_patente'),
  set_permissao:           require('../commands/set_permissao'),
  configurar_hierarquia:   require('../commands/configurar_hierarquia'),
  atualizar_hierarquia:    require('../commands/atualizar_hierarquia'),
};

// Patentes vêm do banco de dados
function getPatentes() {
  return db.get().patentes;
}

module.exports = (client) => {
  client.on('interactionCreate', async (interaction) => {
    try {

      // ── 0. Slash commands ─────────────────────────────────────────────
      if (interaction.isChatInputCommand()) {
        const cmd = comandos[interaction.commandName];
        if (cmd) return cmd.execute(interaction);
      }

      // ── 1. Botão "SOLICITAR SET" → inicia o fluxo ────────────────────
      if (interaction.isButton() && interaction.customId === 'solicitar_set') {
        return _enviarSelectRecrutador(interaction);
      }

      // ── 2. Select de recrutador → pede a patente ─────────────────────
      if (interaction.isUserSelectMenu() && interaction.customId === 'select_recrutador') {
        const recrutadorId = interaction.values[0];

        const patentes = getPatentes();
        if (!patentes.length) {
          return interaction.update({
            content: '❌ Nenhuma patente cadastrada. Avise a staff.',
            components: [],
          });
        }

        const selectPatente = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`select_patente_${recrutadorId}`)
            .setPlaceholder('Selecione a patente/cargo')
            .addOptions(patentes.map((p) => ({ label: p.nome, value: p.cargo_id })))
        );

        return interaction.update({
          content: '👤 Selecione o membro que realizou seu recrutamento:\n\n🎖️ Agora selecione a patente/cargo:',
          components: [selectPatente],
        });
      }

      // ── 3. Select de patente → abre modal com nome e ID ──────────────
      if (interaction.isStringSelectMenu() && interaction.customId.startsWith('select_patente_')) {
        const recrutadorId = interaction.customId.replace('select_patente_', '');
        const patenteId    = interaction.values[0];

        const modal = new ModalBuilder()
          .setCustomId(`modal_registro_${recrutadorId}|${patenteId}`)
          .setTitle('Formulário de registro');

        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('campo_nome')
              .setLabel('Nome e sobrenome (IG)')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ex: João Silva')
              .setRequired(true)
          ),
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('campo_id')
              .setLabel('Seu ID')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ex: 1454')
              .setRequired(true)
          ),
        );

        return interaction.showModal(modal);
      }

      // ── 4. Modal enviado → envia solicitação para canal de staff ─────
      if (interaction.isModalSubmit() && interaction.customId.startsWith('modal_registro_')) {
        const dados                   = interaction.customId.replace('modal_registro_', '');
        const [recrutadorId, patenteId] = dados.split('|');
        const nome    = interaction.fields.getTextInputValue('campo_nome');
        const id      = interaction.fields.getTextInputValue('campo_id');
        const patente = getPatentes().find((p) => p.cargo_id === patenteId)?.nome ?? 'Desconhecida';
        const membro  = interaction.user;

        const canalSolic =
          interaction.guild.channels.cache.get(process.env.CANAL_SOLICITACOES) ||
          (await interaction.guild.channels.fetch(process.env.CANAL_SOLICITACOES).catch(() => null));

        if (!canalSolic) {
          return interaction.reply({
            content: '❌ Canal de solicitações não configurado. Avise a staff.',
            ephemeral: true,
          });
        }

        const embedSolic = new EmbedBuilder()
          .setColor(0x2b2d31)
          .setTitle('📋 NOVA SOLICITAÇÃO DE SET')
          .addFields(
            { name: '👤 Membro',             value: `<@${membro.id}>`,   inline: false },
            { name: '🎮 Nome',               value: nome,                 inline: false },
            { name: '🪪 Patente solicitada', value: patente,              inline: false },
            { name: '🆔 ID',                 value: id,                   inline: false },
            { name: '🎯 Recrutador',         value: `<@${recrutadorId}>`, inline: false },
          )
          .setFooter({ text: `Solicitante: ${membro.id}` })
          .setTimestamp();

        const botoes = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`aprovar_${membro.id}|${patenteId}`)
            .setLabel('✅ APROVAR')
            .setStyle(ButtonStyle.Success),
          new ButtonBuilder()
            .setCustomId(`recusar_${membro.id}`)
            .setLabel('❌ RECUSAR')
            .setStyle(ButtonStyle.Danger),
        );

        await canalSolic.send({ embeds: [embedSolic], components: [botoes] });

        return interaction.reply({
          content: '✅ Sua solicitação de SET foi enviada! Aguarde a avaliação da staff.',
          ephemeral: true,
        });
      }

      // ── 5. Staff clica em APROVAR ─────────────────────────────────────
      if (interaction.isButton() && interaction.customId.startsWith('aprovar_')) {
        const temCargo = interaction.member.roles.cache.has(process.env.CARGO_STAFF);
        if (!temCargo) {
          return interaction.reply({ content: '❌ Você não tem permissão para aprovar solicitações.', ephemeral: true });
        }

        const [, resto]           = interaction.customId.split('_');
        const [userId, patenteId] = resto.split('|');
        const patente             = getPatentes().find((p) => p.cargo_id === patenteId)?.nome ?? '';
        const prefixo             = getPatentes().find((p) => p.cargo_id === patenteId)?.prefixo ?? '';

        const membroAlvo = await interaction.guild.members.fetch(userId).catch(() => null);

        // Confirma a interação sem gerar nova mensagem
        await interaction.deferUpdate();

        if (patenteId && membroAlvo) {
          await membroAlvo.roles.add(patenteId).catch((err) => {
            console.error('❌ Falha ao dar cargo:', err?.message || err);
          });
        }

        // Muda o apelido para [PATENTE] NOME | ID
        const nomeEmbed    = interaction.message.embeds[0].fields.find(f => f.name.includes('Nome'))?.value ?? membroAlvo?.user.username;
        const idEmbed      = interaction.message.embeds[0].fields.find(f => f.name.includes('ID'))?.value ?? '';
        const recrutadorId = interaction.message.embeds[0].fields.find(f => f.name.includes('Recrutador'))?.value?.replace(/<@|>/g, '') ?? '';
        const novoApelido  = `[${prefixo}] ${nomeEmbed} | ${idEmbed}`;

        if (membroAlvo) {
          await membroAlvo.setNickname(novoApelido).catch((err) => {
            console.error('❌ Falha ao mudar apelido:', err?.message || err);
          });
        }

        // Atualiza a mensagem em um único embed com tudo junto
        const embedFinal = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('📋 NOVA SOLICITAÇÃO DE SET')
          .addFields(
            { name: '👤 Membro',             value: `<@${userId}>`,             inline: false },
            { name: '🎮 Nome',               value: nomeEmbed,                  inline: false },
            { name: '🪪 Patente solicitada', value: patente,                    inline: false },
            { name: '🆔 ID',                 value: idEmbed,                    inline: false },
            { name: '🎯 Recrutador',         value: `<@${recrutadorId}>`,       inline: false },
            { name: '✅ APROVADO',           value: `Por <@${interaction.user.id}>`, inline: false },
            { name: 'Cargo',                 value: `<@&${patenteId}>`,         inline: false },
            { name: 'Apelido',               value: novoApelido,                inline: false },
            { name: 'Solicitante',           value: userId,                     inline: false },
          )
          .setTimestamp();

        await interaction.message.edit({
          embeds: [embedFinal],
          components: [],
        });

        if (membroAlvo) {
          await membroAlvo.send({
            embeds: [
              new EmbedBuilder()
                .setColor(0x57f287)
                .setTitle('✅ Solicitação de SET Aprovada!')
                .setDescription(
                  `Parabéns, ${membroAlvo}! Sua solicitação de SET na **B.O.P.E.** foi **aprovada**.\n\n` +
                  `Você recebeu o cargo de **${patente}**. Bem-vindo(a) à equipe! 🎉`
                )
                .setTimestamp(),
            ],
          }).catch(() => null);
        }

        await _enviarLog(
          interaction,
          `✅ <@${userId}> aprovado para **${patente}** por <@${interaction.user.id}>. DM: ${membroAlvo ? 'DM enviada.' : 'DM falhou (fechada).'}`
        );
      }

      // ── 6. Staff clica em RECUSAR ─────────────────────────────────────
      if (interaction.isButton() && interaction.customId.startsWith('recusar_')) {
        const temCargo = interaction.member.roles.cache.has(process.env.CARGO_STAFF);
        if (!temCargo) {
          return interaction.reply({ content: '❌ Você não tem permissão para recusar solicitações.', ephemeral: true });
        }

        const userId     = interaction.customId.replace('recusar_', '');
        const membroAlvo = await interaction.guild.members.fetch(userId).catch(() => null);

        await _desativarBotoes(interaction, '❌ RECUSADO por ' + interaction.user.tag, 0xed4245);

        if (membroAlvo) {
          await membroAlvo.send({
            embeds: [
              new EmbedBuilder()
                .setColor(0xed4245)
                .setTitle('❌ Solicitação de SET Recusada')
                .setDescription(
                  `${membroAlvo}, sua solicitação de SET na **B.O.P.E.** foi **recusada**.\n\nSe tiver dúvidas, entre em contato com a staff.`
                )
                .setTimestamp(),
            ],
          }).catch(() => null);
        }

        await _enviarLog(
          interaction,
          `❌ <@${userId}> recusado por <@${interaction.user.id}>. DM: ${membroAlvo ? 'DM enviada.' : 'DM falhou (fechada).'}`
        );

        return interaction.reply({
          content: `❌ Solicitação de <@${userId}> recusada.`,
          ephemeral: true,
        });
      }

    } catch (err) {
      console.error('❌ Erro na interaction:', err);
      try {
        if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
          await interaction.reply({ content: '❌ Ocorreu um erro. Tente novamente.', ephemeral: true });
        }
      } catch (_) {}
    }
  });
};

// ── Utilitário: envia o select de recrutador ─────────────────────────────────
async function _enviarSelectRecrutador(interaction) {
  const selectRecrutador = new ActionRowBuilder().addComponents(
    new UserSelectMenuBuilder()
      .setCustomId('select_recrutador')
      .setPlaceholder('Selecione quem recrutou você')
      .setMinValues(1)
      .setMaxValues(1)
  );

  return interaction.reply({
    content: '👤 Selecione o membro que realizou seu recrutamento:',
    components: [selectRecrutador],
    ephemeral: true,
  });
}

// ── Utilitário: envia log no canal de logs ────────────────────────────────────
async function _enviarLog(interaction, mensagem) {
  try {
    const canalId = process.env.CANAL_LOGS;
    if (!canalId) return;

    let canalLogs = interaction.guild.channels.cache.get(canalId);
    if (!canalLogs) {
      canalLogs = await interaction.guild.channels.fetch(canalId).catch(() => null);
    }

    // Se não achou no servidor do interaction, tenta em todos os servidores
    if (!canalLogs) {
      for (const guild of interaction.client.guilds.cache.values()) {
        canalLogs = guild.channels.cache.get(canalId);
        if (!canalLogs) {
          canalLogs = await guild.channels.fetch(canalId).catch(() => null);
        }
        if (canalLogs) break;
      }
    }

    if (!canalLogs) {
      console.warn(`⚠️ Canal de logs ${canalId} não encontrado.`);
      return;
    }

    await canalLogs.send(mensagem).catch((err) => {
      console.error('❌ Falha ao enviar log:', err?.message || err);
    });
  } catch (err) {
    console.error('❌ Erro ao enviar log:', err);
  }
}

// ── Utilitário: desativa botões e atualiza o embed ────────────────────────────
async function _desativarBotoes(interaction, rodape, cor) {
  const embedOriginal = EmbedBuilder.from(interaction.message.embeds[0])
    .setColor(cor)
    .setFooter({ text: rodape });

  const botoesDesativados = new ActionRowBuilder().addComponents(
    interaction.message.components[0].components.map((b) => ButtonBuilder.from(b).setDisabled(true))
  );

  await interaction.message.edit({
    embeds: [embedOriginal],
    components: [botoesDesativados],
  });
}
