const { EmbedBuilder } = require('discord.js');
const { isStaff } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'listar_patentes',
  async execute(interaction) {
    if (!isStaff(interaction.member)) {
      return interaction.reply({ content: '❌ Sem permissão.', ephemeral: true });
    }

    const config = db.get();

    if (!config.patentes.length) {
      return interaction.reply({ content: '❌ Nenhuma patente cadastrada.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle('🎖️ Patentes Cadastradas')
      .setDescription(
        config.patentes.map((p, i) =>
          `**${i + 1}.** ${p.nome}\nCargo: <@&${p.cargo_id}> | Prefixo: \`${p.prefixo}\``
        ).join('\n\n')
      );

    return interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
