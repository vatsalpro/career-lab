const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

const os = require('os');
const { resolveDataPath } = require('../config/dataPaths');

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.SERVERLESS);
const CACHE_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'careerlab_llm_cache')
  : path.join(__dirname, '..', 'data', 'llm_cache');
const FALLBACKS_DIR = resolveDataPath('fallbacks');

try {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
} catch (e) {
  // Read-only filesystem safe
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getCacheKey(task, prompt) {
  return crypto.createHash('sha256').update(`${task}::${prompt.trim()}`).digest('hex');
}

function readFromCache(cacheKey) {
  const filePath = path.join(CACHE_DIR, `${cacheKey}.json`);
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (parsed && parsed.__isStaticFallback) return null;
      return parsed;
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

async function postJson(urlStr, headers, bodyObj, timeoutMs = 8000) {
  const res = await fetch(urlStr, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'CareerLab/1.1',
      ...headers
    },
    body: JSON.stringify(bodyObj),
    signal: AbortSignal.timeout(timeoutMs)
  });

  const body = await res.text();
  const headersObj = {};
  res.headers.forEach((v, k) => {
    headersObj[k.toLowerCase()] = v;
  });

  return {
    statusCode: res.status,
    headers: headersObj,
    body
  };
}

async function callWith429Retry(requestFn) {
  const res = await requestFn();
  if (res.statusCode === 429) {
    const retryAfterSec = Math.min(4, Math.max(1, parseInt(res.headers?.['retry-after'] || '1', 10) || 1));
    await sleep(retryAfterSec * 1000);
    return requestFn();
  }
  return res;
}

// 1. Groq Provider (supports openai/gpt-oss-120b, openai/gpt-oss-20b, and qwen/qwen3.8-27b)
async function callGroq(prompt, systemPrompt, tier = 'small') {
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) return null;

  const models = tier === 'large'
    ? ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']
    : ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b'];

  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const headers = { 'Authorization': `Bearer ${apiKey}` };
  let lastStatus = 0;

  for (const model of models) {
    const body = {
      model,
      messages: [
        { role: 'system', content: systemPrompt || 'You are an expert career evaluation engine. Always respond in valid JSON without code fences.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2,
      max_completion_tokens: 2048,
      response_format: { type: 'json_object' }
    };

    const res = await callWith429Retry(() => postJson(url, headers, body, 10000));
    lastStatus = res.statusCode;
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const json = JSON.parse(res.body);
      const content = json.choices?.[0]?.message?.content;
      if (content && content.trim()) return content;
    }
  }
  throw new Error(`Groq error ${lastStatus}`);
}

// 2. Google Gemini Flash Provider (uses active gemini-3.8-flash / gemini-flash-latest models)
async function callGemini(prompt, systemPrompt) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') return null;

  const fullPrompt = `${systemPrompt ? systemPrompt + '\n\n' : ''}USER QUERY:\n${prompt}\n\nIMPORTANT: Return PURE JSON only. No markdown, no commentary.`;
  const body = {
    contents: [{ parts: [{ text: fullPrompt }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json'
    }
  };

  const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];
  let lastStatus = 0;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await callWith429Retry(() => postJson(url, {}, body, 10000));
    lastStatus = res.statusCode;
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const json = JSON.parse(res.body);
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    }
  }
  throw new Error(`Gemini error ${lastStatus}`);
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

  const res = await callWith429Retry(() => postJson(url, headers, body));
  if (res.statusCode >= 200 && res.statusCode < 300) {
    const json = JSON.parse(res.body);
    return json.choices?.[0]?.message?.content;
  }
  throw new Error(`OpenRouter error ${res.statusCode}`);
}

// 4. Local Ollama Provider (only attempted if OLLAMA_ENABLED=true or OLLAMA_MODEL is set, avoiding 3s lag when no local server runs)
async function callOllama(prompt, systemPrompt) {
  if (!process.env.OLLAMA_ENABLED && !process.env.OLLAMA_MODEL) return null;
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  const url = `${baseUrl}/api/generate`;
  const body = {
    model: process.env.OLLAMA_MODEL || 'llama3',
    system: systemPrompt || 'Respond in pure JSON only.',
    prompt,
    stream: false,
    format: 'json'
  };

  try {
    const res = await postJson(url, {}, body, 2500);
    if (res.statusCode === 200) {
      const json = JSON.parse(res.body);
      return json.response;
    }
  } catch (e) {
    return null;
  }
  return null;
}

/**
 * Main generate_json orchestrator with resilient fallback chain and caching.
 * Guarantee: NEVER crashes. If all API keys fail or are absent, returns context-aware fallbackData or prewritten fallback JSON.
 */
