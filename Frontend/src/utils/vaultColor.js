export const VAULT_COLOR_STORAGE_KEY = 'arkhiv_vault_color';
export const VAULT_COLOR_EVENT = 'arkhiv:vault-color-changed';

export const VAULT_PRESET_COLORS = [
  { name: 'Emerald', hex: '#10a37f' },
  { name: 'Royal Blue', hex: '#2563eb' },
  { name: 'Warm Brown', hex: '#b07d56' },
  { name: 'Violet', hex: '#7c3aed' },
];

export function getGlobalVaultColor() {
  try {
    const saved = localStorage.getItem(VAULT_COLOR_STORAGE_KEY);
    if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function setGlobalVaultColor(hex) {
  try {
    if (hex && /^#[0-9a-fA-F]{6}$/.test(hex)) {
      localStorage.setItem(VAULT_COLOR_STORAGE_KEY, hex);
    } else {
      localStorage.removeItem(VAULT_COLOR_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
  window.dispatchEvent(new CustomEvent(VAULT_COLOR_EVENT, { detail: hex || null }));
}

export function hexToRgbString(hex) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}
