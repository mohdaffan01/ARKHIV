import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export const THEME_STORAGE_KEY = 'arkhiv_theme';
export const DEFAULT_THEME = 'primary-dark';

export const THEMES = [
  {
    id: 'primary-dark',
    label: 'Primary Dark',
    description: 'Emerald Green dark workspace',
    isDark: true,
    swatches: ['#212121', '#171717', '#10a37f'],
  },
  {
    id: 'primary-light',
    label: 'Primary Light',
    description: 'Soft off-white with Emerald Green',
    isDark: false,
    swatches: ['#F5F3EE', '#FBFAF7', '#10a37f'],
  },
  {
    id: 'reference-dark',
    label: 'Reference Dark',
    description: 'Clean slate-navy monochrome workspace',
    isDark: true,
    swatches: ['#191C22', '#22262E', '#6B8EB5'],
  },
  {
    id: 'reference-light',
    label: 'Reference Light',
    description: 'Gallery gray, charcoal & slate ink',
    isDark: false,
    swatches: ['#F2F3F5', '#CBCBCB', '#6D8196'],
  },
];

const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && VALID_THEME_IDS.has(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_THEME;
}

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  themes: THEMES,
});

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (VALID_THEME_IDS.has(nextTheme)) {
      setThemeState(nextTheme);
    } else {
      setThemeState(DEFAULT_THEME);
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      themes: THEMES,
    }),
    [theme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
