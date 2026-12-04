import { useEffect, useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import { HOURLY_ACTIVITY } from '../data/caseData.js';

// Pseudoaleatorio determinista para que los gráficos sean estables
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ---------------- Huella dactilar ---------------- */
export function Fingerprint({ size = 220, scanning = true, className = '' }) {
  const ridges = useMemo(() => {
    const r = rng(42);
    const out = [];
    for (let i = 0; i < 14; i++) {
      const rx = 10 + i * 5.6;
      const ry = 14 + i * 6.6;
      const cy = 112 - i * 0.6;
      const open = 0.32 + (i % 3) * 0.06; // apertura inferior
      const a0 = Math.PI / 2 + open;
      const a1 = Math.PI / 2 - open + Math.PI * 2;
      const pts = [];
      for (let a = a0; a <= a1; a += 0.08) {
        const wob = 1 + Math.sin(a * 3 + i) * 0.025;
        pts.push([100 + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]);
      }
      const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
      const gap = 8 + Math.floor(r() * 20);
      const dash = `${30 + Math.floor(r() * 90)} ${gap} ${20 + Math.floor(r() * 60)} ${4 + Math.floor(r() * 8)}`;
      out.push({ d, dash, o: 0.55 + r() * 0.45 });
    }
    return out;
  }, []);
  return (
    <div className={`fp ${scanning ? 'is-scanning' : ''} ${className}`} style={{ width: size, height: size * 1.15 }}>
      <svg viewBox="0 0 200 230" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id="fpg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#A78BFA" />
            <stop offset="1" stopColor="#6D28D9" />
          </linearGradient>
          <filter id="fpglow">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g fill="none" stroke="url(#fpg)" strokeWidth="2.4" strokeLinecap="round" filter="url(#fpglow)">
          {ridges.map((rd, i) => (
            <path key={i} d={rd.d} strokeDasharray={rd.dash} opacity={rd.o} />
          ))}
          <ellipse cx="100" cy="108" rx="3.5" ry="7" opacity=".9" />
        </g>
      </svg>
      <span className="fp-scan" />
      <span className="fp-corner tl" />
      <span className="fp-corner tr" />
      <span className="fp-corner bl" />
      <span className="fp-corner br" />
    </div>
  );
}

/* ---------------- Globo digital ---------------- */
export function Globe({ size = 420 }) {
  const dots = useMemo(() => {
    const r = rng(7);
    const arr = [];
    for (let i = 0; i < 260; i++) {
      const lat = Math.asin(2 * r() - 1);
      const lon = r() * Math.PI - Math.PI / 2;
      const x = 200 + 160 * Math.cos(lat) * Math.sin(lon);
      const y = 200 - 160 * Math.sin(lat);
      const z = Math.cos(lat) * Math.cos(lon);
      arr.push({ x, y, o: 0.15 + z * 0.7, s: 0.8 + r() * 1.3 });
    }
    return arr;
  }, []);
  return (
    <svg className="globe" viewBox="0 0 400 400" width={size} height={size} aria-hidden="true">
      <defs>
        <radialGradient id="gl" cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#8B5CF6" stopOpacity=".28" />
          <stop offset=".7" stopColor="#1E1B4B" stopOpacity=".15" />
          <stop offset="1" stopColor="#10121B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="162" fill="url(#gl)" stroke="#8B5CF6" strokeOpacity=".35" />
      <g fill="none" stroke="#8B5CF6" strokeOpacity=".18">
        {[30, 70, 110, 145].map((rx) => (
          <ellipse key={rx} cx="200" cy="200" rx={rx} ry="160" />
        ))}
        {[-110, -60, 0, 60, 110].map((dy) => (
          <ellipse key={dy} cx="200" cy={200 + dy} rx={Math.sqrt(160 * 160 - dy * dy)} ry={Math.sqrt(160 * 160 - dy * dy) * 0.12} />
        ))}
      </g>
      <g fill="#C4B5FD">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.s} opacity={Math.max(0.05, d.o)} />
        ))}
      </g>
      <g fill="none" stroke="#38BDF8" strokeWidth="1.2" className="globe-arcs">
        <path d="M150 250 Q 210 120 300 150" />
        <path d="M150 250 Q 120 160 190 95" />
        <path d="M150 250 Q 240 260 280 230" />
      </g>
      <circle cx="150" cy="250" r="5" fill="#38BDF8" className="pulse-dot" />
      <circle cx="150" cy="250" r="14" fill="none" stroke="#38BDF8" className="pulse-ring" />
      <ellipse cx="200" cy="200" rx="200" ry="44" fill="none" stroke="#8B5CF6" strokeOpacity=".25" transform="rotate(-18 200 200)" />
    </svg>
  );
}

