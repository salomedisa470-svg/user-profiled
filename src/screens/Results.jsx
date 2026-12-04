import { useEffect } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Bar, SysMsg, useElapsed } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { Ring, Counter } from '../components/Visuals.jsx';
import { MODULE_INFO, MAX_SCORE, REFLECTION } from '../data/caseData.js';

function rank(pct) {
  if (pct >= 90) return { t: 'Algoritmo maestro', d: 'Tu precisión inquieta: así de bien puede conocernos un sistema.' };
  if (pct >= 75) return { t: 'Analista senior', d: 'Detectaste los patrones clave y construiste un perfil sólido.' };
  if (pct >= 55) return { t: 'Analista', d: 'Resolviste el caso con algunas inferencias erradas.' };
  return { t: 'Analista en formación', d: 'El caso está cerrado, pero quedaron pistas por interpretar.' };
}

export default function Results() {
  const { state, dispatch } = useGame();
  const elapsed = useElapsed(state.startedAt, state.finishedAt || Date.now());
  const pct = Math.round((state.score / MAX_SCORE) * 100);
  const ten = ((state.score / MAX_SCORE) * 10).toFixed(1);
  const r = rank(pct);
  const commitments = state.reflection.answers.r4 || [];

  useEffect(() => {
    if (!state.done.results) dispatch({ type: 'COMPLETE', id: 'results' });
  }, [state.done.results, dispatch]);

  const badges = [
    { on: true, icon: 'search', t: 'Pistas recopiladas' },
    { on: state.profile.saved, icon: 'cpu', t: 'Perfil construido' },
    { on: state.identity.solved, icon: 'user', t: 'Identidad descubierta' },
    { on: state.identity.attempts === 1 && !state.identity.hintUsed, icon: 'target', t: 'Identificación al primer intento' },
    { on: state.feed.opposite, icon: 'users', t: 'Rompiste la burbuja' },
    { on: state.profile.hints.length === 0, icon: 'shield', t: 'Sin pistas en el simulador' },
  ];

  return (
    <div className="screen">
      <ScreenHead num="11" kicker="Informe final · Caso #0842" title="Resultados de tu investigación" desc={state.analyst ? `Analista: ${state.analyst}` : undefined} />
      <div className="results-grid">
        <Panel glow className="res-score">
          <Ring value={pct} size={170} stroke={11} label={`${ten}`} sub="/ 10" />
          <div>
            <div className="mono kicker">PUNTUACIÓN FINAL</div>
            <div className="res-big mono">
              <Counter value={state.score} /> <span>/ {MAX_SCORE}</span>
            </div>
            <div className="res-rank">
              <Icon name="trophy" size={22} />
              <div>
                <strong>{r.t}</strong>
                <p>{r.d}</p>
              </div>
            </div>
            <div className="mission mono">
              <Icon name="check" size={16} stroke={2.6} /> MISIÓN COMPLETADA · TIEMPO {elapsed}
            </div>
          </div>
        </Panel>

        <Panel className="res-break" kicker="Desglose" title="Puntuación por módulo">
          {Object.entries(MODULE_INFO).map(([k, m]) => (
            <Bar key={k} label={m.title} value={Math.round(((state.scoreBy[k] || 0) / m.max) * 100)} right={`${state.scoreBy[k] || 0}/${m.max}`} />
          ))}
          <div className="res-stats mono">
            <div>
              <span>PRECISIÓN DEL PERFIL</span>
              <b>{state.profile.accuracy}%</b>
            </div>
            <div>
              <span>RELEVANCIA DEL FEED</span>
              <b>{state.feed.relevance}%</b>
            </div>
            <div>
              <span>DIVERSIDAD DEL FEED</span>
              <b>{state.feed.diversity}%</b>
            </div>
            <div>
              <span>INTENTOS DE IDENTIFICACIÓN</span>
              <b>{state.identity.attempts}</b>
            </div>
          </div>
        </Panel>

        <Panel className="res-badges" kicker="Logros">
          <div className="badges">
            {badges.map((b) => (
              <div key={b.t} className={`achv ${b.on ? 'on' : ''}`}>
                <Icon name={b.on ? b.icon : 'lock'} size={18} />
                <span>{b.t}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="res-commit" kicker="Tus compromisos" title="Para tu vida digital">
          {commitments.length ? (
            <ul className="commit-list">
              {commitments.map((c) => (
                <li key={c}>
                  <Icon name="shield" size={15} /> {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Sin compromisos registrados.</p>
          )}
          {state.reflection.text && <blockquote className="your-words">«{state.reflection.text}»</blockquote>}
        </Panel>

        <Panel glow className="res-final">
          <h2 className="logo-md">
            USER_<span>PR0F1L3D</span>
          </h2>
          <div className="motto mono">CONOCE · CUESTIONA · DECIDE</div>
          <p>
            Ahora sabes más sobre cómo los algoritmos influyen en tu vida digital. Sé consciente, protege tus datos y decide qué compartes.
          </p>
          <SysMsg tone="cyan">GRACIAS POR PARTICIPAR · {REFLECTION.length} REFLEXIONES REGISTRADAS</SysMsg>
          <div className="res-actions">
            <Btn variant="ghost" iconLeft="grid" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
              Revisar el caso
            </Btn>
            <Btn
              icon="restart"
              onClick={() => {
                dispatch({ type: 'RESET' });
                window.scrollTo(0, 0);
              }}
            >
              Reiniciar experiencia
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
