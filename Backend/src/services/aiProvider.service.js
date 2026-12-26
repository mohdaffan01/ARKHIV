/**
 * Service: Multi-Provider AI Router (Auto-Detect by API Key Prefix)
 * Supports:
 * - Google Gemini     (AIza...)
 * - Groq              (gsk_...)
 * - OpenRouter        (sk-or-...)
 * - Anthropic Claude  (sk-ant-...)
 * - DeepSeek          (sk-<32 hex chars>)
 * - OpenAI            (sk-proj-... / sk-...)
 * - Local Ollama      (ollama / ollama:<model> / http://localhost:11434)
 */

export const PROVIDER_META = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    prefixHint: 'AIza...',
  },
  groq: {
    id: 'groq',
    label: 'Groq',
    prefixHint: 'gsk_...',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    prefixHint: 'sk-or-...',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    prefixHint: 'sk-ant-...',
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    prefixHint: 'sk-... (32 hex)',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    prefixHint: 'sk-proj-... / sk-...',
  },
  ollama: {
    id: 'ollama',
    label: 'Local Ollama',
    prefixHint: 'ollama / ollama:<model>',
  },
};

const DEEPSEEK_KEY_RE = /^sk-[a-f0-9]{32}$/i;
const LOCAL_OLLAMA_URL_RE = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?(?:\/.*)?$/i;

/**
 * Parse a stored Ollama config string ("ollama", "ollama:<model>", or local URL)
 * into safe { baseUrl, model }. Non-loopback URLs are ignored to prevent SSRF.
 */
export const parseOllamaConfig = (rawValue = '') => {
  const trimmed = String(rawValue || '').trim();
  const defaultHost = (process.env.OLLAMA_HOST || 'http://localhost:11434').replace(/\/+$/, '');
  const defaultModel = process.env.OLLAMA_CHAT_MODEL || 'llama3.2';

  if (trimmed.toLowerCase().startsWith('ollama:')) {
    const customModel = trimmed.slice('ollama:'.length).trim();
    return {
      baseUrl: defaultHost,
      model: customModel || defaultModel,
    };
  }

  if (LOCAL_OLLAMA_URL_RE.test(trimmed)) {
    const cleanUrl = trimmed.replace(/\/+$/, '').replace(/\/v1\/chat\/completions$/i, '');
    return {
      baseUrl: cleanUrl,
      model: defaultModel,
    };
  }

  return {
    baseUrl: defaultHost,
    model: defaultModel,
  };
};

/**
 * Auto-detect AI provider from a raw API key prefix/format.
 * Order matters: check specific prefixes before generic "sk-".
 * Returns 'gemini' | 'groq' | 'openrouter' | 'anthropic' | 'deepseek' | 'openai' | 'ollama' | null.
 */
export const detectProviderFromKey = (apiKey) => {
  if (!apiKey || typeof apiKey !== 'string') return null;
  const trimmed = apiKey.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'ollama' || lower.startsWith('ollama:') || LOCAL_OLLAMA_URL_RE.test(trimmed)) {
    return 'ollama';
  }
  if (trimmed.startsWith('gsk_')) return 'groq';
  if (trimmed.startsWith('sk-or-')) return 'openrouter';
  if (trimmed.startsWith('sk-ant-')) return 'anthropic';
  if (trimmed.startsWith('AIza')) return 'gemini';
  if (DEEPSEEK_KEY_RE.test(trimmed)) return 'deepseek';
  if (trimmed.startsWith('sk-proj-') || trimmed.startsWith('sk-svcacct-') || trimmed.startsWith('sk-')) {
    return 'openai';
  }

  return null;
};

/**
 * Get human-readable provider label.
 */
export const getProviderLabel = (provider) => {
  return PROVIDER_META[provider]?.label || 'Unknown Provider';
};

/**
 * Helper: call an OpenAI-compatible chat completions endpoint (Groq / OpenRouter).
 */
const callOpenAICompatible = async ({
  endpoint,
  apiKey,
  models,
  prompt,
  extraHeaders = {},
  providerLabel,
}) => {
  for (const model of models) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          ...extraHeaders,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && typeof text === 'string' && text.trim()) {
          return text.trim();
        }
      } else {
        console.warn(`[AIProvider:${providerLabel}] ${model} HTTP ${response.status}`);
      }
    } catch (err) {
      console.warn(`[AIProvider:${providerLabel}] ${model} error:`, err.message);
    }
  }
  return null;
};

/**
 * Helper: call Google Gemini REST API with model fallback.
 */
const callGeminiModels = async ({ apiKey, models, prompt }) => {
  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && typeof text === 'string' && text.trim()) {
          return text.trim();
        }
      } else {
        console.warn(`[AIProvider:Gemini] ${model} HTTP ${response.status}`);
      }
    } catch (err) {
      console.warn(`[AIProvider:Gemini] ${model} error:`, err.message);
    }
  }
  return null;
};

/**
 * Helper: call Anthropic Messages API (Claude).
 */
