// Buttons are pressed often, so they only get a quick CSS press-scale (no Motion needed).
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-ink text-paper hover:bg-ink/90',
  brand: 'bg-brand text-paper hover:bg-brand/90',
  soft: 'bg-ink/[0.05] text-ink hover:bg-ink/[0.09]',
  outline: 'bg-card text-ink shadow-[inset_0_0_0_1px_rgb(var(--ring)/0.12)] hover:bg-ink/[0.03]',
  ghost: 'text-ink-2 hover:bg-ink/[0.05] hover:text-ink',
  danger: 'bg-coral text-paper hover:bg-coral/90',
  lime: 'bg-lime text-on-lime hover:brightness-95',
  glass: 'bg-white/10 text-white hover:bg-white/15',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-[14px] gap-2 rounded-2xl',
  lg: 'h-13 px-6 text-[15px] gap-2 rounded-2xl',
  icon: 'h-10 w-10 rounded-xl',
};

export function Button({ variant = 'primary', size = 'md', loading = false, className = '', children, disabled, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`press inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-colors select-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}
