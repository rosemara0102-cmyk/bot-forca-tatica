const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'config.json');

const DEFAULT = {
  canal_solicitacoes: null,
  canal_logs: null,
  canal_boas_vindas: null,
  canal_hierarquia: null,
  hierarquia_message_id: null,
  cargos_staff: [],
  patentes: [],         // { nome, cargo_id, prefixo }
  hierarquia: [],       // { secao, cargos: [{ nome, cargo_id }] }
};

function carregar() {
  try {
    if (!fs.existsSync(path.dirname(DB_PATH))) {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT, null, 2));
      return { ...DEFAULT };
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    return { ...DEFAULT };
  }
}

function salvar(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function get() {
  return carregar();
}

function set(chave, valor) {
  const db = carregar();
  db[chave] = valor;
  salvar(db);
}

module.exports = { get, set };
