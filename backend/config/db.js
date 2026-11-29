const fs = require('fs');
const path = require('path');
const os = require('os');

const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.NETLIFY ||
  process.env.SERVERLESS
);

const BUNDLED_DATA_DIR = path.join(__dirname, '..', 'data');
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, 'db.json');

const DATA_DIR = process.env.DATA_DIR || (IS_SERVERLESS ? path.join(os.tmpdir(), 'careerlab_data') : BUNDLED_DATA_DIR);
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, 'db.json');

const defaultDbStructure = {
  users: [],
  profiles: [],
  trialAttempts: [],
  skillModels: [],
  fitMaps: [],
  analyses: [],
  roadmaps: [],
  progress: [],
  llmCache: []
};

function ensureInitialized(targetFile) {
  try {
    const dir = path.dirname(targetFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(targetFile)) {
      if (IS_SERVERLESS && fs.existsSync(BUNDLED_DB_FILE)) {
        fs.copyFileSync(BUNDLED_DB_FILE, targetFile);
      } else {
        fs.writeFileSync(targetFile, JSON.stringify(defaultDbStructure, null, 2));
      }
    }
    return true;
  } catch (err) {
    console.warn('[DB] Filesystem init fallback to memory:', err.message);
    return false;
  }
}

ensureInitialized(DB_FILE);

class JsonDatabase {
  constructor(filePath = DB_FILE) {
    this.filePath = filePath;
    this.memoryFallback = null;
  }

  _cloneDefault() {
    const copy = {};
    for (const k of Object.keys(defaultDbStructure)) {
      copy[k] = [];
    }
    return copy;
  }

  read() {
    if (this.memoryFallback) {
      return this.memoryFallback;
    }
    try {
      if (!fs.existsSync(this.filePath)) {
        const ok = ensureInitialized(this.filePath);
        if (!ok) {
          if (fs.existsSync(BUNDLED_DB_FILE)) {
            this.memoryFallback = JSON.parse(fs.readFileSync(BUNDLED_DB_FILE, 'utf-8'));
          } else {
            this.memoryFallback = this._cloneDefault();
          }
          return this.memoryFallback;
        }
      }
      const content = fs.readFileSync(this.filePath, 'utf-8');
      const parsed = JSON.parse(content);
      for (const col of Object.keys(defaultDbStructure)) {
        if (!parsed[col]) parsed[col] = [];
      }
      return parsed;
    } catch (err) {
      console.warn('Error reading JSON DB, using memory store:', err.message);
      if (!this.memoryFallback) {
        this.memoryFallback = this._cloneDefault();
      }
      return this.memoryFallback;
    }
  }

  write(data) {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
      this.memoryFallback = null;
      return true;
    } catch (err) {
      this.memoryFallback = data;
      return true;
    }
  }

  find(collectionName, query = {}) {
    const db = this.read();
    const list = db[collectionName] || [];
    return list.filter(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
  }

  findOne(collectionName, query = {}) {
    const db = this.read();
    const list = db[collectionName] || [];
    return list.find(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    }) || null;
  }

  insert(collectionName, record) {
    const db = this.read();
    if (!db[collectionName]) db[collectionName] = [];

    if (!record.id) {
      record.id = 'id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    }
    record.createdAt = record.createdAt || new Date().toISOString();
    record.updatedAt = new Date().toISOString();

    db[collectionName].push(record);
    this.write(db);
    return record;
  }

  update(collectionName, query, updates) {
    const db = this.read();
    const list = db[collectionName] || [];
    const index = list.findIndex(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });

    if (index === -1) return null;

    list[index] = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    db[collectionName] = list;
    this.write(db);
    return list[index];
  }

  upsert(collectionName, query, data) {
    const existing = this.findOne(collectionName, query);
    if (existing) {
      return this.update(collectionName, query, data);
    }
    return this.insert(collectionName, { ...query, ...data });
  }

  remove(collectionName, query) {
    const db = this.read();
    const list = db[collectionName] || [];
    db[collectionName] = list.filter(item => {
      return !Object.keys(query).every(key => item[key] === query[key]);
    });
    this.write(db);
    return true;
  }
}

const dbInstance = new JsonDatabase();

module.exports = {
  db: dbInstance,
  JsonDatabase,
  defaultDbStructure,
  IS_SERVERLESS
};