const callAnthropicModels = async ({ apiKey, models, prompt }) => {
  for (const model of models) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 4096,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const textBlock = Array.isArray(data?.content)
          ? data.content.find((b) => b?.type === 'text' && typeof b.text === 'string')
          : null;
        if (textBlock?.text?.trim()) {
          return textBlock.text.trim();
        }
      } else {
        console.warn(`[AIProvider:Anthropic] ${model} HTTP ${response.status}`);
      }
    } catch (err) {
      console.warn(`[AIProvider:Anthropic] ${model} error:`, err.message);
    }
  }
  return null;
};

const getModelsForTask = (provider, task, preferredModel = null) => {
  if (provider === 'groq') {
    return [
      preferredModel,
      process.env.GROQ_MODEL,
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
    ].filter(Boolean);
  }

  if (provider === 'openrouter') {
    return [
      preferredModel,
      process.env.OPENROUTER_MODEL,
      'google/gemini-2.0-flash-001',
      'meta-llama/llama-3.3-70b-instruct:free',
      'openai/gpt-4o-mini',
    ].filter(Boolean);
  }

  if (provider === 'anthropic') {
    return [
      preferredModel,
      process.env.ANTHROPIC_MODEL,
      'claude-3-5-sonnet-latest',
      'claude-3-5-haiku-latest',
    ].filter(Boolean);
  }

  if (provider === 'deepseek') {
    return [
      preferredModel,
      process.env.DEEPSEEK_MODEL,
      'deepseek-chat',
    ].filter(Boolean);
  }

  if (provider === 'openai') {
    return [
      preferredModel,
      process.env.OPENAI_MODEL,
      'gpt-4o-mini',
      'gpt-4o',
    ].filter(Boolean);
  }

  if (provider === 'ollama') {
    return [
      preferredModel,
      process.env.OLLAMA_CHAT_MODEL,
      'llama3.2',
      'qwen2.5',
      'mistral',
    ].filter(Boolean);
  }

  // Default: Google Gemini
  if (task === 'flashcards') {
    return [
      preferredModel,
      process.env.MODEL_FLASHCARDS,
      'gemma-4-26b-a4b-it',
      'gemini-3.5-flash-lite',
      'gemini-flash-lite-latest',
    ].filter(Boolean);
  }

  if (task === 'quiz') {
    return [
      preferredModel,
      process.env.MODEL_QUIZ,
      'gemma-4-26b-a4b-it',
      'gemini-3.5-flash-lite',
      'gemini-flash-lite-latest',
    ].filter(Boolean);
  }

  if (task === 'topics') {
    return [
      preferredModel,
      process.env.MODEL_TOPICS,
      process.env.MODEL_SUMMARIZATION,
      'gemini-3.5-flash-lite',
      'gemini-flash-lite-latest',
      'gemini-3.8-flash',
    ].filter(Boolean);
  }

  return [
    preferredModel,
    process.env.MODEL_CHAT,
    process.env.MODEL_SUMMARIZATION,
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.8-flash',
  ].filter(Boolean);
};

/**
 * Generate text using the resolved provider & API key.
 * @param {Object} params
 * @param {'gemini'|'groq'|'openrouter'|'anthropic'|'deepseek'|'openai'} params.provider
 * @param {string} params.apiKey
 * @param {string} params.prompt
 * @param {'chat'|'summary'|'flashcards'|'quiz'|'topics'} [params.task='chat']
 * @param {string|null} [params.preferredModel=null]
 * @returns {Promise<string|null>}
 */
export const generateWithProvider = async ({
  provider = 'gemini',
  apiKey,
  prompt,
  task = 'chat',
  preferredModel = null,
}) => {
  if (!apiKey || !prompt) return null;

  const resolvedProvider = provider || detectProviderFromKey(apiKey) || 'gemini';
  const models = [...new Set(getModelsForTask(resolvedProvider, task, preferredModel))];

  if (resolvedProvider === 'groq') {
    return callOpenAICompatible({
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey,
      models,
      prompt,
      providerLabel: 'Groq',
    });
  }

  if (resolvedProvider === 'openrouter') {
    return callOpenAICompatible({
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey,
      models,
      prompt,
      extraHeaders: {
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
        'X-Title': 'ARKHIV',
      },
      providerLabel: 'OpenRouter',
    });
  }

  if (resolvedProvider === 'anthropic') {
    return callAnthropicModels({ apiKey, models, prompt });
  }

  if (resolvedProvider === 'deepseek') {
    return callOpenAICompatible({
      endpoint: 'https://api.deepseek.com/chat/completions',
      apiKey,
      models,
      prompt,
      providerLabel: 'DeepSeek',
    });
  }

  if (resolvedProvider === 'openai') {
    return callOpenAICompatible({
      endpoint: 'https://api.openai.com/v1/chat/completions',
      apiKey,
      models,
      prompt,
      providerLabel: 'OpenAI',
    });
  }

  if (resolvedProvider === 'ollama') {
    const { baseUrl, model } = parseOllamaConfig(apiKey);
    const ollamaModels = [...new Set([preferredModel, model, ...models].filter(Boolean))];
    return callOpenAICompatible({
      endpoint: `${baseUrl}/v1/chat/completions`,
      apiKey: 'ollama',
      models: ollamaModels,
      prompt,
      providerLabel: 'Ollama',
    });
  }

  return callGeminiModels({ apiKey, models, prompt });
};

export default {
  PROVIDER_META,
  parseOllamaConfig,
  detectProviderFromKey,
  getProviderLabel,
  generateWithProvider,
};
