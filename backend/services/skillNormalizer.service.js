const fs = require('fs');
const { resolveDataPath } = require('../config/dataPaths');

const GRAPH_PATH = resolveDataPath('skills_graph.json');

let aliasesMap = {};
try {
  if (fs.existsSync(GRAPH_PATH)) {
    const raw = JSON.parse(fs.readFileSync(GRAPH_PATH, 'utf-8'));
    aliasesMap = raw.aliases || {};
  }
} catch (e) {
  console.warn('Failed to load skills_graph aliases:', e.message);
}

function normalizeSkill(skill) {
  if (!skill || typeof skill !== 'string') return '';
  const trimmed = skill.trim().toLowerCase();
  if (aliasesMap[trimmed]) {
    return aliasesMap[trimmed];
  }
  // Title case fallback
  return skill.trim().replace(/\w\S*/g, (w) => (w.replace(/^\w/, (c) => c.toUpperCase())));
}

function areSkillsEquivalent(skillA, skillB) {
  if (!skillA || !skillB) return false;
  return normalizeSkill(skillA).toLowerCase() === normalizeSkill(skillB).toLowerCase();
}

module.exports = {
  normalizeSkill,
  areSkillsEquivalent
};
