const fs = require('fs');
const { resolveDataPath } = require('../config/dataPaths');
const { normalizeSkill, areSkillsEquivalent } = require('./skillNormalizer.service');

const GRAPH_PATH = resolveDataPath('skills_graph.json');

let defaultDependencies = {};
try {
  if (fs.existsSync(GRAPH_PATH)) {
    const raw = JSON.parse(fs.readFileSync(GRAPH_PATH, 'utf-8'));
    defaultDependencies = raw.dependencies || {};
  }
} catch (e) {
  console.warn('Failed to load skills_graph dependencies:', e.message);
}

/**
 * Detects circular dependencies via DFS
 */
function hasCycleDFS(node, graph, visited, recursionStack) {
  visited.add(node);
  recursionStack.add(node);

  const neighbors = graph.get(node) || [];
  for (const neighbor of neighbors) {
    if (!visited.has(neighbor)) {
      if (hasCycleDFS(neighbor, graph, visited, recursionStack)) return true;
    } else if (recursionStack.has(neighbor)) {
      return true;
    }
  }

  recursionStack.delete(node);
  return false;
}

function detectCircularDependencies(dependencies = defaultDependencies) {
  const graph = new Map();
  for (const [skill, prereqs] of Object.entries(dependencies)) {
    const canonical = normalizeSkill(skill);
    const canonicalPrereqs = (prereqs || []).map(p => normalizeSkill(p));
    graph.set(canonical, canonicalPrereqs);
  }

  const visited = new Set();
  const recursionStack = new Set();
  const cycleNodes = [];

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      if (hasCycleDFS(node, graph, visited, recursionStack)) {
        cycleNodes.push(node);
      }
    }
  }

  return {
    hasCycle: cycleNodes.length > 0,
    cycleNodes
  };
}

/**
 * Resolves skill dependencies and returns a logically sequenced array using Kahn's algorithm
 * with priority weighting.
 */
function resolveSkillDependencies(skillsToLearn = [], customDependencies = defaultDependencies, skillWeights = new Map()) {
  if (!skillsToLearn || skillsToLearn.length <= 1) {
    return skillsToLearn || [];
  }

  const normalizedInputs = Array.from(
    new Set(skillsToLearn.map(s => normalizeSkill(s)).filter(Boolean))
  );

  const inDegree = new Map();
  const adjList = new Map();

  for (const skill of normalizedInputs) {
    inDegree.set(skill, 0);
    adjList.set(skill, []);
  }

  for (const skill of normalizedInputs) {
    let prereqs = [];
    for (const [depKey, depPrereqs] of Object.entries(customDependencies)) {
      if (areSkillsEquivalent(depKey, skill)) {
        prereqs = depPrereqs;
        break;
      }
    }

    for (const p of prereqs) {
      const matchingInput = normalizedInputs.find(inputSkill => areSkillsEquivalent(inputSkill, p));
      if (matchingInput && matchingInput !== skill) {
        adjList.get(matchingInput).push(skill);
        inDegree.set(skill, (inDegree.get(skill) || 0) + 1);
      }
    }
  }

  const getWeight = (s) => {
    if (skillWeights instanceof Map) {
      return skillWeights.get(s) || skillWeights.get(s.toLowerCase()) || 0;
    }
    return (skillWeights && skillWeights[s]) || 0;
  };

  let queue = [];
  for (const [skill, degree] of inDegree.entries()) {
    if (degree === 0) queue.push(skill);
  }
  queue.sort((a, b) => getWeight(b) - getWeight(a));

  const sorted = [];
  while (queue.length > 0) {
    const current = queue.shift();
    sorted.push(current);

    const dependents = adjList.get(current) || [];
    for (const dep of dependents) {
      const newDegree = inDegree.get(dep) - 1;
      inDegree.set(dep, newDegree);
      if (newDegree === 0) {
        queue.push(dep);
      }
    }
    queue.sort((a, b) => getWeight(b) - getWeight(a));
  }

  // If cycle remains, gracefully append remaining skills
  for (const skill of normalizedInputs) {
    if (!sorted.includes(skill)) {
      sorted.push(skill);
    }
  }

  return sorted;
}

module.exports = {
  detectCircularDependencies,
  resolveSkillDependencies
};
