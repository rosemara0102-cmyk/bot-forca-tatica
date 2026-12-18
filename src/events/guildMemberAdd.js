const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

module.exports = (client) => {
  client.on('guildMemberAdd', async (member) => {
    try {
      const canalId = process.env.CANAL_BOAS_VINDAS;
      if (!canalId) {
        console.warn('⚠️ Boas-vindas: CANAL_BOAS_VINDAS não configurado.');
        return;
      }

      const canalBoasVindas =
        member.guild.channels.cache.get(canalId) ||
        (await member.guild.channels.fetch(canalId).catch(() => null));

      if (!canalBoasVindas) {
        console.warn(`⚠️ Boas-vindas: canal ${canalId} não encontrado no servidor ${member.guild.id}.`);
        return;
      }

      // Dá o cargo padrão ao membro ao entrar
      await member.roles.add('1583355958208364737').catch((err) => {
        console.error('❌ Falha ao dar cargo padrão:', err?.message || err);
      });

      const embed = new EmbedBuilder()
        .setColor(0x2b2d31)
        .setTitle('🎖️ Boas-vindas | FORÇA TÁTICA')
        .setDescription(
          `${member}, seja bem-vindo(a) à **FORÇA TÁTICA**!\n\n` +
          `Estamos felizes em receber você em nossa corporação. Aqui prezamos pela disciplina, respeito e trabalho em equipe.\n\n` +
          `Deseja fazer parte da equipe? Clique no botão abaixo para iniciar sua solicitação de SET.`
        )
        .setThumbnail(member.guild.iconURL({ dynamic: true }))
        .setTimestamp();

      const botao = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('solicitar_set')
          .setLabel('📋 SOLICITAR SET')
          .setStyle(ButtonStyle.Secondary)
      );

      await canalBoasVindas.send({ embeds: [embed], components: [botao] });
      console.log(`✅ Boas-vindas enviada para ${member.user.tag} em #${canalBoasVindas.name}.`);
    } catch (err) {
      console.error('❌ Erro ao enviar boas-vindas:', err);
    }
  });
};