const db = require('../database');

async function gerarTextoHierarquia(guild) {
  await guild.members.fetch();

  const config   = db.get();
  const linhas   = ['**🛡️ HIERARQUIA F.T.A.**\n'];

  for (const secao of config.hierarquia) {
    linhas.push(`**◆ ▬▬ ${secao.secao} ▬▬ ◆**\n`);

    for (const cargo of secao.cargos) {
      const role    = guild.roles.cache.get(cargo.cargo_id);
      const membros = role?.members.map((m) => `• <@${m.id}>`).join('\n');

      linhas.push(`<@&${cargo.cargo_id}>`);
      linhas.push(membros && membros.length > 0 ? membros : '• N/A');
      linhas.push('');
    }

    linhas.push('━━━━━━━━━━━━━━━━━━\n');
  }

  linhas.push('*Observação: Quem não estiver presente na hierarquia deverá reagir com o emoji correspondente.*');

  return linhas.join('\n');
}

async function publicarHierarquia(guild, client) {
  const config = db.get();

  if (!config.canal_hierarquia) return { ok: false, erro: 'Canal de hierarquia não configurado. Use `/configurar_canais`.' };

  const canal = guild.channels.cache.get(config.canal_hierarquia)
    || await guild.channels.fetch(config.canal_hierarquia).catch(() => null);

  if (!canal) return { ok: false, erro: 'Canal de hierarquia não encontrado.' };

  const texto = await gerarTextoHierarquia(guild);

  // Divide em chunks de 2000 chars
  const chunks = [];
  let atual    = '';
  for (const linha of texto.split('\n')) {
    if ((atual + '\n' + linha).length > 1990) {
      chunks.push(atual);
      atual = linha;
    } else {
      atual += (atual ? '\n' : '') + linha;
    }
  }
  if (atual) chunks.push(atual);

  // Se já existe mensagem salva, tenta editar a primeira e apagar o resto
  if (config.hierarquia_message_id) {
    const msgAntiga = await canal.messages.fetch(config.hierarquia_message_id).catch(() => null);
    if (msgAntiga) {
      await msgAntiga.edit(chunks[0]).catch(() => null);
      // Apaga outras mensagens antigas do bot
      const msgs = await canal.messages.fetch({ limit: 50 });
      for (const m of msgs.values()) {
        if (m.author.id === client.user.id && m.id !== msgAntiga.id) {
          await m.delete().catch(() => null);
        }
      }
      // Envia chunks extras se houver
      for (let i = 1; i < chunks.length; i++) {
        await canal.send(chunks[i]);
      }
      return { ok: true };
    }
  }

  // Primeira vez: apaga mensagens antigas e envia tudo
  const msgs = await canal.messages.fetch({ limit: 50 });
  for (const m of msgs.values()) {
    if (m.author.id === client.user.id) await m.delete().catch(() => null);
  }

  const primeira = await canal.send(chunks[0]);
  db.set('hierarquia_message_id', primeira.id);

  for (let i = 1; i < chunks.length; i++) {
    await canal.send(chunks[i]);
  }

  return { ok: true };
}

module.exports = { publicarHierarquia };
