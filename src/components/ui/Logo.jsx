import { Link } from 'react-router-dom';
import { SHOP } from '../../config';

// Logo mark comes from the supplied logo (transparent light + dark versions); wordmark is live text.
export default function Logo({ className = '', size = 'md', tagline = false, compactMobile = false }) {
  const h = size === 'lg' ? 'h-14' : size === 'sm' ? 'h-8' : 'h-8 sm:h-10';
  const text = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-lg' : 'text-[1.05rem] sm:text-[1.4rem]';
  return (
    <Link to="/" aria-label={`${SHOP.name} home`} className={`inline-flex items-center gap-3 ${className}`}>
      <img src="/logo-mark-light.png" alt="" className={`${h} w-auto dark:hidden`} width="70" height="40" />
      <img src="/logo-mark-dark.png" alt="" className={`${h} w-auto hidden dark:block`} width="70" height="40" />
      <span className={`flex-col leading-none ${compactMobile ? 'hidden min-[430px]:flex' : 'flex'}`}>
        <span className={`font-brand font-semibold tracking-[0.14em] ${text}`}>
          <span className="text-gold-strong">HINA</span> <span className="text-ink">OPTICS</span>
        </span>
        {tagline && <span className="mt-1.5 whitespace-nowrap text-[0.58rem] font-medium tracking-[0.22em] text-muted uppercase">{SHOP.tagline}</span>}
      </span>
    </Link>
  );
}
