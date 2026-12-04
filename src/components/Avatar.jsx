// Retratos ilustrados de personas ficticias (SVG, sin imágenes externas).
const PEOPLE = {
  laura: {
    skin: '#C68B67', shade: '#A86F4F', hair: '#2A1A14', hairHi: '#4A2E22',
    top: '#4C3A8A', top2: '#E9E3FF', style: 'long-wave', earrings: true, lips: '#9E4F45', bg: ['#3B2A7A', '#141629'],
  },
  valentina: {
    skin: '#E3B590', shade: '#C9957148', hair: '#141218', hairHi: '#2E2A36',
    top: '#1F2937', top2: '#1F2937', style: 'long-straight', lips: '#B0606A', bg: ['#1E3A5F', '#121522'], neck: 'turtle',
  },
  andres: {
    skin: '#B57A55', shade: '#94603F', hair: '#1A1412', hairHi: '#33261F',
    top: '#334155', top2: '#94A3B8', style: 'short', beard: true, glasses: true, bg: ['#1E293B', '#10121B'], neck: 'hoodie',
  },
  camila: {
    skin: '#8A5536', shade: '#6E3F25', hair: '#1B110C', hairHi: '#3A2418',
    top: '#0E7490', top2: '#67E8F9', style: 'curly', earrings: true, lips: '#6B2E25', bg: ['#134E4A', '#0F1620'],
  },
};

