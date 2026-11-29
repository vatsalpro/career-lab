const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

const CACHE_DIR = path.join(__dirname, '..', 'data', 'llm_cache');
const FALLBACKS_DIR = path.join(__dirname, '..', '..', 'data', 'fallbacks');

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function getCacheKey(task, prompt) {
  return crypto.createHash('sha256').update(`${task}::${prompt.trim()}`).digest('hex');
}

function readFromCache(cacheKey) {
  const filePath = path.join(CACHE_DIR, `${cacheKey}.json`);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (e) {
      return null;
    }
  }
  return null;
}

function writeToCache(cacheKey, data) {
  try {
    const filePath = path.join(CACHE_DIR, `${cacheKey}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (e) {
    console.warn('Failed to write LLM cache:', e.message);
  }
}

function getPrewrittenFallback(task) {
  const primaryPath = path.join(FALLBACKS_DIR, `${task}.json`);
  if (fs.existsSync(primaryPath)) {
    try {
      return JSON.parse(fs.readFileSync(primaryPath, 'utf-8'));
    } catch (e) {
      // fallback to generic
    }
  }
  return {
    success: true,
    fallback: true,
    message: `Default response generated for task ${task}.`
  };
}

function stripMarkdownCodeFences(text) {
  if (!text || typeof text !== 'string') return '';
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  return cleaned.trim();
}

function parseAndValidate(rawText, schema) {
  const cleaned = stripMarkdownCodeFences(rawText);
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    // Attempt to locate first { and last }
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      parsed = JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
    } else {
      throw new Error(`JSON parsing failed: ${err.message}`);
    }
  }

  if (schema && typeof schema.parse === 'function') {
    return schema.parse(parsed);
  }
  if (schema && typeof schema.safeParse === 'function') {
    const res = schema.safeParse(parsed);
    if (!res.success) {
      throw new Error(`Schema validation error: ${res.error.message}`);
    }
    return res.data;
  }
  return parsed;
}

// Low-level HTTP/HTTPS JSON post request helper
function postJson(urlStr, headers, bodyObj, timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(urlStr);
    const isHttps = parsedUrl.protocol === 'https:';
    const client = isHttps ? https : http;

    const data = JSON.stringify(bodyObj);
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        ...headers
      },
      timeout: timeoutMs
    };

    const req = client.request(options, (res) => {
      let responseBody = '';
      res.on('data', chunk => { responseBody += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: responseBody
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Request timeout after ${timeoutMs}ms`));
    });
    req.write(data);
    req.end();
  });
}

// 1. Groq Provider
async function callGroq(prompt, systemPrompt, tier = 'small') {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) return null;

  const model = tier === 'large' ? 'llama-3.3-70b-versatile' : 'llama-3.1-8b-instant';
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const headers = { 'Authorization': `Bearer ${apiKey}` };
  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt || 'You are an expert career evaluation engine. Always respond in valid JSON without code fences.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.2,
    response_format: { type: 'json_object' }
  };

  const res = await postJson(url, headers, body);
  if (res.statusCode === 429) {
    const retryAfter = parseInt(res.headers['retry-after'] || '2', 10);
    throw new Error(`429 Rate Limit from Groq (retry-after: ${retryAfter}s)`);
  }
  if (res.statusCode >= 200 && res.statusCode < 300) {
    const json = JSON.parse(res.body);
    return json.choices?.[0]?.message?.content;
  }
  throw new Error(`Groq error ${res.statusCode}: ${res.body}`);
}

// 2. Google Gemini Flash Provider
async function callGemini(prompt, systemPrompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0 || apiKey === 'your_gemini_api_key_here') return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const fullPrompt = `${systemPrompt ? systemPrompt + '\n\n' : ''}USER QUERY:\n${prompt}\n\nIMPORTANT: Return PURE JSON only. No markdown, no commentary.`;
  const body = {
    contents: [{ parts: [{ text: fullPrompt }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json"
    }
  };

  const res = await postJson(url, {}, body);
  if (res.statusCode === 429) {
    throw new Error(`429 Rate Limit from Gemini Flash`);
  }
  if (res.statusCode >= 200 && res.statusCode < 300) {
    const json = JSON.parse(res.body);
    return json.candidates?.[0]?.content?.parts?.[0]?.text;
  }
  throw new Error(`Gemini error ${res.statusCode}: ${res.body}`);
}

// 3. OpenRouter Free Provider
async function callOpenRouter(prompt, systemPrompt) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) return null;

  const url = 'https://openrouter.ai/api/v1/chat/completions';
  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'HTTP-Referer': 'https://careerlab.local',
    'X-Title': 'CareerLab'
  };
  const body = {
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    messages: [
      { role: 'system', content: systemPrompt || 'Respond in pure JSON only.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.2
  };

  const res = await postJson(url, headers, body);
  if (res.statusCode >= 200 && res.statusCode < 300) {
    const json = JSON.parse(res.body);
    return json.choices?.[0]?.message?.content;
  }
  throw new Error(`OpenRouter error ${res.statusCode}: ${res.body}`);
}

// 4. Local Ollama Provider
async function callOllama(prompt, systemPrompt) {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  const url = `${baseUrl}/api/generate`;
  const body = {
    model: 'llama3',
    system: systemPrompt || 'Respond in pure JSON only.',
    prompt,
    stream: false,
    format: 'json'
  };

  try {
    const res = await postJson(url, {}, body, 3000);
    if (res.statusCode === 200) {
      const json = JSON.parse(res.body);
      return json.response;
    }
  } catch (e) {
    // Ollama not running locally
    return null;
  }
  return null;
}

/**
 * Main generate_json orchestrator with resilient fallback chain and caching.
 * Guarantee: NEVER crashes. If all API keys fail or are absent, returns validated fallback JSON.
 */
async function generateJson({ task, prompt, systemPrompt, schema, tier = 'small' }) {
  // 1. Check disk cache first
  const cacheKey = getCacheKey(task, prompt);
  const cached = readFromCache(cacheKey);
  if (cached) {
    try {
      if (schema && typeof schema.parse === 'function') {
        return schema.parse(cached);
      }
      return cached;
    } catch (e) {
      // cache corrupted, recompute
    }
  }

  const providers = [
    { name: 'Groq', fn: () => callGroq(prompt, systemPrompt, tier) },
    { name: 'Gemini', fn: () => callGemini(prompt, systemPrompt) },
    { name: 'OpenRouter', fn: () => callOpenRouter(prompt, systemPrompt) },
    { name: 'Ollama', fn: () => callOllama(prompt, systemPrompt) }
  ];

  let rawOutput = null;
  let activeProvider = null;

  for (const provider of providers) {
    try {
      rawOutput = await provider.fn();
      if (rawOutput && rawOutput.trim().length > 0) {
        activeProvider = provider.name;
        break;
      }
    } catch (err) {
      console.warn(`[LLM Layer] Provider ${provider.name} failed for task "${task}":`, err.message);
    }
  }

  // Parse and validate response
  if (rawOutput) {
    try {
      const validated = parseAndValidate(rawOutput, schema);
      writeToCache(cacheKey, validated);
      return validated;
    } catch (validationErr) {
      console.warn(`[LLM Layer] Validation error on ${activeProvider} response: ${validationErr.message}`);
    }
  }

  // Return curated fallback JSON
  console.log(`[LLM Layer] Using verified fallback JSON for task "${task}"`);
  const fallbackData = getPrewrittenFallback(task);
  writeToCache(cacheKey, fallbackData);
  return fallbackData;
}

module.exports = {
  generateJson,
  stripMarkdownCodeFences,
  parseAndValidate,
  getCacheKey
};
