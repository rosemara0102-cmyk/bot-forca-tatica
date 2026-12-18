const { EmbedBuilder } = require('discord.js');
const { isDev } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'set_permissao',
  async execute(interaction) {
    if (!isDev(interaction.user.id)) {
      return interaction.reply({ content: '❌ Apenas o desenvolvedor pode usar este comando.', ephemeral: true });
    }

    const sub    = interaction.options.getSubcommand();
    const config = db.get();

    if (sub === 'adicionar') {
      const cargo = interaction.options.getRole('cargo');
      if (config.cargos_staff.includes(cargo.id)) {
        return interaction.reply({ content: '⚠️ Cargo já autorizado.', ephemeral: true });
      }
      config.cargos_staff.push(cargo.id);
      db.set('cargos_staff', config.cargos_staff);
      return interaction.reply({ content: `✅ <@&${cargo.id}> agora pode aprovar SETs.`, ephemeral: true });
    }

    if (sub === 'remover') {
      const cargo = interaction.options.getRole('cargo');
      config.cargos_staff = config.cargos_staff.filter((id) => id !== cargo.id);
      db.set('cargos_staff', config.cargos_staff);
      return interaction.reply({ content: `✅ <@&${cargo.id}> removido das permissões.`, ephemeral: true });
    }

    if (sub === 'listar') {
      if (!config.cargos_staff.length) {
        return interaction.reply({ content: '❌ Nenhum cargo autorizado.', ephemeral: true });
      }
      const embed = new EmbedBuilder()
        .setColor(0x2b2d31)
        .setTitle('🔑 Cargos com permissão de aprovar SET')
        .setDescription(config.cargos_staff.map((id) => `• <@&${id}>`).join('\n'));
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },
};
