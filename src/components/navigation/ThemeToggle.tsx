import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext.tsx';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { theme, toggleTheme } = useAccessibility();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
      title={
        isDark
          ? 'Modo Escuro ativo · Clique para voltar ao Modo Claro Clínico Acolhedor'
          : 'Modo Claro Clínico Acolhedor ativo · Clique para alternar para Modo Escuro'
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer shrink-0 select-none ${
        compact ? 'p-1.5' : 'px-2.5 py-1.5'
      }`}
      style={{
        backgroundColor: 'var(--sonikra-bg-muted)',
        borderColor: 'var(--sonikra-border-subtle)',
        color: 'var(--sonikra-text-primary)',
      }}
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--sonikra-accent-primary)' }} aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--sonikra-accent-primary)' }} aria-hidden="true" />
      )}
      {!compact && (
        <span className="hidden lg:inline font-lexend text-[11px] font-semibold leading-none">
          {isDark ? 'Claro' : 'Escuro'}
        </span>
      )}
    </button>
  );
};
