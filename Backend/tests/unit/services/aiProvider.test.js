import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  detectProviderFromKey,
  getProviderLabel,
  parseOllamaConfig,
  generateWithProvider,
} from '../../../src/services/aiProvider.service.js';

describe('Service: aiProvider', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('auto-detects all supported providers from key prefix/format', () => {
    expect(detectProviderFromKey('gsk_1234567890abcdefghij')).toBe('groq');
    expect(detectProviderFromKey('sk-or-v1-1234567890abcdef')).toBe('openrouter');
    expect(detectProviderFromKey('sk-ant-api03-1234567890abcdef')).toBe('anthropic');
    expect(detectProviderFromKey('AIzaSyTestKey1234567890abcdef')).toBe('gemini');
    expect(detectProviderFromKey('sk-1234567890abcdef1234567890abcdef')).toBe('deepseek');
    expect(detectProviderFromKey('sk-proj-1234567890abcdefghij')).toBe('openai');
    expect(detectProviderFromKey('sk-legacyopenai1234567890')).toBe('openai');
    expect(detectProviderFromKey('ollama')).toBe('ollama');
    expect(detectProviderFromKey('ollama:qwen2.5')).toBe('ollama');
    expect(detectProviderFromKey('http://localhost:11434')).toBe('ollama');
    expect(detectProviderFromKey('http://127.0.0.1:11434')).toBe('ollama');
    expect(detectProviderFromKey('http://169.254.169.254/latest/meta-data')).toBeNull();
    expect(detectProviderFromKey('unknown-key-1234567890')).toBeNull();
    expect(detectProviderFromKey('')).toBeNull();
  });

  it('returns readable provider labels', () => {
    expect(getProviderLabel('groq')).toBe('Groq');
    expect(getProviderLabel('openrouter')).toBe('OpenRouter');
    expect(getProviderLabel('anthropic')).toBe('Anthropic Claude');
    expect(getProviderLabel('deepseek')).toBe('DeepSeek');
    expect(getProviderLabel('openai')).toBe('OpenAI');
    expect(getProviderLabel('gemini')).toBe('Google Gemini');
    expect(getProviderLabel('ollama')).toBe('Local Ollama');
  });

  it('parses local Ollama config and rejects non-loopback SSRF URLs', () => {
    expect(parseOllamaConfig('ollama:qwen2.5')).toEqual({
      baseUrl: expect.stringMatching(/^http:\/\/localhost:/),
      model: 'qwen2.5',
    });
    expect(parseOllamaConfig('http://127.0.0.1:11435')).toEqual({
      baseUrl: 'http://127.0.0.1:11435',
      model: expect.any(String),
    });
    expect(parseOllamaConfig('http://169.254.169.254/secret').baseUrl).toMatch(
      /^http:\/\/localhost:/
    );
  });

  it('routes Ollama config to local OpenAI-compatible endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hello from local Ollama!' } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'ollama',
      apiKey: 'ollama:qwen2.5',
      prompt: 'Explain normalization',
      task: 'chat',
    });

    expect(text).toBe('Hello from local Ollama!');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/^http:\/\/localhost:\d+\/v1\/chat\/completions$/);
    expect(JSON.parse(options.body).model).toBe('qwen2.5');
  });

  it('routes Groq keys to Groq OpenAI-compatible endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hello from Groq!' } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'groq',
      apiKey: 'gsk_testkey1234567890123456',
      prompt: 'Explain deadlocks',
      task: 'chat',
    });

    expect(text).toBe('Hello from Groq!');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer gsk_testkey1234567890123456');
  });

  it('routes OpenRouter keys to OpenRouter endpoint with app headers', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hello from OpenRouter!' } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'openrouter',
      apiKey: 'sk-or-v1-testkey1234567890',
      prompt: 'Explain paging',
      task: 'chat',
    });

    expect(text).toBe('Hello from OpenRouter!');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer sk-or-v1-testkey1234567890');
    expect(options.headers['X-Title']).toBe('ARKHIV');
  });

  it('routes Gemini keys to Google Generative Language endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Hello from Gemini!' }] } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'gemini',
      apiKey: 'AIzaSyTestKey1234567890abcdef',
      prompt: 'Explain B-Trees',
      task: 'chat',
    });

    expect(text).toBe('Hello from Gemini!');
    const [url] = fetchMock.mock.calls[0];
    expect(url).toContain('https://generativelanguage.googleapis.com/v1beta/models/');
  });

  it('routes Anthropic Claude keys to Messages API', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        content: [{ type: 'text', text: 'Hello from Claude!' }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'anthropic',
      apiKey: 'sk-ant-api03-testkey123456',
      prompt: 'Explain semaphores',
      task: 'chat',
    });

    expect(text).toBe('Hello from Claude!');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(options.headers['x-api-key']).toBe('sk-ant-api03-testkey123456');
    expect(options.headers['anthropic-version']).toBe('2023-06-01');
  });

  it('routes DeepSeek keys to DeepSeek chat completions API', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hello from DeepSeek!' } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'deepseek',
      apiKey: 'sk-1234567890abcdef1234567890abcdef',
      prompt: 'Explain ACID',
      task: 'chat',
    });

    expect(text).toBe('Hello from DeepSeek!');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.deepseek.com/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer sk-1234567890abcdef1234567890abcdef');
  });

  it('routes OpenAI keys to OpenAI chat completions API', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hello from OpenAI!' } }],
      }),
    });
    global.fetch = fetchMock;

    const text = await generateWithProvider({
      provider: 'openai',
      apiKey: 'sk-proj-testkey1234567890',
      prompt: 'Explain indexing',
      task: 'chat',
    });

    expect(text).toBe('Hello from OpenAI!');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer sk-proj-testkey1234567890');
  });

  it('returns null gracefully when provider returns HTTP errors', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401 });

    const text = await generateWithProvider({
      provider: 'groq',
      apiKey: 'gsk_badkey1234567890123456',
      prompt: 'Test prompt',
    });

    expect(text).toBeNull();
  });
});
