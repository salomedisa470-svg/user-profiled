import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Feedback, Processing, SysMsg, Bar } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import { sfx } from '../components/sound.js';
import { CLUES, PROFILE_GROUPS, PROFILE_HINT_COST, PROFILE_MAX } from '../data/caseData.js';

export function scoreProfile(sel) {
  const fieldResult = {};
  PROFILE_GROUPS.forEach((g) => {
    if (!g.multi) {
      fieldResult[g.id] = g.options.find((o) => o.id === sel[g.id])?.truth ? 100 : 0;
    } else {
      const truths = g.options.filter((o) => o.truth).map((o) => o.id);
      const picked = sel[g.id] || [];
      const good = picked.filter((p) => truths.includes(p)).length;
      const bad = picked.length - good;
      fieldResult[g.id] = Math.max(0, Math.round(((good - bad) / truths.length) * 100));
    }
  });
  const accuracy = Math.round(Object.values(fieldResult).reduce((a, b) => a + b, 0) / PROFILE_GROUPS.length);
  return { accuracy, fieldResult };
}

export default function Simulator() {
  const { state, dispatch } = useGame();
  const { sel, hints, saved, accuracy, fieldResult } = state.profile;
  const [processing, setProcessing] = useState(false);

  const toggle = (g, id) => {
    if (saved) return;
    sfx.click();
    if (!g.multi) {
      dispatch({ type: 'PROFILE_SELECT', group: g.id, value: sel[g.id] === id ? null : id });
    } else {
      const cur = sel[g.id] || [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= g.max ? cur : [...cur, id];
      dispatch({ type: 'PROFILE_SELECT', group: g.id, value: next });
    }
  };
  const ready = PROFILE_GROUPS.every((g) => (g.multi ? (sel[g.id] || []).length > 0 : !!sel[g.id]));
  const missing = PROFILE_GROUPS.filter((g) => (g.multi ? !(sel[g.id] || []).length : !sel[g.id])).map((g) => g.label.toLowerCase());

  const generate = () => setProcessing(true);
  const done = () => {
    const r = scoreProfile(sel);
    const pts = Math.round((r.accuracy / 100) * PROFILE_MAX);
    r.accuracy >= 60 ? sfx.ok() : sfx.error();
    dispatch({ type: 'PROFILE_SAVE', accuracy: r.accuracy, fieldResult: r.fieldResult, pts });
    setProcessing(false);
  };
  const finish = () => {
    dispatch({ type: 'COMPLETE', id: 'simulator' });
    dispatch({ type: 'GO', stage: 'feed' });
  };
  const label = (g, id) => g.options.find((o) => o.id === id)?.label;

  return (
    <div className="screen">
      <ScreenHead
        num="06"
        kicker="Caso #0842"
        title="Simulador del algoritmo"
        desc="Ahora tú eres el sistema. Selecciona las características que, según la evidencia, describen al usuario. El perfil que generes definirá qué contenido verá."
      />
      <div className="sim-grid">
        <Panel className="sim-evidence" kicker="Evidencia disponible" title="Patrones detectados">
          <ul className="evidence-list">
            {CLUES.map((c) => {
              const st = state.clues[c.id];
              return (
                <li key={c.id}>
                  <div className="ev-head">
                    <Icon name={c.icon} size={15} />
                    <strong>{c.category}</strong>
                  </div>
                  {st?.correct ? <span className="tag">{c.tag}</span> : <span className="tag tag-muted">PATRÓN NO IDENTIFICADO</span>}
                  <ul className="ev-items">
                    {c.items.slice(0, 3).map((it) => (
                      <li key={it.k}>
                        <span className="mono">{it.k}</span> {it.v}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel className="sim-builder" glow kicker="Constructor de perfil" title={saved ? 'Perfil generado' : 'Selecciona características'}>
          {processing ? (
            <Processing
              lines={['Cruzando ubicaciones y horarios…', 'Ponderando intereses declarados e inferidos…', 'Calculando afinidades de consumo…', 'PROFILE GENERATION IN PROGRESS…']}
              duration={2600}
              onDone={done}
            />
          ) : (
            <div className="groups">
              {PROFILE_GROUPS.map((g) => {
                const picked = g.multi ? sel[g.id] || [] : sel[g.id];
                const hinted = hints.includes(g.id);
                return (
                  <div key={g.id} className="group">
                    <div className="group-head">
                      <strong>{g.label}</strong>
                      <span className="mono muted small">{g.multi ? `elige hasta ${g.max} · ${picked.length}/${g.max}` : 'elige una'}</span>
                      {saved ? (
                        <span className={`badge ${fieldResult[g.id] >= 75 ? 'b-green' : fieldResult[g.id] >= 40 ? 'b-amber' : 'b-red'}`}>
                          COINCIDENCIA {fieldResult[g.id]}%
                        </span>
                      ) : (
                        !hinted && (
                          <button
                            className="hint-btn"
                            onClick={() => {
                              sfx.unlock();
                              dispatch({ type: 'PROFILE_HINT', group: g.id, cost: PROFILE_HINT_COST });
                            }}
                          >
                            <Icon name="bulb" size={14} /> Pista <span className="mono">−{PROFILE_HINT_COST}</span>
                          </button>
                        )
                      )}
                    </div>
                    {hinted && !saved && (
                      <div className="hint-box">
                        <Icon name="bulb" size={14} /> {g.hint}
                      </div>
                    )}
                    <div className="chips">
                      {g.options.map((o) => {
                        const on = g.multi ? picked.includes(o.id) : picked === o.id;
                        const full = g.multi && !on && picked.length >= g.max;
                        return (
                          <button key={o.id} className={`chip ${on ? 'on' : ''}`} disabled={saved || full} onClick={() => toggle(g, o.id)} aria-pressed={on}>
                            {on && <Icon name="check" size={13} stroke={2.4} />}
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {!processing && !saved && (
            <div className="quiz-actions end">
              {!ready && <span className="muted small">Falta: {missing.join(', ')}</span>}
              <Btn onClick={generate} disabled={!ready} icon="cpu">
                Generar perfil
              </Btn>
            </div>
          )}
          {saved && (
            <>
              <Feedback ok={accuracy >= 60} title={`Precisión del perfil: ${accuracy}% · +${Math.round((accuracy / 100) * PROFILE_MAX)}`}>
                {accuracy >= 85
                  ? 'Tu perfil es muy preciso. Así de exacto puede llegar a ser un sistema con unos pocos datos cotidianos.'
                  : accuracy >= 60
                    ? 'Tu perfil acierta en lo esencial, pero tiene errores. Los algoritmos también se equivocan, y esos errores igual se usan para decidir qué ves.'
                    : 'Tu perfil tiene muchas suposiciones erradas. Aun así, un sistema real lo usaría para recomendar contenido: el error también tiene consecuencias.'}
              </Feedback>
              <div className="quiz-actions end">
                <Btn onClick={finish}>Personalizar el feed</Btn>
              </div>
            </>
          )}
        </Panel>

        <Panel className="sim-preview" kicker="Vista previa" title={state.analyst ? `Perfil según ${state.analyst}` : 'Perfil en construcción'}>
          <div className="preview-avatar">
            <Avatar person="unknown" size={110} scanned={!saved} />
          </div>
          <SysMsg tone={saved ? 'cyan' : 'violet'}>{saved ? 'PERFIL GUARDADO EN EL SISTEMA' : 'PROFILE GENERATION IN PROGRESS…'}</SysMsg>
          <dl className="preview-dl">
            {PROFILE_GROUPS.map((g) => {
              const v = g.multi ? (sel[g.id] || []).map((id) => label(g, id)) : label(g, sel[g.id]);
              const empty = g.multi ? !v.length : !v;
              return (
                <div key={g.id}>
                  <dt className="mono">{g.label.toUpperCase()}</dt>
                  <dd>
                    {empty ? (
                      <span className="redacted">██████</span>
                    ) : g.multi ? (
                      <span className="mini-tags">
                        {v.map((x) => (
                          <span key={x}>{x}</span>
                        ))}
                      </span>
                    ) : (
                      v
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
          <Bar
            label="Datos completos"
            value={Math.round((PROFILE_GROUPS.filter((g) => (g.multi ? (sel[g.id] || []).length : sel[g.id])).length / PROFILE_GROUPS.length) * 100)}
          />
        </Panel>
      </div>
      <div className="screen-foot">
        <Btn variant="ghost" iconLeft="back" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
          Centro de control
        </Btn>
      </div>
    </div>
  );
}
