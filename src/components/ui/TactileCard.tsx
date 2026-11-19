import React from 'react';

export interface TactileCardProps extends React.HTMLAttributes<HTMLDivElement> {
  key?: React.Key | null;
  title?: string;
  subtitle?: string;
  tone?: 'slate' | 'indigo' | 'mint';
  children: React.ReactNode;
}

/**
 * Card acessível (WCAG 2.1 AAA) com paleta sensorial suave (slate, indigo, menta).
 */
export const TactileCard: React.FC<TactileCardProps> = ({
  title,
  subtitle,
  tone = 'slate',
  className = '',
  children,
  ...props
}) => {
  const toneStyles: Record<'slate' | 'indigo' | 'mint', string> = {
    slate: 'bg-slate-50/95 border-slate-200 text-slate-900',
    indigo: 'bg-indigo-50/60 border-indigo-200 text-slate-900',
    mint: 'bg-emerald-50/60 border-emerald-200 text-slate-900',
  };

  return (
    <div
      className={`rounded-3xl border p-6 shadow-xs transition-colors ${toneStyles[tone]} ${className}`}
      {...props}
    >
      {(title || subtitle) && (
        <header className="mb-4">
          {title && <h3 className="text-base font-bold text-slate-900 tracking-tight">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
        </header>
      )}
      {children}
    </div>
  );
};

