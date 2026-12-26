import crypto from 'crypto';
import mongoose from 'mongoose';
import { userRepository } from '../repositories/user.repository.js';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

const getEncryptionKey = () => {
  const secret =
    process.env.API_KEY_ENCRYPTION_SECRET ||
    process.env.JWT_SECRET ||
    'arkhiv-dev-secret-change-me';
  return crypto.createHash('sha256').update(secret).digest();
};

/**
 * Encrypt a sensitive API key using AES-256-GCM.
 * Returns "iv:authTag:ciphertext" encoded as base64.
 */
export const encryptApiKey = (plainKey) => {
  if (!plainKey || typeof plainKey !== 'string') {
    throw new Error('API key must be a non-empty string');
  }
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainKey.trim(), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
};

/**
 * Decrypt an AES-256-GCM encrypted API key payload.
 * Returns null if missing, malformed, or authentication fails.
 */
export const decryptApiKey = (payload) => {
  if (!payload || typeof payload !== 'string') return null;
  try {
    const parts = payload.split(':');
    if (parts.length !== 3) return null;
    const [ivB64, authTagB64, encryptedB64] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(authTagB64, 'base64');
    const encrypted = Buffer.from(encryptedB64, 'base64');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
};

/**
 * Return a safe masked preview of an API key (e.g. "AIza...7f3Q").
 */
export const maskApiKey = (plainKey) => {
  if (!plainKey || typeof plainKey !== 'string') return null;
  const trimmed = plainKey.trim();
  if (trimmed.length <= 8) {
    return `${'*'.repeat(Math.max(0, trimmed.length - 2))}${trimmed.slice(-2)}`;
  }
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
};

/**
 * Resolve the Gemini API key for a given user:
 * uses the user's decrypted custom key when configured,
 * otherwise falls back to process.env.GEMINI_API_KEY.
 */
export const resolveGeminiApiKey = async (userId) => {
  if (userId && mongoose.connection?.readyState === 1) {
    try {
      const user = await userRepository.findByIdWithGeminiKey(userId);
      if (user?.geminiApiKey) {
        const decrypted = decryptApiKey(user.geminiApiKey);
        if (decrypted) return decrypted;
      }
    } catch {
      // Fall back silently to server key without logging secret details
    }
  }
  return process.env.GEMINI_API_KEY || '';
};
