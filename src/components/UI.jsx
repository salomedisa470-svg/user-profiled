import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { sfx } from './sound.js';
import { Counter } from './Visuals.jsx';
import { useGame, isUnlocked, progressPct } from '../state/game.jsx';
import { STAGES } from '../data/caseData.js';

export function Btn({ children, variant = 'primary', icon = 'arrow', iconLeft, onClick, disabled, className = '', small, type = 'button', ...rest }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${small ? 'btn-sm' : ''} ${className}`}
      disabled={disabled}
      onClick={(e) => {
        if (disabled) return;
        sfx.click();
        onClick && onClick(e);
      }}
      {...rest}
    >
      {iconLeft && <Icon name={iconLeft} size={small ? 14 : 17} />}
      <span>{children}</span>
      {icon && !iconLeft && <Icon name={icon} size={small ? 14 : 17} />}
    </button>
  );
}

export function Panel({ children, className = '', title, kicker, right, glow, ...rest }) {
  return (
    <section className={`panel ${glow ? 'panel-glow' : ''} ${className}`} {...rest}>
      {(title || kicker || right) && (
        <header className="panel-head">
          <div>
            {kicker && <div className="kicker">{kicker}</div>}
            {title && <h3 className="panel-title">{title}</h3>}
          </div>
          {right}
        </header>
      )}
      {children}
    </section>
  );
}

export function ScreenHead({ num, kicker, title, desc, right }) {
  return (
    <div className="screen-head">
      <div>
        <div className="kicker">
          <span className="mono num">{num}</span> {kicker}
        </div>
        <h1 className="screen-title">{title}</h1>
        {desc && <p className="screen-desc">{desc}</p>}
      </div>
      {right}
    </div>
  );
}

export function SysMsg({ children, tone = 'violet' }) {
  return <div className={`sysmsg sysmsg-${tone} mono`}>{children}</div>;
}

export function Feedback({ ok, title, children }) {
  return (
    <div className={`feedback ${ok ? 'ok' : 'bad'}`} role="status">
      <div className="feedback-ico">
        <Icon name={ok ? 'check' : 'x'} size={18} stroke={2.4} />
      </div>
      <div>
        <strong>{title || (ok ? '¡Correcto!' : 'Incorrecto')}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function Bar({ value, label, right }) {
  return (
    <div className="bar">
      {(label || right) && (
        <div className="bar-top">
          <span>{label}</span>
          <span className="mono">{right ?? `${value}%`}</span>
        </div>
      )}
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

const NAV = [
  { id: 'dashboard', label: 'Centro de control' },
  { id: 'clues', label: 'Pistas' },
  { id: 'analysis', label: 'Análisis' },
  { id: 'simulator', label: 'Perfil' },
  { id: 'feed', label: 'Feed' },
  { id: 'identity', label: 'Identidad' },
  { id: 'reflection', label: 'Reflexión' },
  { id: 'results', label: 'Informe' },
];

export function TopBar() {
  const { state, dispatch } = useGame();
  const [open, setOpen] = useState(false);
  const stage = STAGES.find((s) => s.id === state.stage);
  const pct = progressPct(state);
  const go = (id) => {
    if (!isUnlocked(state, id)) return;
    sfx.click();
    setOpen(false);
    dispatch({ type: 'GO', stage: id });
  };
  return (
    <header className="topbar">
      <div className="topbar-row">
        <button className="brand" onClick={() => go('dashboard')} aria-label="Ir al centro de control">
          USER_<span>PR0F1L3D</span>
        </button>
        <nav className={`topnav ${open ? 'open' : ''}`} aria-label="Secciones de la investigación">
          {NAV.map((n) => {
            const unlocked = isUnlocked(state, n.id);
            const done = state.done[n.id];
            return (
              <button
                key={n.id}
                className={`topnav-item ${state.stage === n.id ? 'active' : ''} ${done ? 'done' : ''}`}
                disabled={!unlocked}
                onClick={() => go(n.id)}
                title={unlocked ? n.label : 'Bloqueado: completa la etapa anterior'}
              >
                {!unlocked && <Icon name="lock" size={12} />}
                {done && <Icon name="check" size={12} stroke={2.4} />}
                {n.label}
              </button>
            );
          })}
        </nav>
        <div className="topbar-right">
          <div className="score-chip mono" title="Puntuación acumulada">
            <span className="score-label">PTS</span>
            <strong>
              <Counter value={state.score} />
            </strong>
          </div>
          <button
            className="icon-btn"
            onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}
            aria-label={state.sound ? 'Silenciar sonidos' : 'Activar sonidos'}
            title={state.sound ? 'Silenciar' : 'Activar sonido'}
          >
            <Icon name={state.sound ? 'sound' : 'mute'} />
          </button>
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Abrir menú">
            <Icon name={open ? 'x' : 'menu'} />
          </button>
        </div>
      </div>
      <div className="progress-strip">
        <div className="progress-meta mono">
          <span>
            {stage?.num} · {stage?.label?.toUpperCase()}
          </span>
          <span>PROGRESO {pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
          {STAGES.map((s, i) => (
            <span key={s.id} className={`progress-tick ${state.stage === s.id ? 'cur' : ''}`} style={{ left: `${(i / (STAGES.length - 1)) * 100}%` }} />
          ))}
        </div>
      </div>
    </header>
  );
}

// Notificaciones del sistema cuando cambia el registro de actividad
export function Toasts() {
  const { state } = useGame();
  const [items, setItems] = useState([]);
  const last = useRef(state.log[0]?.t);
  useEffect(() => {
    const top = state.log[0];
    if (!top || top.t === last.current) return;
    last.current = top.t;
    const id = top.t + Math.random();
    setItems((it) => [...it.slice(-2), { ...top, id }]);
    setTimeout(() => setItems((it) => it.filter((x) => x.id !== id)), 3200);
  }, [state.log]);
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.pts > 0 ? 'pos' : t.pts < 0 ? 'neg' : ''}`}>
          <span className="toast-dot" />
          <span>{t.text}</span>
          {t.pts !== 0 && (
            <strong className="mono">
              {t.pts > 0 ? '+' : ''}
              {t.pts}
            </strong>
          )}
        </div>
      ))}
    </div>
  );
}

export function useElapsed(start, end) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (end) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [end]);
  if (!start) return '00:00:00';
  const ms = (end || now) - start;
  const s = Math.floor(ms / 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function Processing({ lines, duration = 2200, onDone }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    sfx.scan();
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const v = Math.min(1, (t - t0) / duration);
      setP(v);
      if (v < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => onDone && onDone(), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shown = Math.ceil(p * lines.length);
  return (
    <div className="processing">
      <div className="processing-ring">
        <span />
        <Icon name="cpu" size={30} />
      </div>
      <div className="processing-lines">
        {lines.map((l, i) => (
          <div key={i} className={`processing-line ${i < shown ? 'on' : ''}`}>
            <Icon name={i < shown - 1 || p === 1 ? 'check' : 'spark'} size={15} />
            <span className="mono">{l}</span>
          </div>
        ))}
        <Bar value={Math.round(p * 100)} />
      </div>
    </div>
  );
}
