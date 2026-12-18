const { isStaff } = require('../utils/permissao');
const { publicarHierarquia } = require('../utils/hierarquia');

module.exports = {
  name: 'atualizar_hierarquia',
  async execute(interaction) {
    if (!isStaff(interaction.member)) {
      return interaction.reply({ content: '❌ Sem permissão.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const result = await publicarHierarquia(interaction.guild, interaction.client);

    if (!result.ok) {
      return interaction.editReply({ content: `❌ ${result.erro}` });
    }

    return interaction.editReply({ content: '✅ Hierarquia atualizada!' });
  },
};