export default function Avatar({ person = 'unknown', size = 96, className = '', scanned = false }) {
  if (person === 'unknown' || !PEOPLE[person]) {
    return (
      <div className={`avatar unknown ${className}`} style={{ width: size, height: size }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" aria-label="Usuario desconocido">
          <defs>
            <linearGradient id="unk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8B5CF6" />
              <stop offset="1" stopColor="#4C1D95" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="#151827" />
          <circle cx="100" cy="82" r="34" fill="url(#unk)" />
          <path d="M34 200c4-46 32-70 66-70s62 24 66 70z" fill="url(#unk)" />
          <text x="100" y="94" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="36" fill="#10121B">?</text>
        </svg>
        {scanned && <span className="avatar-scan" />}
      </div>
    );
  }
  const p = PEOPLE[person];
  const id = `av-${person}`;
  return (
    <div className={`avatar ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label={`Retrato ilustrado de ${person}`}>
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={p.bg[0]} />
            <stop offset="1" stopColor={p.bg[1]} />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8B5CF6" stopOpacity=".55" />
            <stop offset=".35" stopColor="#8B5CF6" stopOpacity="0" />
            <stop offset=".75" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity=".35" />
          </linearGradient>
          <radialGradient id={`${id}-face`} cx="45%" cy="40%" r="65%">
            <stop offset="0" stopColor={p.skin} />
            <stop offset="1" stopColor={p.shade.slice(0, 7)} />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill={`url(#${id}-bg)`} />
        <g opacity=".12" stroke="#F1F5F9">
          {[40, 80, 120, 160].map((y) => (
            <line key={y} x1="0" y1={y} x2="200" y2={y} />
          ))}
        </g>

        {/* Cabello trasero */}
        {p.style === 'long-wave' && <path d="M58 92c-6 40 0 78-6 100h96c-6-22 2-60-6-100-6-30-26-44-42-44s-36 14-42 44z" fill={p.hair} />}
        {p.style === 'long-straight' && <path d="M62 86c-4 46-2 86-6 110h88c-4-24-2-64-6-110-4-26-20-40-38-40s-34 14-38 40z" fill={p.hair} />}
        {p.style === 'curly' && (
          <g fill={p.hair}>
            {[
              [70, 70, 26], [100, 54, 30], [130, 70, 26], [60, 100, 24], [140, 100, 24], [64, 128, 20], [136, 128, 20], [84, 52, 20], [118, 52, 20],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        )}

        {/* Torso */}
        <path d="M28 200c4-40 30-60 72-62 42 2 68 22 72 62z" fill={p.top} />
        {p.neck === 'hoodie' && <path d="M66 146c10 18 58 18 68 0l-4 22c-14 10-46 10-60 0z" fill={p.top2} opacity=".35" />}
        {/* Cuello */}
        <path d="M88 118h24v26c-6 6-18 6-24 0z" fill={p.shade.slice(0, 7)} />
        {p.neck === 'turtle' && <path d="M82 136h36v16c-10 6-26 6-36 0z" fill="#111827" />}
        {person === 'laura' && (
          <>
            <path d="M86 142l14 22 14-22" fill={p.top2} />
            <path d="M70 146l30 40 30-40-12-4-18 26-18-26z" fill="#3A2C6E" />
          </>
        )}

        {/* Orejas */}
        <ellipse cx="69" cy="96" rx="6" ry="9" fill={p.shade.slice(0, 7)} />
        <ellipse cx="131" cy="96" rx="6" ry="9" fill={p.shade.slice(0, 7)} />
        {p.earrings && (
          <>
            <circle cx="69" cy="108" r="2.6" fill="#E2E8F0" />
            <circle cx="131" cy="108" r="2.6" fill="#E2E8F0" />
          </>
        )}

        {/* Cara */}
        <path d="M70 84c0-22 13-36 30-36s30 14 30 36c0 26-12 44-30 44s-30-18-30-44z" fill={`url(#${id}-face)`} />

        {/* Barba */}
        {p.beard && <path d="M72 100c2 18 12 28 28 28s26-10 28-28c-4 8-10 10-14 8-4-2-8-3-14-3s-10 1-14 3c-4 2-10 0-14-8z" fill={p.hair} opacity=".9" />}

        {/* Ojos y cejas */}
        <g fill="#1B1420">
          <ellipse cx="88" cy="92" rx="3.4" ry="2.6" />
          <ellipse cx="112" cy="92" rx="3.4" ry="2.6" />
        </g>
        <g fill="#F1F5F9" opacity=".8">
          <circle cx="89.2" cy="91.2" r=".9" />
          <circle cx="113.2" cy="91.2" r=".9" />
        </g>
        <g stroke={p.hair} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M81 84q7-4 14 0" />
          <path d="M105 84q7-4 14 0" />
        </g>
        {/* Nariz y boca */}
        <path d="M100 96q-3 9 0 12 3 1 5-1" fill="none" stroke={p.shade.slice(0, 7)} strokeWidth="2" strokeLinecap="round" />
        <path d="M91 114q9 6 18 0" fill="none" stroke={p.lips || '#5B3A2E'} strokeWidth={p.lips ? 3 : 2.2} strokeLinecap="round" />

        {p.glasses && (
          <g fill="none" stroke="#CBD5E1" strokeWidth="2">
            <rect x="77" y="85" width="19" height="14" rx="5" />
            <rect x="104" y="85" width="19" height="14" rx="5" />
            <path d="M96 91h8M77 90l-7-2M123 90l7-2" />
          </g>
        )}

        {/* Cabello frontal */}
        {p.style === 'long-wave' && (
          <path d="M68 90c-2-30 14-46 34-46 20 0 34 14 32 44-6-10-16-22-34-26 4 6 2 12 2 12-10-10-26-8-34 16z" fill={p.hair} />
        )}
        {p.style === 'long-straight' && <path d="M68 88c0-28 14-42 32-42s32 14 32 42c-8-14-20-20-32-22-12 2-24 8-32 22z" fill={p.hair} />}
        {p.style === 'short' && <path d="M68 86c-2-26 12-40 32-40 22 0 36 14 32 40-4-10-8-14-12-16-10 4-30 4-40-2-6 4-10 10-12 18z" fill={p.hair} />}
        {p.style === 'curly' && (
          <g fill={p.hair}>
            {[[78, 64, 12], [92, 58, 12], [108, 58, 12], [122, 64, 12], [70, 78, 9], [130, 78, 9]].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        )}
        {p.hairHi && p.style !== 'curly' && <path d="M84 56q14-8 30 0" stroke={p.hairHi} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />}

        {/* Luz de contorno */}
        <rect width="200" height="200" fill={`url(#${id}-rim)`} style={{ mixBlendMode: 'screen' }} />
      </svg>
      {scanned && <span className="avatar-scan" />}
    </div>
  );
}
