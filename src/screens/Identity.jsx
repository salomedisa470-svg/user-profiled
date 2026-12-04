import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Feedback, Bar, SysMsg, Processing } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import { sfx } from '../components/sound.js';
import { CANDIDATES, CLUES, IDENTITY_POINTS, IDENTITY_HINT_COST } from '../data/caseData.js';

export default function Identity() {
  const { state, dispatch } = useGame();
  const { discarded, hintUsed, solved, attempts } = state.identity;
  const [pick, setPick] = useState(null);
  const [lastWrong, setLastWrong] = useState(null);
  const [revealing, setRevealing] = useState(false);
  const [openFile, setOpenFile] = useState(null);

  const confirm = () => {
    const c = CANDIDATES.find((x) => x.id === pick);
    if (!c) return;
    if (c.correct) {
      setRevealing(true);
      dispatch({ type: 'ID_GUESS', id: c.id, correct: true, pts: IDENTITY_POINTS[Math.min(attempts, IDENTITY_POINTS.length - 1)], name: c.name });
    } else {
      sfx.error();
      setLastWrong(c);
      dispatch({ type: 'ID_GUESS', id: c.id, correct: false, name: c.name });
    }
    setPick(null);
  };
  const potential = IDENTITY_POINTS[Math.min(attempts, IDENTITY_POINTS.length - 1)];

  return (
    <div className="screen">
      <ScreenHead
        num="08"
        kicker="Caso #0842"
        title="Descubrimiento de identidad"
        desc="Cuatro personas comparten rasgos con el perfil. Revisa sus expedientes, crúzalos con las pistas y señala al usuario correcto. Cada error reduce la puntuación."
        right={
          <div className="pager">
            <span className="mono">INTENTOS: {attempts}</span>
            <span className="mono c-violet">EN JUEGO: {solved ? '—' : `${potential} PTS`}</span>
          </div>
        }
      />

      {revealing || solved ? (
        <Panel glow className="id-processing">
          {revealing ? (
            <Processing
              lines={['Cruzando huella geográfica…', 'Comparando patrones de consumo…', 'Verificando coincidencias de intereses…', 'IDENTITY REVEALED.']}
              duration={2400}
              onDone={() => {
                sfx.reveal();
                setRevealing(false);
              }}
            />
          ) : (
            <div className="id-solved">
              <Avatar person="laura" size={120} />
              <div>
                <SysMsg tone="cyan">IDENTITY REVEALED.</SysMsg>
                <h2 className="screen-title">Identificación confirmada</h2>
                <p>
                  Lo lograste en {attempts} intento{attempts > 1 ? 's' : ''}. +{state.scoreBy.identity + (hintUsed ? IDENTITY_HINT_COST : 0)} puntos
                  {hintUsed ? ` (−${IDENTITY_HINT_COST} por el análisis de coincidencias)` : ''}.
                </p>
                <Btn
                  className="btn-lg"
                  onClick={() => {
                    dispatch({ type: 'COMPLETE', id: 'identity' });
                    dispatch({ type: 'GO', stage: 'reveal' });
                  }}
                >
                  Ver la revelación
                </Btn>
              </div>
            </div>
          )}
        </Panel>
      ) : (
        <div className="id-layout">
          <Panel className="id-clues" kicker="Pistas clave" title="Evidencia del caso">
            <ul className="evidence-compact">
              {CLUES.map((c) => (
                <li key={c.id}>
                  <Icon name={c.icon} size={15} />
                  <div>
                    <strong>{c.category}</strong>
                    <span>{c.items[0].k} · {c.items[0].v}</span>
                    {c.items[1] && (
                      <span>
                        {c.items[1].k} · {c.items[1].v}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {!hintUsed ? (
              <Btn
                variant="ghost"
                icon="bulb"
                onClick={() => {
                  sfx.unlock();
                  dispatch({ type: 'ID_HINT', cost: IDENTITY_HINT_COST });
                }}
                className="w100"
              >
                Análisis de coincidencias (−{IDENTITY_HINT_COST})
              </Btn>
            ) : (
              <SysMsg tone="cyan">ANÁLISIS DE COINCIDENCIAS ACTIVO</SysMsg>
            )}
          </Panel>

          <div className="candidates">
            {CANDIDATES.map((c) => {
              const out = discarded.includes(c.id);
              const on = pick === c.id;
              return (
                <article key={c.id} className={`cand ${on ? 'on' : ''} ${out ? 'out' : ''}`}>
                  <div className="cand-photo">
                    <Avatar person={c.avatar} size={150} />
                    {out && <span className="stamp mono">DESCARTADO</span>}
                  </div>
                  <div className="cand-body">
                    <h3>{c.name}</h3>
                    <div className="cand-meta mono">
                      <span>{c.age} AÑOS</span>
                      <span>
                        <Icon name="pin" size={12} /> {c.city}
                      </span>
                    </div>
                    <p className="cand-occ">{c.occupation}</p>
                    {hintUsed && <Bar label="Coincidencia" value={c.match} />}
                    <button className={`disclosure ${openFile === c.id ? 'open' : ''}`} onClick={() => setOpenFile(openFile === c.id ? null : c.id)} aria-expanded={openFile === c.id}>
                      <Icon name="folder" size={14} /> Ver expediente <Icon name="down" size={14} className="disc-arrow" />
                    </button>
                    {openFile === c.id && (
                      <ul className="cand-traits">
                        {c.traits.map((t) => (
                          <li key={t}>
                            <Icon name="chevron" size={12} /> {t}
                          </li>
                        ))}
                      </ul>
                    )}
                    {out ? (
                      <p className="cand-reason">{c.discard}</p>
                    ) : (
                      <Btn small variant={on ? 'primary' : 'ghost'} icon={on ? 'check' : 'target'} onClick={() => setPick(on ? null : c.id)} className="w100">
                        {on ? 'Seleccionado' : 'Señalar'}
                      </Btn>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="id-confirm">
            {lastWrong && (
              <Feedback ok={false} title={`${lastWrong.name} no es el usuario`}>
                {lastWrong.discard}
              </Feedback>
            )}
            <Btn className="btn-lg" onClick={confirm} disabled={!pick} icon="user">
              Confirmar identificación
            </Btn>
          </div>
        </div>
      )}
      <div className="screen-foot">
        <Btn variant="ghost" iconLeft="back" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
          Centro de control
        </Btn>
      </div>
    </div>
  );
}
