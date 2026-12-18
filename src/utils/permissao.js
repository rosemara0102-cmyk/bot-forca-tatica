const DEV_ID = '1506415593434124317';

const db = require('../database');

function isDev(userId) {
  return userId === DEV_ID;
}

function isStaff(member) {
  if (isDev(member.user.id)) return true;
  const config = db.get();
  return config.cargos_staff.some((id) => member.roles.cache.has(id));
}

module.exports = { isDev, isStaff, DEV_ID };