async function generateJson({ task, prompt, systemPrompt, schema, tier = 'small', fallbackData = null }) {
  const cacheKey = getCacheKey(task, prompt);
  const cached = readFromCache(cacheKey);
  if (cached) {
    try {
      if (schema && typeof schema.parse === 'function') {
        return schema.parse(cached);
      }
      return cached;
    } catch (e) {
      // recompute
    }
  }

  const providers = [
    { name: 'Groq', fn: (p) => callGroq(p, systemPrompt, tier) },
    { name: 'Gemini', fn: (p) => callGemini(p, systemPrompt) },
    { name: 'OpenRouter', fn: (p) => callOpenRouter(p, systemPrompt) },
    { name: 'Ollama', fn: (p) => callOllama(p, systemPrompt) }
  ];

  for (const provider of providers) {
    try {
      let rawOutput = await provider.fn(prompt);
      if (!rawOutput || !rawOutput.trim()) continue;

      try {
        const validated = parseAndValidate(rawOutput, schema);
        writeToCache(cacheKey, validated);
        return validated;
      } catch (valErr) {
        // Retry once with strict JSON reminder per spec
        const retryOutput = await provider.fn(`${prompt}\n\nSTRICT REQUIREMENT: Return valid JSON matching the requested keys only.`);
        if (retryOutput && retryOutput.trim()) {
          const validatedRetry = parseAndValidate(retryOutput, schema);
          writeToCache(cacheKey, validatedRetry);
          return validatedRetry;
        }
      }
    } catch (err) {
      console.warn(`[LLM Layer] Provider ${provider.name} failed for task "${task}":`, err.message);
    }
  }

  if (fallbackData) {
    return typeof fallbackData === 'function' ? fallbackData() : fallbackData;
  }

  return getPrewrittenFallback(task);
}

/**
 * Multi-turn conversational Markdown generator for Lumi Chat Coach.
 * Uses pure text/markdown mode (avoiding brittle JSON-escaped markdown failures)
 * across Groq (70b -> 8b) -> Gemini Flash -> OpenRouter -> Ollama.
 */
async function generateChatMarkdown({ messages = [], systemPrompt = '' }) {
  const cleanMessages = messages
    .filter(m => m && typeof m.text === 'string' && m.text.trim())
    .slice(-8)
    .map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text.trim()
    }));

  if (cleanMessages.length === 0) return null;

  // 1. Groq (openai/gpt-oss-120b -> openai/gpt-oss-20b -> qwen/qwen3.8-27b)
  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  if (groqKey) {
    for (const model of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b']) {
      try {
        const res = await callWith429Retry(() =>
          postJson(
            'https://api.groq.com/openai/v1/chat/completions',
            { Authorization: `Bearer ${groqKey}` },
            {
              model,
              messages: [
                { role: 'system', content: systemPrompt },
                ...cleanMessages
              ],
              temperature: 0.45,
              max_completion_tokens: 2048
            },
            12000
          )
        );
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const json = JSON.parse(res.body);
          const content = json.choices?.[0]?.message?.content;
          if (content && content.trim()) {
            return { reply: content.trim(), provider: `Groq (${model})` };
          }
        }
      } catch (err) {
        console.warn(`[LLM Chat] Groq ${model} error:`, err.message);
      }
    }
  }

  // 2. Google Gemini Flash (gemini-3.5-flash-lite -> gemini-3.8-flash -> gemini-flash-latest)
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey && geminiKey !== 'your_gemini_api_key_here') {
    const transcript = cleanMessages
      .map(m => `${m.role === 'user' ? 'Student' : 'Lumi'}: ${m.content}`)
      .join('\n\n');
    const body = {
      contents: [{ parts: [{ text: `${systemPrompt}\n\nConversation:\n${transcript}\n\nLumi:` }] }],
      generationConfig: { temperature: 0.45, maxOutputTokens: 1500 }
    };

    for (const model of ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest']) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      try {
        const res = await callWith429Retry(() => postJson(url, {}, body, 12000));
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const json = JSON.parse(res.body);
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text && text.trim()) {
            return { reply: text.trim(), provider: `Gemini (${model})` };
          }
        }
      } catch (err) {
        console.warn(`[LLM Chat] Gemini ${model} error:`, err.message);
      }
    }
  }

  // 3. OpenRouter Free
  const orKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (orKey) {
    try {
      const res = await callWith429Retry(() =>
        postJson(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            Authorization: `Bearer ${orKey}`,
            'HTTP-Referer': 'https://careerlab.local',
            'X-Title': 'CareerLab'
          },
          {
            model: 'meta-llama/llama-3.3-70b-instruct:free',
            messages: [{ role: 'system', content: systemPrompt }, ...cleanMessages],
            temperature: 0.45
          },
          7000
        )
      );
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const json = JSON.parse(res.body);
        const content = json.choices?.[0]?.message?.content;
        if (content && content.trim()) {
          return { reply: content.trim(), provider: 'OpenRouter' };
        }
      }
    } catch (err) {
      console.warn('[LLM Chat] OpenRouter error:', err.message);
    }
  }

  return null;
}

module.exports = {
  generateJson,
  generateChatMarkdown,
  stripMarkdownCodeFences,
  parseAndValidate,
  getCacheKey
};
