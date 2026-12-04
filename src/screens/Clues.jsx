import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Feedback, SysMsg } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { CityMap } from '../components/Visuals.jsx';
import { sfx } from '../components/sound.js';
import { CLUES } from '../data/caseData.js';

function ClueCard({ clue, index }) {
  const { state, dispatch } = useGame();
  const st = state.clues[clue.id];
  const [decrypting, setDecrypting] = useState(false);
  const [metaOpen, setMetaOpen] = useState(false);
  const [pick, setPick] = useState(null);

  const unlock = () => {
    setDecrypting(true);
    sfx.scan();
    setTimeout(() => {
      setDecrypting(false);
      sfx.unlock();
      dispatch({ type: 'CLUE_UNLOCK', id: clue.id, label: clue.category });
    }, 1300);
  };
  const answer = () => {
    if (pick === null) return;
    const correct = pick === clue.correct;
    correct ? sfx.ok() : sfx.error();
    dispatch({ type: 'CLUE_ANSWER', id: clue.id, answer: pick, correct, label: clue.category });
  };

  const answered = st?.answer != null;

  return (
    <article className={`clue ${st?.unlocked ? 'unlocked' : 'locked'} ${decrypting ? 'decrypting' : ''}`}>
      <header className="clue-head">
        <div className="clue-ico">
          <Icon name={clue.icon} size={18} />
        </div>
        <div>
          <div className="mono clue-num">PISTA {index + 1} DE {CLUES.length}</div>
          <h3>{clue.category}</h3>
        </div>
        <span className={`badge ${answered ? (st.correct ? 'b-green' : 'b-red') : st?.unlocked ? 'b-cyan' : ''}`}>
          {answered ? (st.correct ? 'ANALIZADA' : 'REVISAR') : st?.unlocked ? 'NUEVA' : 'CIFRADA'}
        </span>
      </header>

      {!st?.unlocked ? (
        <div className="clue-locked">
          <div className="cipher mono" aria-hidden="true">
            {['8F3A··C1E9 ▒▒▒▒▒▒ 77D0', '░░░ 2B·91·FF ▒▒▒▒▒▒▒', 'E4C7 ▒▒▒▒ 0A·3D·5E ░░', '▒▒▒▒▒▒ 61F2··B8 ▒▒▒▒'].map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
          {decrypting && <span className="decrypt-scan" />}
          <Btn onClick={unlock} disabled={decrypting} icon="unlock">
            {decrypting ? 'Desencriptando…' : 'Desencriptar pista'}
          </Btn>
        </div>
      ) : (
        <div className="clue-body">
          <div className="mono clue-source">{clue.source}</div>
          {clue.id === 'locations' && (
            <div className="clue-map">
              <CityMap />
            </div>
          )}
          <ul className="clue-items">
            {clue.items.map((it) => (
              <li key={it.k}>
                <span className="mono">{it.k}</span>
                <span>{it.v}</span>
              </li>
            ))}
          </ul>

          <button className={`disclosure ${metaOpen ? 'open' : ''}`} onClick={() => setMetaOpen((o) => !o)} aria-expanded={metaOpen}>
            <Icon name="eye" size={15} />
            Lo que la plataforma registra sin que lo notes
            <Icon name="down" size={15} className="disc-arrow" />
          </button>
          {metaOpen && (
            <ul className="meta-list">
              {clue.metadata.map((m) => (
                <li key={m}>
                  <Icon name="chevron" size={13} /> {m}
                </li>
              ))}
            </ul>
          )}

          <div className="clue-q">
            <div className="mono kicker">INFERENCIA</div>
            <p className="q-prompt">{clue.question}</p>
            <div className="options">
              {clue.options.map((o, i) => {
                const chosen = answered ? st.answer === i : pick === i;
                const cls = answered ? (i === clue.correct ? 'correct' : chosen ? 'wrong' : 'dim') : chosen ? 'selected' : '';
                return (
                  <button key={i} className={`option ${cls}`} disabled={answered} onClick={() => setPick(i)}>
                    <span className="option-dot" />
                    {o}
                  </button>
                );
              })}
            </div>
            {!answered ? (
              <Btn small onClick={answer} disabled={pick === null}>
                Confirmar inferencia
              </Btn>
            ) : (
              <>
                <Feedback ok={st.correct} title={st.correct ? '¡Patrón identificado! +100' : 'Inferencia incorrecta'}>
                  {clue.feedback}
                </Feedback>
                {st.correct && <span className="tag tag-lg">{clue.tag}</span>}
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function Clues() {
  const { state, dispatch } = useGame();
  const answeredCount = CLUES.filter((c) => state.clues[c.id]?.answer != null).length;
  const allDone = answeredCount === CLUES.length;
  const finish = () => {
    dispatch({ type: 'COMPLETE', id: 'clues' });
    dispatch({ type: 'GO', stage: 'analysis' });
  };
  return (
    <div className="screen">
      <ScreenHead
        num="04"
        kicker="Caso #0842"
        title="Recolección de pistas"
        desc="Desencripta cada fuente de datos, revisa la información y deduce qué revela sobre el usuario. Cada inferencia correcta suma 100 puntos."
        right={
          <div className="pager">
            <span className="mono">
              PISTAS {answeredCount} DE {CLUES.length}
            </span>
            <div className="dots">
              {CLUES.map((c) => (
                <span key={c.id} className={state.clues[c.id]?.answer != null ? 'on' : state.clues[c.id]?.unlocked ? 'half' : ''} />
              ))}
            </div>
          </div>
        }
      />
      <div className="clues-grid">
        {CLUES.map((c, i) => (
          <ClueCard key={c.id} clue={c} index={i} />
        ))}
      </div>
      <div className="screen-foot">
        <Btn variant="ghost" iconLeft="back" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
          Centro de control
        </Btn>
        {allDone ? (
          <Btn className="btn-lg" onClick={finish}>
            Analizar pistas y continuar
          </Btn>
        ) : (
          <SysMsg>ANALYZING DIGITAL FOOTPRINT… {answeredCount}/{CLUES.length}</SysMsg>
        )}
      </div>
    </div>
  );
}
