import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, SysMsg } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import { sfx } from '../components/sound.js';
import { TRUE_IDENTITY, PROFILE_GROUPS } from '../data/caseData.js';

export default function Reveal() {
  const { state, dispatch } = useGame();
  const [flipped, setFlipped] = useState({});
  const sel = state.profile.sel;
  const T = TRUE_IDENTITY;

  const rows = PROFILE_GROUPS.map((g) => {
    const truth = g.options.filter((o) => o.truth).map((o) => o.label);
    const mine = g.multi ? (sel[g.id] || []).map((id) => g.options.find((o) => o.id === id)) : [g.options.find((o) => o.id === sel[g.id])].filter(Boolean);
    return { g, truth, mine };
  });
  const allFlipped = T.unseen.every((_, i) => flipped[i]);

  return (
    <div className="screen">
      <ScreenHead num="09" kicker="Caso #0842 · Cerrado" title="Identidad revelada" desc="Con base en las pistas recolectadas, esta es la persona detrás del perfil." right={<div className="confidence mono">NIVEL DE CONFIANZA: 92%</div>} />

      <div className="reveal-grid">
        <Panel className="reveal-id" glow>
          <div className="reveal-top">
            <Avatar person="laura" size={140} />
            <div>
              <SysMsg tone="cyan">IDENTITY REVEALED.</SysMsg>
              <h2 className="reveal-name">{T.name}</h2>
              <div className="mono reveal-meta">
                <span>{T.age} AÑOS</span>
                <span>
                  <Icon name="pin" size={13} /> {T.city}
                </span>
              </div>
              <p className="cand-occ">{T.occupation}</p>
            </div>
          </div>
          <div className="kicker mono">RESUMEN DEL PERFIL</div>
          <p>{T.summary}</p>
        </Panel>

        <Panel className="reveal-ev" kicker="Evidencias que confirman" title="Así llegaste a ella">
          <ul className="ev-confirm">
            {T.evidence.map((e) => (
              <li key={e.text}>
                <span className="ok-dot">
                  <Icon name="check" size={13} stroke={2.6} />
                </span>
                <div>
                  <span>{e.text}</span>
                  <span className="mono muted small">FUENTE: {e.clue.toUpperCase()}</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="reveal-compare" kicker="Tu perfil frente a la persona real" title={`Precisión del perfil: ${state.profile.accuracy}%`}>
          <div className="compare">
            <div className="compare-row compare-head mono">
              <span>Rasgo</span>
              <span>Tu algoritmo dijo</span>
              <span>Realidad</span>
            </div>
            {rows.map(({ g, truth, mine }) => (
              <div key={g.id} className="compare-row">
                <span className="compare-k">{g.label}</span>
                <span className="compare-mine">
                  {mine.length ? (
                    mine.map((o) => (
                      <em key={o.id} className={o.truth ? 'hit' : 'miss'}>
                        <Icon name={o.truth ? 'check' : 'x'} size={12} stroke={2.6} /> {o.label}
                      </em>
                    ))
                  ) : (
                    <em className="miss">Sin dato</em>
                  )}
                </span>
                <span className="compare-truth">{truth.join(' · ')}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="reveal-human" glow kicker="¿Algoritmo o persona?" title="Lo que el algoritmo no vio">
          <p className="muted">
            Un perfil predice, pero no explica. Toca cada tarjeta para ver la diferencia entre la etiqueta del sistema y la vida de Laura.
          </p>
          <div className="flips">
            {T.unseen.map((u, i) => (
              <button
                key={u.label}
                className={`flip ${flipped[i] ? 'flipped' : ''}`}
                onClick={() => {
                  sfx.click();
                  setFlipped((f) => ({ ...f, [i]: !f[i] }));
                }}
                aria-pressed={!!flipped[i]}
              >
                <div className="flip-inner">
                  <div className="flip-face front">
                    <span className="mono kicker">
                      <Icon name="cpu" size={13} /> ETIQUETA DEL SISTEMA
                    </span>
                    <strong>{u.label}</strong>
                    <p>{u.algo}</p>
                    <span className="mono flip-hint">TOCA PARA VER A LA PERSONA →</span>
                  </div>
                  <div className="flip-face back">
                    <span className="mono kicker">
                      <Icon name="user" size={13} /> LA PERSONA
                    </span>
                    <strong>{u.label}</strong>
                    <p>{u.human}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {allFlipped && (
            <p className="insight">
              <Icon name="spark" size={16} /> Las inferencias pueden acertar en los datos y equivocarse en el sentido. Aun así, son las que deciden qué ve
              Laura, qué le ofrecen y cómo la clasifican.
            </p>
          )}
        </Panel>
      </div>

      <div className="screen-foot">
        <Btn variant="ghost" iconLeft="back" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
          Centro de control
        </Btn>
        <Btn
          className="btn-lg"
          onClick={() => {
            dispatch({ type: 'COMPLETE', id: 'reveal' });
            dispatch({ type: 'GO', stage: 'reflection' });
          }}
        >
          Ir a la reflexión final
        </Btn>
      </div>
    </div>
  );
}
