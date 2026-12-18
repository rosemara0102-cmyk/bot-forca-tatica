const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { isStaff } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'painel',
  async execute(interaction) {
    if (!isStaff(interaction.member)) {
      return interaction.reply({ content: '❌ Sem permissão.', ephemeral: true });
    }

    const config = db.get();
    const canal  = config.canal_solicitacoes
      ? interaction.guild.channels.cache.get(config.canal_solicitacoes)
      : interaction.channel;

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle('🗂️ | Solicite **SEU SET**')
      .setDescription(
        'É obrigatório fornecer dados verdadeiros. O preenchimento é de responsabilidade do solicitante. ' +
        'Confira todas as informações antes de enviar sua solicitação.'
      )
      .setFooter({ text: 'F.T.A. • SISTEMA DE REGISTRO' });

    const botao = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('solicitar_set')
        .setLabel('🗂️ | CLIQUE AQUI')
        .setStyle(ButtonStyle.Secondary)
    );

    await (canal || interaction.channel).send({ embeds: [embed], components: [botao] });
    return interaction.reply({ content: '✅ Painel enviado!', ephemeral: true });
  },
};
