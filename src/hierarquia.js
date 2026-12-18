const { EmbedBuilder } = require('discord.js');

const CANAL_HIERARQUIA = '1565761609740189783';

// Estrutura da hierarquia
const HIERARQUIA = [
  {
    secao: '◆ ▬▬ Alto Comando ▬▬ ◆',
    cargos: [
      { nome: '🤵 Secretário da Defesa',  id: '1583355958392786963' },
      { nome: '« DIR.G » • Diretor Geral', id: '1583355958401437817' },
      { nome: '« CMD.G » • Comando Geral', id: '1583355958401437816' },
      { nome: '« SCMD.G » • Sub-Comando Geral', id: '1583355958392786964' },
      { nome: '« SPV.G » • Supervisor Geral',    id: '1583355958392786962' },
      { nome: '« SPV.R » • Supervisor Regional', id: '1583355958392786961' },
    ],
  },
  {
    secao: '◆ ▬▬ Alto Escalão ▬▬ ◆',
    cargos: [
      { nome: '⚔️ Comando F.T.A.',     id: '1583355958392786959' },
      { nome: '⚔️ Sub Comando F.T.A.', id: '1583355958392786958' },
    ],
  },
  {
    secao: '◆ ▬▬ Esquadrão ▬▬ ◆',
    cargos: [
      { nome: '🥋 Major F.T.A.',      id: '1583355958363553872' },
      { nome: '🥈 Sargento 1 F.T.A.', id: '1583403081746612314' },
      { nome: '🥈 Sargento 2 F.T.A.', id: '1583402995192701020' },
      { nome: '🥈 Sargento 3 F.T.A.', id: '1583355958363553867' },
      { nome: '🥉 Cabo F.T.A.',       id: '1583355958363553866' },
      { nome: '🔰 Soldado F.T.A.',    id: '1583355958363553865' },
      { nome: '🔰 Recruta F.T.A.',    id: '1583355958363553864' },
    ],
  },
];

async function gerarHierarquia(guild) {
  // Busca todos os membros do servidor
  await guild.members.fetch();

  const linhas = [`**HIERARQUIA F.T.A.**\n`];

  for (const secao of HIERARQUIA) {
    linhas.push(`<@&${_roleIdDaSecao(secao.secao) ?? ''}> **${secao.secao}**\n`);

    for (const cargo of secao.cargos) {
      const role = guild.roles.cache.get(cargo.id);
      const membros = role
        ? role.members.map((m) => `• <@${m.id}>`).join('\n')
        : null;

      linhas.push(`<@&${cargo.id}> • **${cargo.nome}**`);
      linhas.push(membros && membros.length > 0 ? membros : '• N/A');
      linhas.push('');
    }

    linhas.push('━━━━━━━━━━━━━━━━━━\n');
  }

  linhas.push('*Observação: Quem não estiver presente na hierarquia deverá reagir com o emoji correspondente.*');

  return linhas.join('\n');
}

// Sem cargo de seção com ID separado, retorna null
function _roleIdDaSecao() {
  return null;
}

async function enviarHierarquia(guild, channel) {
  const conteudo = await gerarHierarquia(guild);

  // Divide em chunks de 2000 chars (limite do Discord)
  const chunks = [];
  let atual = '';

  for (const linha of conteudo.split('\n')) {
    if ((atual + '\n' + linha).length > 1990) {
      chunks.push(atual);
      atual = linha;
    } else {
      atual += (atual ? '\n' : '') + linha;
    }
  }
  if (atual) chunks.push(atual);

  for (const chunk of chunks) {
    await channel.send(chunk);
  }
}

module.exports = { enviarHierarquia };
