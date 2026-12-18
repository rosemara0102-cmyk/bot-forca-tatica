const { isDev } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'configurar_cargo',
  async execute(interaction) {
    if (!isDev(interaction.user.id)) {
      return interaction.reply({ content: '❌ Apenas o desenvolvedor pode usar este comando.', ephemeral: true });
    }

    const nome    = interaction.options.getString('nome');
    const cargo   = interaction.options.getRole('cargo');
    const prefixo = interaction.options.getString('prefixo');

    const config = db.get();

    const existe = config.patentes.findIndex((p) => p.cargo_id === cargo.id);
    if (existe !== -1) {
      config.patentes[existe] = { nome, cargo_id: cargo.id, prefixo };
    } else {
      config.patentes.push({ nome, cargo_id: cargo.id, prefixo });
    }

    db.set('patentes', config.patentes);

    return interaction.reply({
      content: `✅ Patente **${nome}** cadastrada!\nCargo: <@&${cargo.id}>\nPrefixo: \`${prefixo}\``,
      ephemeral: true,
    });
  },
};
