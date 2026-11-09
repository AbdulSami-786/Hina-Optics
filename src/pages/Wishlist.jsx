import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { getProduct } from '../lib/catalog';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import ProductCard from '../components/ProductCard';
import { Breadcrumbs } from '../components/ui/Bits';

export default function Wishlist() {
  useTitle('Saved frames');
  const { wishlist } = useShop();
  const items = wishlist.map(getProduct).filter(Boolean);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Saved frames' }]} />
      <div className="container-x pb-20 pt-4">
        <h1 className="heading-display mb-8 text-4xl sm:text-5xl">Saved frames</h1>
        {items.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="grid place-items-center gap-4 rounded-3xl border border-dashed border-line bg-surface px-6 py-20 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-soft text-gold-strong"><Heart className="h-7 w-7" /></span>
            <p className="heading-display text-3xl">No saved frames yet</p>
            <p className="max-w-sm text-muted">Tap the heart on any frame to keep it here for later.</p>
            <div className="flex flex-wrap justify-center gap-3"><Button to="/glasses" variant="gold">Shop glasses</Button><Button to="/sunglasses" variant="outline">Shop sunglasses</Button></div>
          </div>
        )}
      </div>
    </>
  );
}
