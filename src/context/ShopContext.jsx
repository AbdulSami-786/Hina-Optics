import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { emptyRx } from '../lib/rx';

const ShopCtx = createContext(null);
export const useShop = () => useContext(ShopCtx);

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial; } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  }, [key, value]);
  return [value, setValue];
}

export function ShopProvider({ children }) {
  const [savedCart, setCart] = usePersisted('hina.cart', []);
  // contact lenses are paused: drop any left in a returning visitor's saved basket
  const cart = useMemo(() => savedCart.filter((i) => i.kind !== 'contact'), [savedCart]);
  const [wishlist, setWishlist] = usePersisted('hina.wishlist', []);
  const [savedRx, setSavedRx] = usePersisted('hina.rx', null);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = useCallback((item, { open = true } = {}) => {
    setCart((c) => {
      const i = c.findIndex((x) => x.key === item.key);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + (item.qty || 1) } : x));
      return [...c, { qty: 1, ...item }];
    });
    if (open) setCartOpen(true);
  }, [setCart]);

  const setQty = useCallback((key, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(qty, 20) } : x)))), [setCart]);
  const removeItem = useCallback((key) => setCart((c) => c.filter((x) => x.key !== key)), [setCart]);
  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleWish = useCallback((id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), [setWishlist]);

  const count = cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = cart.reduce((n, i) => n + i.qty * i.unit, 0);

  const value = useMemo(() => ({
    cart, count, subtotal, addToCart, setQty, removeItem, clearCart,
    wishlist, toggleWish, savedRx, setSavedRx, emptyRx,
    cartOpen, setCartOpen,
  }), [cart, count, subtotal, addToCart, setQty, removeItem, clearCart, wishlist, toggleWish, savedRx, setSavedRx, cartOpen]);

  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
}
