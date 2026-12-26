import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('mongoose', () => ({
  default: {
    connection: {
      readyState: 1,
    },
  },
}));

vi.mock('../../../src/repositories/user.repository.js', () => ({
  userRepository: {
    findByIdWithGeminiKey: vi.fn(),
  },
}));

import { userRepository } from '../../../src/repositories/user.repository.js';
import {
  encryptApiKey,
  decryptApiKey,
  maskApiKey,
  resolveGeminiApiKey,
} from '../../../src/utils/apiKeyCrypto.js';

describe('apiKeyCrypto utility', () => {
  const originalEnvKey = process.env.GEMINI_API_KEY;
  const originalSecret = process.env.API_KEY_ENCRYPTION_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.API_KEY_ENCRYPTION_SECRET = 'unit-test-encryption-secret-32chars';
    process.env.GEMINI_API_KEY = 'server-fallback-key-1234567890';
  });

  afterEach(() => {
    if (originalEnvKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalEnvKey;

    if (originalSecret === undefined) delete process.env.API_KEY_ENCRYPTION_SECRET;
    else process.env.API_KEY_ENCRYPTION_SECRET = originalSecret;
  });

  it('encrypts and decrypts a Gemini API key round-trip', () => {
    const plain = 'AIzaSyTestKey1234567890abcdef';
    const encrypted = encryptApiKey(plain);

    expect(encrypted).not.toContain(plain);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptApiKey(encrypted)).toBe(plain);
  });

  it('returns null when decrypting invalid or tampered payloads', () => {
    expect(decryptApiKey(null)).toBeNull();
    expect(decryptApiKey('not-valid-payload')).toBeNull();

    const encrypted = encryptApiKey('AIzaSyTestKey1234567890abcdef');
    const [iv, tag, cipher] = encrypted.split(':');
    const tampered = `${iv}:${tag}:${Buffer.from('tampered').toString('base64')}`;
    expect(decryptApiKey(tampered)).toBeNull();
  });

  it('throws when encrypting empty or non-string values', () => {
    expect(() => encryptApiKey('')).toThrow();
    expect(() => encryptApiKey(null)).toThrow();
  });

  it('masks API keys without exposing middle characters', () => {
    expect(maskApiKey('AIzaSyTestKey1234567890abcdef')).toBe('AIza...cdef');
    expect(maskApiKey('short12')).toBe('*****12');
    expect(maskApiKey(null)).toBeNull();
  });

  it('resolves user custom decrypted key when configured', async () => {
    const customPlain = 'AIzaSyUserPersonalKey987654321';
    userRepository.findByIdWithGeminiKey.mockResolvedValue({
      geminiApiKey: encryptApiKey(customPlain),
    });

    const resolved = await resolveGeminiApiKey('user-123');
    expect(resolved).toBe(customPlain);
  });

  it('falls back to server GEMINI_API_KEY when user has no custom key', async () => {
    userRepository.findByIdWithGeminiKey.mockResolvedValue({ geminiApiKey: null });

    const resolved = await resolveGeminiApiKey('user-123');
    expect(resolved).toBe('server-fallback-key-1234567890');
  });

  it('falls back to server GEMINI_API_KEY if lookup throws', async () => {
    userRepository.findByIdWithGeminiKey.mockRejectedValue(new Error('DB error'));

    const resolved = await resolveGeminiApiKey('user-123');
    expect(resolved).toBe('server-fallback-key-1234567890');
  });
});
