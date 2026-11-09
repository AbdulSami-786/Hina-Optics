import { useState } from 'react';
import { flagUrl } from '../../lib/countries';

// Flags are images (flagcdn) because Windows browsers do not render flag emoji.
export default function Flag({ code, className = '', w = 22 }) {
  const [bad, setBad] = useState(false);
  const h = Math.round((w * 3) / 4);
  if (!code || bad) {
    return <span className={`inline-grid place-items-center rounded-[3px] bg-surface text-[9px] font-bold text-muted ring-1 ring-line ${className}`} style={{ width: w, height: h }}>{code || '—'}</span>;
  }
  return (
    <img
      src={flagUrl(code, 40)}
      srcSet={`${flagUrl(code, 40)} 1x, ${flagUrl(code, 80)} 2x`}
      width={w}
      height={h}
      alt=""
      onError={() => setBad(true)}
      className={`inline-block rounded-[3px] object-cover ring-1 ring-black/10 ${className}`}
      style={{ width: w, height: h }}
    />
  );
}
