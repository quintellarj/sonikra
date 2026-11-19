import React from 'react';

export interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  key?: React.Key | null;
  variant?: 'slate' | 'indigo' | 'mint';
  children: React.ReactNode;
}

/**
 * Botão acessível em conformidade estrita com WCAG 2.1 AAA:
 * - Hitbox mínimo de 44x44px (min-w-[44px] min-h-[44px])
 * - Paleta sensorial suave (slate, indigo, menta) sem estímulos visuais estridentes
 * - Anel de foco de alto contraste para navegação por teclado e tecnologias assistivas
 */
export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  variant = 'mint',
  className = '',
  children,
  ...props
}) => {
  const variantClasses: Record<'slate' | 'indigo' | 'mint', string> = {
    slate:
      'bg-slate-100 text-slate-900 border-slate-300 hover:bg-slate-200 focus-visible:ring-slate-700',
    indigo:
      'bg-indigo-50 text-indigo-950 border-indigo-200 hover:bg-indigo-100 focus-visible:ring-indigo-700',
    mint:
      'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100 focus-visible:ring-emerald-800',
  };

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-4 py-2.5 rounded-xl border font-medium text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

