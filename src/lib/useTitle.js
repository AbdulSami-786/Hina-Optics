import { useEffect } from 'react';
import { SHOP } from '../config';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SHOP.name}` : `${SHOP.name} — ${SHOP.tagline}`;
  }, [title]);
}
