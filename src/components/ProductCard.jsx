import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductImage, Swatch } from './ui/Bits';
import Price from './ui/Price';

// Card style follows the reference: thin border, light rounded corners, photo, name, small detail line, price.
export default function ProductCard({ product: p, priority = false }) {
  const [vi, setVi] = useState(0);
  const { wishlist, toggleWish } = useShop();
  const saved = wishlist.includes(p.id);
  const v = p.variants[vi];
  const shown = p.variants.slice(0, 5);
  const to = `/product/${p.id}${vi ? `?v=${vi}` : ''}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card transition hover:border-gold-strong hover:shadow-md">
      <div className="relative">
        <Link to={to} className="relative block aspect-[4/3] overflow-hidden bg-white" aria-label={`${p.name}, ${v.name}`}>
          <div className={`absolute inset-0 transition-opacity duration-300 ${v.images[1] ? 'group-hover:opacity-0' : ''}`}><ProductImage base={v.images[0]} alt={`${p.name} ${v.name}`} small priority={priority} /></div>
          {v.images[1] && <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"><ProductImage base={v.images[1]} alt="" small /></div>}
        </Link>
        {p.badge && <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-inverse px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-on-inverse">{p.badge}</span>}
        <button
          type="button"
          onClick={() => toggleWish(p.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.name} from saved` : `Save ${p.name}`}
          className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-black shadow-sm transition hover:scale-110"
        >
          <Heart className={`h-[18px] w-[18px] ${saved ? 'fill-[#c0262d] text-[#c0262d]' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 border-t border-line p-4">
        <h3 className="truncate text-base font-bold"><Link to={to} className="hover:text-gold-strong">{p.name}</Link></h3>
        <p className="truncate text-[0.8125rem] uppercase tracking-wide text-muted">{p.shape} · {p.material}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <Price amount={p.price} className="text-base font-bold" />
            {p.oldPrice > p.price && <Price amount={p.oldPrice} className="text-sm text-muted line-through" />}
          </span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Colours">
            {shown.map((s, i) => <Swatch key={s.name + i} frame={s.frame} lens={s.lens} size={15} active={i === vi} label={s.name} onClick={() => setVi(i)} />)}
            {p.variants.length > shown.length && <span className="text-xs text-muted">+{p.variants.length - shown.length}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
