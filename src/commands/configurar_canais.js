const { isDev } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'configurar_canais',
  async execute(interaction) {
    if (!isDev(interaction.user.id)) {
      return interaction.reply({ content: '❌ Apenas o desenvolvedor pode usar este comando.', ephemeral: true });
    }

    const tipo  = interaction.options.getString('tipo');
    const canal = interaction.options.getChannel('canal');

    const mapa = {
      solicitacoes:  'canal_solicitacoes',
      logs:          'canal_logs',
      boas_vindas:   'canal_boas_vindas',
      hierarquia:    'canal_hierarquia',
    };

    const chave = mapa[tipo];
    if (!chave) return interaction.reply({ content: '❌ Tipo inválido.', ephemeral: true });

    db.set(chave, canal.id);

    return interaction.reply({
      content: `✅ Canal de **${tipo}** configurado para <#${canal.id}>`,
      ephemeral: true,
    });
  },
};
