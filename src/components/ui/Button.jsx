import { Link } from 'react-router-dom';

// Pill buttons, like the reference: filled, outlined, dark.
const VARIANTS = {
  primary: 'bg-gold text-on-gold hover:brightness-95',
  gold: 'bg-gold text-on-gold hover:brightness-95',
  dark: 'bg-inverse text-on-inverse hover:opacity-85',
  outline: 'border-2 border-gold-strong text-gold-strong hover:bg-gold-soft',
  soft: 'bg-card text-ink border border-line hover:border-gold-strong',
  ghost: 'text-ink hover:bg-surface',
  whatsapp: 'bg-[#1fa855] text-white hover:bg-[#188f48]',
};
const SIZES = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-7 text-base',
  lg: 'h-14 px-9 text-[1.0625rem]',
};

export default function Button({ to, href, variant = 'primary', size = 'md', className = '', children, full, ...rest }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}
