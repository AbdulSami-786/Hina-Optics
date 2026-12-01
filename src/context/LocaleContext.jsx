import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SHOP } from '../config';
import { byCode, FALLBACK_RATES } from '../lib/countries';

const LocaleCtx = createContext(null);
export const useLocale = () => useContext(LocaleCtx);

const LS_COUNTRY = 'hina.country'; // set only when the visitor chooses manually
const LS_AUTO = 'hina.country.auto'; // cached auto-detected country
const LS_RATES = 'hina.rates';

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

const timeout = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };

// 1) ipwho.is  2) ipapi.co  3) browser language region  — first that answers wins
async function detectCountry() {
  const tries = [
    async () => { const r = await fetch('https://ipwho.is/', { signal: timeout(4500) }); const j = await r.json(); return j.success === false ? null : j.country_code; },
    async () => { const r = await fetch('https://ipapi.co/json/', { signal: timeout(4500) }); const j = await r.json(); return j.country_code || null; },
  ];
  for (const t of tries) {
    try { const code = await t(); if (code && byCode(code)) return code.toUpperCase(); } catch { /* next */ }
  }
  const region = (navigator.language || '').split('-')[1];
  return region && byCode(region) ? region.toUpperCase() : 'US';
}

async function loadRates() {
  try {
    const cached = JSON.parse(get(LS_RATES) || 'null');
    if (cached && Date.now() - cached.at < 12 * 3600 * 1000) return cached.rates;
  } catch { /* ignore */ }
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: timeout(6000) });
    const j = await r.json();
    if (j?.rates) { set(LS_RATES, JSON.stringify({ at: Date.now(), rates: j.rates })); return j.rates; }
  } catch { /* use fallback */ }
  return FALLBACK_RATES;
}

export function LocaleProvider({ children }) {
  const [countryCode, setCountryCode] = useState(() => get(LS_COUNTRY) || get(LS_AUTO) || 'US');
  const [manual, setManual] = useState(() => !!get(LS_COUNTRY));
  const [detecting, setDetecting] = useState(() => !get(LS_COUNTRY) && !get(LS_AUTO));
  const [rates, setRates] = useState(FALLBACK_RATES);

  useEffect(() => { loadRates().then(setRates); }, []);

  useEffect(() => {
    if (get(LS_COUNTRY) || get(LS_AUTO)) return;
    let alive = true;
    detectCountry().then((code) => {
      if (!alive) return;
      set(LS_AUTO, code);
      setCountryCode(code);
      setDetecting(false);
    });
    return () => { alive = false; };
  }, []);

  const country = byCode(countryCode) || byCode('US');
  const currency = country.currency;

  const chooseCountry = useCallback((code) => {
    set(LS_COUNTRY, code);
    setCountryCode(code);
    setManual(true);
  }, []);

  const resetAuto = useCallback(() => {
    try { localStorage.removeItem(LS_COUNTRY); localStorage.removeItem(LS_AUTO); } catch { /* ignore */ }
    setManual(false);
    setDetecting(true);
    detectCountry().then((code) => { set(LS_AUTO, code); setCountryCode(code); setDetecting(false); });
  }, []);

  // convert from the shop's base currency (prices in products.json) to the visitor's currency
  const convert = useCallback((amountBase) => {
    const fixed = SHOP.fixedRates || {};
    const base = fixed[SHOP.baseCurrency] || rates[SHOP.baseCurrency] || 1;
    const to = fixed[currency] || rates[currency] || FALLBACK_RATES[currency] || 1;
    return (amountBase / base) * to;
  }, [rates, currency]);

  const format = useCallback((amountBase) => {
    const v = convert(amountBase);
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: v >= 10 ? 0 : 2, minimumFractionDigits: 0 }).format(v);
    } catch {
      return `${currency} ${Math.round(v)}`;
    }
  }, [convert, currency]);

  const value = useMemo(() => ({ country, currency, format, convert, chooseCountry, resetAuto, manual, detecting }), [country, currency, format, convert, chooseCountry, resetAuto, manual, detecting]);
  return <LocaleCtx.Provider value={value}>{children}</LocaleCtx.Provider>;
}
