const fs = require('fs');
const path = require('path');

/**
 * Resolve curated catalog/fallback paths inside backend/data first
 * (self-contained for Vercel multi-service `root: "backend"`), falling
 * back to repo-root `data/` when present in local monorepo checkouts.
 */
function resolveDataPath(...segments) {
  const backendLocalPath = path.join(__dirname, '..', 'data', ...segments);
  if (fs.existsSync(backendLocalPath)) {
    return backendLocalPath;
  }
  return path.join(__dirname, '..', '..', 'data', ...segments);
}

module.exports = { resolveDataPath };
