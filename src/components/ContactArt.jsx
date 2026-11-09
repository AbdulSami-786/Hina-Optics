// Illustrated contact-lens pack (no product photos were supplied for contact lenses)
export default function ContactArt({ tone = 'gold', label = '', className = '' }) {
  const gold = tone === 'gold';
  const main = gold ? '#c9a227' : '#1b1a17';
  const accent = gold ? '#1b1a17' : '#d8b13a';
  return (
    <svg viewBox="0 0 400 300" className={`h-full w-full bg-white ${className}`} role="img" aria-label={label || 'Contact lens pack'}>
      <defs>
        <linearGradient id={`g-${tone}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={main} />
          <stop offset="1" stopColor={gold ? '#a87a18' : '#3a3730'} />
        </linearGradient>
        <radialGradient id="lens" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset="1" stopColor="#bcd9ee" stopOpacity=".55" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="262" rx="130" ry="12" fill="#000" opacity=".08" />
      <rect x="95" y="70" width="210" height="170" rx="14" fill={`url(#g-${tone})`} />
      <rect x="95" y="70" width="210" height="46" rx="14" fill="#000" opacity=".12" />
      <path d="M95 190h210v36a14 14 0 0 1-14 14H109a14 14 0 0 1-14-14Z" fill="#fff" opacity=".96" />
      <text x="200" y="104" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="700" fontSize="19" letterSpacing="4" fill="#fff">HINA</text>
      <text x="200" y="140" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="11" letterSpacing="5" fill="#fff" opacity=".9">OPTICS</text>
      <circle cx="200" cy="170" r="22" fill="url(#lens)" stroke="#fff" strokeWidth="2" />
      <circle cx="200" cy="170" r="10" fill="none" stroke={accent} strokeWidth="1.5" opacity=".7" />
      <path d="M95 190h210" stroke={accent} strokeWidth="3" />
      <text x="200" y="217" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="12" letterSpacing="3" fill="#1b1a17">CONTACT LENSES</text>
    </svg>
  );
}
