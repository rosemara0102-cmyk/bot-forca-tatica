const { isDev } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'remover_patente',
  async execute(interaction) {
    if (!isDev(interaction.user.id)) {
      return interaction.reply({ content: '❌ Apenas o desenvolvedor pode usar este comando.', ephemeral: true });
    }

    const cargo  = interaction.options.getRole('cargo');
    const config = db.get();

    const antes = config.patentes.length;
    config.patentes = config.patentes.filter((p) => p.cargo_id !== cargo.id);

    if (config.patentes.length === antes) {
      return interaction.reply({ content: '❌ Patente não encontrada.', ephemeral: true });
    }

    db.set('patentes', config.patentes);
    return interaction.reply({ content: `✅ Patente do cargo <@&${cargo.id}> removida.`, ephemeral: true });
  },
};
