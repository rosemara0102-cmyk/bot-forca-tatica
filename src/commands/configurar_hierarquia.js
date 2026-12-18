const { isDev } = require('../utils/permissao');
const db = require('../database');

module.exports = {
  name: 'configurar_hierarquia',
  async execute(interaction) {
    if (!isDev(interaction.user.id)) {
      return interaction.reply({ content: '❌ Apenas o desenvolvedor pode usar este comando.', ephemeral: true });
    }

    const acao  = interaction.options.getString('acao');
    const secao = interaction.options.getString('secao');
    const cargo = interaction.options.getRole('cargo');
    const nome  = interaction.options.getString('nome');

    const config = db.get();

    if (acao === 'criar_secao') {
      const existe = config.hierarquia.find((s) => s.secao === secao);
      if (existe) return interaction.reply({ content: '⚠️ Seção já existe.', ephemeral: true });
      config.hierarquia.push({ secao, cargos: [] });
      db.set('hierarquia', config.hierarquia);
      return interaction.reply({ content: `✅ Seção **${secao}** criada.`, ephemeral: true });
    }

    if (acao === 'adicionar_cargo') {
      const s = config.hierarquia.find((s) => s.secao === secao);
      if (!s) return interaction.reply({ content: '❌ Seção não encontrada.', ephemeral: true });
      if (s.cargos.find((c) => c.cargo_id === cargo.id)) {
        return interaction.reply({ content: '⚠️ Cargo já está nessa seção.', ephemeral: true });
      }
      s.cargos.push({ nome: nome || cargo.name, cargo_id: cargo.id });
      db.set('hierarquia', config.hierarquia);
      return interaction.reply({ content: `✅ <@&${cargo.id}> adicionado à seção **${secao}**.`, ephemeral: true });
    }

    if (acao === 'remover_cargo') {
      const s = config.hierarquia.find((s) => s.secao === secao);
      if (!s) return interaction.reply({ content: '❌ Seção não encontrada.', ephemeral: true });
      s.cargos = s.cargos.filter((c) => c.cargo_id !== cargo.id);
      db.set('hierarquia', config.hierarquia);
      return interaction.reply({ content: `✅ <@&${cargo.id}> removido da seção **${secao}**.`, ephemeral: true });
    }

    if (acao === 'remover_secao') {
      config.hierarquia = config.hierarquia.filter((s) => s.secao !== secao);
      db.set('hierarquia', config.hierarquia);
      return interaction.reply({ content: `✅ Seção **${secao}** removida.`, ephemeral: true });
    }

    if (acao === 'listar') {
      if (!config.hierarquia.length) {
        return interaction.reply({ content: '❌ Nenhuma seção cadastrada.', ephemeral: true });
      }
      const texto = config.hierarquia.map((s) =>
        `**${s.secao}**\n${s.cargos.map((c) => `• <@&${c.cargo_id}>`).join('\n') || '• Vazio'}`
      ).join('\n\n');
      return interaction.reply({ content: texto, ephemeral: true });
    }
  },
};
