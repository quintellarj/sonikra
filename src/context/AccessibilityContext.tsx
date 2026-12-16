import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type FontSizeScale = 'normal' | 'large' | 'extra-large';
export type ThemeMode = 'light' | 'dark';

interface AccessibilityContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  setHighContrast: (value: boolean) => void;
  relaxedSpacing: boolean;
  toggleRelaxedSpacing: () => void;
  setRelaxedSpacing: (value: boolean) => void;
  fontSizeScale: FontSizeScale;
  setFontSizeScale: (scale: FontSizeScale) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  resetToDefaults: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

const STORAGE_KEY = 'sonikra_visual_accessibility_v1';
const THEME_SCHEMA_VERSION = 2;

export const AccessibilityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed.themeSchemaVersion === THEME_SCHEMA_VERSION &&
          (parsed.theme === 'light' || parsed.theme === 'dark')
        ) {
          return parsed.theme;
        }
      }
    } catch {
      // Fallback
    }
    return 'light';
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed.highContrast);
      }
    } catch {
      // Fallback
    }
    return false;
  });

  const [relaxedSpacing, setRelaxedSpacingState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed.relaxedSpacing);
      }
    } catch {
      // Fallback
    }
    return false;
  });

  const [fontSizeScale, setFontSizeScaleState] = useState<FontSizeScale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (['normal', 'large', 'extra-large'].includes(parsed.fontSizeScale)) {
          return parsed.fontSizeScale;
        }
      }
    } catch {
      // Fallback
    }
    return 'normal';
  });

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);

  // Sync with document element for CSS cascading
  useEffect(() => {
    const root = document.documentElement;

    // Theme class (Modo Claro Clínico Acolhedor é o padrão global)
    root.classList.remove('theme-dark', 'theme-light');
    root.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
    root.setAttribute('data-theme', theme);

    // Sync browser theme-color meta tag
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B0D12' : '#F7F9FA');
    }

    // High Contrast class
    if (highContrast) {
      root.classList.add('accessibility-high-contrast');
    } else {
      root.classList.remove('accessibility-high-contrast');
    }

    // Relaxed Spacing class
    if (relaxedSpacing) {
      root.classList.add('accessibility-relaxed-spacing');
    } else {
      root.classList.remove('accessibility-relaxed-spacing');
    }

    // Font size classes
    root.classList.remove('accessibility-large-text', 'accessibility-xlarge-text');
    if (fontSizeScale === 'large') {
      root.classList.add('accessibility-large-text');
    } else if (fontSizeScale === 'extra-large') {
      root.classList.add('accessibility-xlarge-text');
    }

    // Persist to localStorage
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          themeSchemaVersion: THEME_SCHEMA_VERSION,
          theme,
          highContrast,
          relaxedSpacing,
          fontSizeScale,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [theme, highContrast, relaxedSpacing, fontSizeScale]);

  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  const setTheme = (val: ThemeMode) => setThemeState(val);

  const toggleHighContrast = () => setHighContrastState((prev) => !prev);
  const setHighContrast = (val: boolean) => setHighContrastState(val);

  const toggleRelaxedSpacing = () => setRelaxedSpacingState((prev) => !prev);
  const setRelaxedSpacing = (val: boolean) => setRelaxedSpacingState(val);

  const setFontSizeScale = (scale: FontSizeScale) => setFontSizeScaleState(scale);

  const resetToDefaults = () => {
    setThemeState('light');
    setHighContrastState(false);
    setRelaxedSpacingState(false);
    setFontSizeScaleState('normal');
  };

  return (
    <AccessibilityContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        highContrast,
        toggleHighContrast,
        setHighContrast,
        relaxedSpacing,
        toggleRelaxedSpacing,
        setRelaxedSpacing,
        fontSizeScale,
        setFontSizeScale,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        resetToDefaults,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
