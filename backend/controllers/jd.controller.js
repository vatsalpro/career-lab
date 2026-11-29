const fs = require('fs');
const { resolveDataPath } = require('../config/dataPaths');

const ROLES_FILE = resolveDataPath('roles.json');

function getRoles() {
  try {
    if (fs.existsSync(ROLES_FILE)) {
      return JSON.parse(fs.readFileSync(ROLES_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Failed to read roles.json:', e);
  }
  return [];
}

exports.getPredefinedRoles = (req, res) => {
  const roles = getRoles();
  return res.json({
    success: true,
    roles
  });
};

exports.getRoleById = (req, res) => {
  const { id } = req.params;
  const roles = getRoles();
  const role = roles.find(r => r.id === id);
  if (!role) {
    return res.status(404).json({ success: false, message: 'Role not found' });
  }
  return res.json({ success: true, role });
};
