import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type FontSizeScale = 'normal' | 'large' | 'extra-large';

interface AccessibilityContextType {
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

const STORAGE_KEY = 'resonare_visual_accessibility_v1';

export const AccessibilityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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
          highContrast,
          relaxedSpacing,
          fontSizeScale,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [highContrast, relaxedSpacing, fontSizeScale]);

  const toggleHighContrast = () => setHighContrastState((prev) => !prev);
  const setHighContrast = (val: boolean) => setHighContrastState(val);

  const toggleRelaxedSpacing = () => setRelaxedSpacingState((prev) => !prev);
  const setRelaxedSpacing = (val: boolean) => setRelaxedSpacingState(val);

  const setFontSizeScale = (scale: FontSizeScale) => setFontSizeScaleState(scale);

  const resetToDefaults = () => {
    setHighContrastState(false);
    setRelaxedSpacingState(false);
    setFontSizeScaleState('normal');
  };

  return (
    <AccessibilityContext.Provider
      value={{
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
