import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, SysMsg } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { Globe } from '../components/Visuals.jsx';
import { sfx } from '../components/sound.js';
import { REFLECTION, REFLECTION_POINTS, CORE_MESSAGE } from '../data/caseData.js';

export default function Reflection() {
  const { state, dispatch } = useGame();
  const { answers, text, done } = state.reflection;

  const set = (id, value) => !done && dispatch({ type: 'REFLECT_ANSWER', id, value });
  const toggleMulti = (q, opt) => {
    const cur = answers[q.id] || [];
    let next;
    if (opt === 'Ninguno') next = cur.includes('Ninguno') ? [] : ['Ninguno'];
    else next = cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur.filter((x) => x !== 'Ninguno'), opt];
    set(q.id, next);
  };
  const answered = (q) => (q.type === 'multi' ? (answers[q.id] || []).length > 0 : answers[q.id] != null);
  const complete = REFLECTION.every(answered);

  const submit = () => {
    sfx.reveal();
    dispatch({ type: 'REFLECT_DONE', pts: REFLECTION.length * REFLECTION_POINTS });
  };

  return (
    <div className="screen">
      <ScreenHead num="10" kicker="Cierre del caso" title="Reflexión final" desc="No hay respuestas incorrectas: cada respuesta completa suma puntos. Lo que importa es lo que te llevas de esta investigación." />
      <div className="reflect-grid">
        <Panel className="reflect-hero" glow>
          <div className="reflect-globe" aria-hidden="true">
            <Globe size={260} />
          </div>
          <h2 className="reflect-title">La información también es poder.</h2>
          <p>
            Durante esta investigación pensaste como un algoritmo: recopilaste, interpretaste, perfilaste y recomendaste. Las plataformas hacen lo mismo
            con millones de personas, cada segundo.
          </p>
          <p className="muted">¿Hasta qué punto estamos dispuestos a compartir? ¿Quién decide lo que vemos?</p>
        </Panel>

        <div className="reflect-qs">
          {REFLECTION.map((q, qi) => (
            <Panel key={q.id} className={`reflect-q ${answered(q) ? 'answered' : ''}`}>
              <div className="mono kicker">
                PREGUNTA {qi + 1}/{REFLECTION.length} {answered(q) && <Icon name="check" size={13} stroke={2.4} />}
              </div>
              <p className="q-prompt">{q.prompt}</p>
              {q.type === 'single' && (
                <div className="options">
                  {q.options.map((o, i) => (
                    <button key={o} className={`option ${answers[q.id] === i ? 'selected' : ''}`} disabled={done} onClick={() => set(q.id, i)}>
                      <span className="option-dot" />
                      {o}
                    </button>
                  ))}
                </div>
              )}
              {q.type === 'multi' && (
                <div className="chips">
                  {q.options.map((o) => {
                    const on = (answers[q.id] || []).includes(o);
                    return (
                      <button key={o} className={`chip ${on ? 'on' : ''}`} disabled={done} onClick={() => toggleMulti(q, o)} aria-pressed={on}>
                        {on && <Icon name="check" size={13} stroke={2.4} />}
                        {o}
                      </button>
                    );
                  })}
                </div>
              )}
              {q.type === 'scale' && (
                <div className="scale">
                  <span className="small muted">{q.min}</span>
                  <div className="scale-btns">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} className={`scale-btn mono ${answers[q.id] === n ? 'on' : ''}`} disabled={done} onClick={() => set(q.id, n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                  <span className="small muted">{q.max}</span>
                </div>
              )}
              {done && <p className="reflect-note">{q.note}</p>}
            </Panel>
          ))}

          <Panel className="reflect-q">
            <div className="mono kicker">TU REFLEXIÓN (OPCIONAL)</div>
            <p className="q-prompt">¿Qué te llevas de esta investigación?</p>
            <textarea
              rows={3}
              value={text}
              disabled={done}
              maxLength={600}
              placeholder="Escribe una idea, una pregunta o algo que vas a hacer distinto…"
              onChange={(e) => dispatch({ type: 'REFLECT_TEXT', text: e.target.value })}
            />
          </Panel>

          {!done ? (
            <div className="quiz-actions end">
              {!complete && <span className="muted small">Responde las {REFLECTION.length} preguntas para cerrar el caso.</span>}
              <Btn className="btn-lg" onClick={submit} disabled={!complete}>
                Cerrar el caso
              </Btn>
            </div>
          ) : (
            <Panel glow className="core-msg">
              <SysMsg tone="cyan">MENSAJE CENTRAL</SysMsg>
              <p>{CORE_MESSAGE}</p>
              <div className="quiz-actions end">
                <Btn
                  className="btn-lg"
                  icon="trophy"
                  onClick={() => {
                    dispatch({ type: 'COMPLETE', id: 'reflection' });
                    dispatch({ type: 'GO', stage: 'results' });
                  }}
                >
                  Ver resultados
                </Btn>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