/* ---------------- Anillo de progreso ---------------- */
export function Ring({ value = 0, size = 120, stroke = 9, label, sub, color = '#8B5CF6' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id={`rg${size}`} x1="0" x2="1">
            <stop offset="0" stopColor={color} />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(139,92,246,.15)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#rg${size})`}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * Math.min(100, value)) / 100}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="ring-label">
        <strong>{label ?? `${value}%`}</strong>
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}

/* ---------------- Mapa de Bogotá (estilizado) ---------------- */
export const MAP_POINTS = [
  { id: 'office', x: 214, y: 150, label: 'Oficina · Calle 72', time: 'L–V 08:40' },
  { id: 'home', x: 262, y: 186, label: 'Residencia · Chapinero Alto', time: 'Noches' },
  { id: 'park', x: 238, y: 82, label: 'Parque de la 93', time: 'Sábados' },
  { id: 'bike', x: 186, y: 228, label: 'Ciclovía Cra. 7', time: 'Domingos' },
];

export function CityMap({ reveal = true, compact = false }) {
  return (
    <div className={`citymap ${compact ? 'compact' : ''}`}>
      <svg viewBox="0 0 400 280" width="100%" height="100%" aria-label="Mapa de ubicaciones frecuentes en Bogotá">
        <defs>
          <pattern id="mgrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#8B5CF6" strokeOpacity=".07" />
          </pattern>
          <radialGradient id="mglow" cx="60%" cy="55%" r="50%">
            <stop offset="0" stopColor="#8B5CF6" stopOpacity=".22" />
            <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="280" fill="#0D0F18" />
        <rect width="400" height="280" fill="url(#mgrid)" />
        <rect width="400" height="280" fill="url(#mglow)" />
        {/* Cerros orientales */}
        <g fill="none" stroke="#38BDF8" strokeOpacity=".14">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${318 + i * 12} 0 C ${300 + i * 12} 70, ${338 + i * 12} 140, ${305 + i * 12} 280`} />
          ))}
        </g>
        {/* Manzanas */}
        <g stroke="#24283B" strokeWidth="1">
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 18 + 4} x2="300" y2={i * 18 - 20} />
          ))}
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 18 - 10} y1="0" x2={i * 18 + 20} y2="280" />
          ))}
        </g>
        {/* Vías principales */}
        <g fill="none" strokeLinecap="round">
          <path d="M150 280 C 175 200, 205 120, 236 0" stroke="#3B3F5C" strokeWidth="5" />
          <path d="M60 280 C 90 190, 120 110, 140 0" stroke="#3B3F5C" strokeWidth="6" />
          <path d="M0 168 L 300 132" stroke="#3B3F5C" strokeWidth="4" />
          <path d="M0 96 L 300 60" stroke="#2E3250" strokeWidth="3" />
          <path d="M0 236 L 300 200" stroke="#2E3250" strokeWidth="3" />
        </g>
        <g fontFamily="IBM Plex Mono, monospace" fontSize="7.5" fill="#64748B" letterSpacing="1">
          <text x="246" y="20" transform="rotate(-72 246 20)">CARRERA 7</text>
          <text x="22" y="160" transform="rotate(-7 22 160)">CALLE 72</text>
          <text x="104" y="40" transform="rotate(-76 104 40)">AV. CARACAS</text>
          <text x="22" y="90" transform="rotate(-7 22 90)">CALLE 93</text>
          <text x="334" y="22">CERROS</text>
        </g>
        {reveal && (
          <>
            <path
              className="map-route"
              d={`M${MAP_POINTS[1].x} ${MAP_POINTS[1].y} Q 240 170 ${MAP_POINTS[0].x} ${MAP_POINTS[0].y} T ${MAP_POINTS[2].x} ${MAP_POINTS[2].y}`}
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="1.6"
              strokeDasharray="4 5"
            />
            <path className="map-route" d="M186 228 C 196 200, 204 176, 214 150" fill="none" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="2 4" />
            {MAP_POINTS.map((p, i) => (
              <g key={p.id} className="map-pin" style={{ animationDelay: `${i * 0.18}s` }}>
                <circle cx={p.x} cy={p.y} r="16" fill="#8B5CF6" opacity=".12" className="pulse-ring" />
                <path
                  d={`M${p.x} ${p.y} c -7 -9 -9 -12 -9 -16 a 9 9 0 0 1 18 0 c 0 4 -2 7 -9 16z`}
                  fill={p.id === 'bike' ? '#38BDF8' : '#8B5CF6'}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <circle cx={p.x} cy={p.y - 16} r="3" fill="#10121B" />
                {!compact && (() => {
                  const w = p.label.length * 4.6 + 10;
                  const lx = p.x + 12 + w > 392 ? p.x - 12 - w : p.x + 12;
                  return (
                  <g fontFamily="IBM Plex Mono, monospace">
                    <rect x={lx} y={p.y - 30} width={w} height="26" rx="3" fill="#10121B" stroke="#8B5CF6" strokeOpacity=".5" />
                    <text x={lx + 5} y={p.y - 19} fontSize="7.5" fill="#F1F5F9">
                      {p.label}
                    </text>
                    <text x={lx + 5} y={p.y - 9} fontSize="6.5" fill="#38BDF8">
                      {p.time}
                    </text>
                  </g>
                  );
                })()}
              </g>
            ))}
          </>
        )}
      </svg>
      <div className="map-coords mono">4.6584° N · 74.0548° O</div>
    </div>
  );
}

/* ---------------- Gráfico de actividad ---------------- */
export function ActivityChart({ visible = true, height = 90 }) {
  const max = Math.max(...HOURLY_ACTIVITY);
  return (
    <div className="actchart" style={{ height }}>
      <div className="actchart-bars">
        {HOURLY_ACTIVITY.map((v, h) => (
          <div key={h} className="actchart-col" title={`${h}:00 · ${visible ? v : '?'}`}>
            <span
              className={`actchart-bar ${h >= 21 || h <= 1 ? 'hot' : ''}`}
              style={{ height: visible ? `${(v / max) * 100}%` : '6%', transitionDelay: `${h * 25}ms` }}
            />
          </div>
        ))}
      </div>
      <div className="actchart-axis mono">
        <span>00h</span>
        <span>06h</span>
        <span>12h</span>
        <span>18h</span>
        <span>23h</span>
      </div>
    </div>
  );
}

/* ---------------- Red de conexiones ---------------- */
const NET_NODES = [
  { id: 'locations', icon: 'pin', x: 18, y: 26 },
  { id: 'searches', icon: 'search', x: 82, y: 22 },
  { id: 'transactions', icon: 'card', x: 14, y: 78 },
  { id: 'activity', icon: 'pulse', x: 86, y: 76 },
  { id: 'music', icon: 'music', x: 50, y: 92, dep: 'transactions' },
  { id: 'video', icon: 'play', x: 50, y: 8, dep: 'activity' },
];
export function DataNetwork({ active = {} }) {
  return (
    <div className="datanet">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {NET_NODES.map((n) => {
          const on = active[n.dep || n.id];
          return <line key={n.id} x1="50" y1="50" x2={n.x} y2={n.y} className={on ? 'on' : ''} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <div className="datanet-center">
        <Icon name="user" size={26} />
      </div>
      {NET_NODES.map((n) => {
        const on = active[n.dep || n.id];
        return (
          <div key={n.id} className={`datanet-node ${on ? 'on' : ''}`} style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <Icon name={on ? n.icon : 'lock'} size={15} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Texto tipo terminal ---------------- */
export function TypeLines({ lines, speed = 24, lineDelay = 320, onDone, className = '' }) {
  const [shown, setShown] = useState(['']);
  useEffect(() => {
    let li = 0;
    let ci = 0;
    let cancelled = false;
    let timer;
    const step = () => {
      if (cancelled) return;
      if (li >= lines.length) {
        onDone && onDone();
        return;
      }
      const line = lines[li];
      if (ci <= line.length) {
        setShown((prev) => {
          const n = [...prev];
          n[li] = line.slice(0, ci);
          return n;
        });
        ci++;
        timer = setTimeout(step, speed);
      } else {
        li++;
        ci = 0;
        setShown((prev) => [...prev, '']);
        timer = setTimeout(step, lineDelay);
      }
    };
    step();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={`typelines mono ${className}`}>
      {shown.map((l, i) => (
        <div key={i}>
          {l}
          {i === shown.length - 1 && <span className="caret">▌</span>}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Código de barras ---------------- */
export function Barcode({ width = 120 }) {
  const bars = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 34 }, () => 1 + Math.floor(r() * 3));
  }, []);
  let x = 0;
  return (
    <svg width={width} height="22" viewBox="0 0 120 22" aria-hidden="true">
      {bars.map((w, i) => {
        const el = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="22" fill="#CBD5E1" opacity=".8" /> : null;
        x += w + 0.6;
        return el;
      })}
    </svg>
  );
}

/* ---------------- Contador animado ---------------- */
export function Counter({ value, duration = 700 }) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const from = v;
    const to = value;
    if (from === to) return;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      setV(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{v.toLocaleString('es-CO')}</>;
}
