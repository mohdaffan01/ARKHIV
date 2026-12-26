import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  VAULT_COLOR_STORAGE_KEY,
  VAULT_PRESET_COLORS,
  getGlobalVaultColor,
  hexToRgbString,
  setGlobalVaultColor,
} from '../src/utils/vaultColor.js';

describe('vaultColor utilities', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('exposes 4 preset vault colors', () => {
    expect(VAULT_PRESET_COLORS).toHaveLength(4);
    expect(VAULT_PRESET_COLORS.every((c) => /^#[0-9a-fA-F]{6}$/.test(c.hex))).toBe(true);
  });

  it('converts valid 6-digit hex colors to RGB strings and rejects invalid values', () => {
    expect(hexToRgbString('#10a37f')).toBe('16, 163, 127');
    expect(hexToRgbString('#ffffff')).toBe('255, 255, 255');
    expect(hexToRgbString('invalid')).toBeNull();
    expect(hexToRgbString(null)).toBeNull();
  });

  it('reads and validates saved vault color from localStorage', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => '#2563eb'),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });

    expect(getGlobalVaultColor()).toBe('#2563eb');
    expect(localStorage.getItem).toHaveBeenCalledWith(VAULT_COLOR_STORAGE_KEY);
  });

  it('falls back to null when localStorage contains an invalid hex color', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => 'not-a-color'),
    });

    expect(getGlobalVaultColor()).toBeNull();
  });

  it('persists valid hex color and dispatches change event', () => {
    const setItem = vi.fn();
    const removeItem = vi.fn();
    const dispatchEvent = vi.fn();

    vi.stubGlobal('localStorage', { setItem, removeItem });
    vi.stubGlobal('window', { dispatchEvent });
    vi.stubGlobal(
      'CustomEvent',
      class MockCustomEvent {
        constructor(type, init) {
          this.type = type;
          this.detail = init?.detail;
        }
      },
    );

    setGlobalVaultColor('#7c3aed');
    expect(setItem).toHaveBeenCalledWith(VAULT_COLOR_STORAGE_KEY, '#7c3aed');
    expect(dispatchEvent).toHaveBeenCalledOnce();

    setGlobalVaultColor(null);
    expect(removeItem).toHaveBeenCalledWith(VAULT_COLOR_STORAGE_KEY);
  });
});
