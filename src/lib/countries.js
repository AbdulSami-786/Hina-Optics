// [ISO code, name, currency code]
const RAW = [
  ['PK', 'Pakistan', 'PKR'], ['IN', 'India', 'INR'], ['BD', 'Bangladesh', 'BDT'], ['LK', 'Sri Lanka', 'LKR'], ['NP', 'Nepal', 'NPR'], ['AF', 'Afghanistan', 'AFN'],
  ['AE', 'United Arab Emirates', 'AED'], ['SA', 'Saudi Arabia', 'SAR'], ['QA', 'Qatar', 'QAR'], ['KW', 'Kuwait', 'KWD'], ['OM', 'Oman', 'OMR'], ['BH', 'Bahrain', 'BHD'],
  ['TR', 'Türkiye', 'TRY'], ['EG', 'Egypt', 'EGP'], ['JO', 'Jordan', 'JOD'], ['IQ', 'Iraq', 'IQD'], ['IR', 'Iran', 'IRR'],
  ['GB', 'United Kingdom', 'GBP'], ['IE', 'Ireland', 'EUR'], ['DE', 'Germany', 'EUR'], ['FR', 'France', 'EUR'], ['ES', 'Spain', 'EUR'], ['IT', 'Italy', 'EUR'],
  ['NL', 'Netherlands', 'EUR'], ['BE', 'Belgium', 'EUR'], ['PT', 'Portugal', 'EUR'], ['AT', 'Austria', 'EUR'], ['GR', 'Greece', 'EUR'], ['FI', 'Finland', 'EUR'],
  ['SE', 'Sweden', 'SEK'], ['NO', 'Norway', 'NOK'], ['DK', 'Denmark', 'DKK'], ['CH', 'Switzerland', 'CHF'], ['PL', 'Poland', 'PLN'], ['CZ', 'Czechia', 'CZK'],
  ['RO', 'Romania', 'RON'], ['HU', 'Hungary', 'HUF'], ['UA', 'Ukraine', 'UAH'], ['RU', 'Russia', 'RUB'],
  ['US', 'United States', 'USD'], ['CA', 'Canada', 'CAD'], ['MX', 'Mexico', 'MXN'], ['BR', 'Brazil', 'BRL'], ['AR', 'Argentina', 'ARS'], ['CL', 'Chile', 'CLP'], ['CO', 'Colombia', 'COP'], ['PE', 'Peru', 'PEN'],
  ['AU', 'Australia', 'AUD'], ['NZ', 'New Zealand', 'NZD'],
  ['CN', 'China', 'CNY'], ['HK', 'Hong Kong', 'HKD'], ['JP', 'Japan', 'JPY'], ['KR', 'South Korea', 'KRW'], ['SG', 'Singapore', 'SGD'], ['MY', 'Malaysia', 'MYR'],
  ['TH', 'Thailand', 'THB'], ['ID', 'Indonesia', 'IDR'], ['PH', 'Philippines', 'PHP'], ['VN', 'Vietnam', 'VND'],
  ['ZA', 'South Africa', 'ZAR'], ['NG', 'Nigeria', 'NGN'], ['KE', 'Kenya', 'KES'], ['GH', 'Ghana', 'GHS'], ['MA', 'Morocco', 'MAD'], ['TZ', 'Tanzania', 'TZS'], ['ET', 'Ethiopia', 'ETB'],
];

export const COUNTRIES = RAW.map(([code, name, currency]) => ({ code, name, currency })).sort((a, b) => a.name.localeCompare(b.name));
export const byCode = (code) => COUNTRIES.find((c) => c.code === (code || '').toUpperCase());

// Windows browsers cannot draw flag emoji, so flags are loaded as small images.
export const flagUrl = (code, w = 40) => `https://flagcdn.com/w${w}/${code.toLowerCase()}.png`;

// Fallback rates (per 1 USD) used if the live rate service cannot be reached.
export const FALLBACK_RATES = {
  USD: 1, EUR: 0.92, GBP: 0.79, PKR: 280, INR: 83, BDT: 117, LKR: 300, NPR: 133, AFN: 70, AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: 0.31, OMR: 0.38, BHD: 0.376,
  TRY: 32, EGP: 48, JOD: 0.71, IQD: 1310, IRR: 42000, SEK: 10.5, NOK: 10.7, DKK: 6.9, CHF: 0.88, PLN: 4, CZK: 23, RON: 4.6, HUF: 360, UAH: 40, RUB: 92,
  CAD: 1.36, MXN: 17, BRL: 5.1, ARS: 900, CLP: 940, COP: 3900, PEN: 3.7, AUD: 1.5, NZD: 1.65, CNY: 7.2, HKD: 7.8, JPY: 150, KRW: 1350, SGD: 1.34, MYR: 4.7,
  THB: 36, IDR: 15800, PHP: 57, VND: 24500, ZAR: 18.5, NGN: 1500, KES: 130, GHS: 14, MAD: 10, TZS: 2600, ETB: 56,
};
