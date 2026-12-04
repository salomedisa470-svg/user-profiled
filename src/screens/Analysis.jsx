import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Feedback, Bar } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { sfx } from '../components/sound.js';
import { QUIZ, QUIZ_POINTS, BINS, CLASSIFY_ITEMS, CLASSIFY_POINTS } from '../data/caseData.js';

function Quiz({ onFinish }) {
  const { state, dispatch } = useGame();
  const firstOpen = QUIZ.findIndex((q) => !state.quiz[q.id]);
  const [idx, setIdx] = useState(firstOpen === -1 ? QUIZ.length - 1 : firstOpen);
  const [pick, setPick] = useState(null);
  const q = QUIZ[idx];
  const ans = state.quiz[q.id];
  const answeredCount = QUIZ.filter((x) => state.quiz[x.id]).length;

  const confirm = () => {
    if (pick === null) return;
    const correct = q.type === 'tf' ? pick === q.correct : pick === q.correct;
    correct ? sfx.ok() : sfx.error();
    dispatch({ type: 'QUIZ_ANSWER', id: q.id, choice: pick, correct, pts: QUIZ_POINTS });
  };
  const next = () => {
    setPick(null);
    if (idx < QUIZ.length - 1) setIdx(idx + 1);
    else onFinish();
  };

  const opts = q.type === 'tf' ? [{ v: true, l: 'Verdadero' }, { v: false, l: 'Falso' }] : q.options.map((l, i) => ({ v: i, l }));
  const chosenVal = ans ? ans.choice : pick;

  return (
    <Panel className="quiz" glow>
      <div className="quiz-top">
        <span className="mono kicker">
          PREGUNTA {idx + 1}/{QUIZ.length} · {q.type === 'tf' ? 'VERDADERO O FALSO' : 'OPCIÓN MÚLTIPLE'}
        </span>
        <div className="quiz-bar">
          <Bar value={(answeredCount / QUIZ.length) * 100} right={`${answeredCount}/${QUIZ.length}`} />
        </div>
      </div>
      <h2 className="q-title">{q.prompt}</h2>
      <div className={`options ${q.type === 'tf' ? 'options-tf' : ''}`}>
        {opts.map((o) => {
          const chosen = chosenVal === o.v;
          const cls = ans ? (o.v === q.correct ? 'correct' : chosen ? 'wrong' : 'dim') : chosen ? 'selected' : '';
          return (
            <button key={String(o.v)} className={`option ${cls}`} disabled={!!ans} onClick={() => setPick(o.v)}>
              <span className="option-dot" />
              {o.l}
            </button>
          );
        })}
      </div>
      {ans && (
        <Feedback ok={ans.correct} title={ans.correct ? `¡Correcto! +${QUIZ_POINTS}` : 'Respuesta incorrecta'}>
          {q.explain}
        </Feedback>
      )}
      <div className="quiz-actions">
        <div className="quiz-nav">
          {QUIZ.map((x, i) => (
            <button
              key={x.id}
              className={`qdot ${i === idx ? 'cur' : ''} ${state.quiz[x.id] ? (state.quiz[x.id].correct ? 'ok' : 'bad') : ''}`}
              onClick={() => {
                setPick(null);
                setIdx(i);
              }}
              aria-label={`Ir a la pregunta ${i + 1}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {!ans ? (
          <Btn onClick={confirm} disabled={pick === null}>
            Confirmar
          </Btn>
        ) : (
          <Btn onClick={next}>{idx < QUIZ.length - 1 ? 'Siguiente pregunta' : 'Ir a la clasificación'}</Btn>
        )}
      </div>
    </Panel>
  );
}

function Classify({ onFinish }) {
  const { state, dispatch } = useGame();
  const { assign, checked, correct } = state.classify;
  const [sel, setSel] = useState(null);
  const unassigned = CLASSIFY_ITEMS.filter((i) => !assign[i.id]);
  const allAssigned = unassigned.length === 0;

  const place = (itemId, bin) => {
    if (checked) return;
    sfx.click();
    dispatch({ type: 'CLASSIFY_ASSIGN', item: itemId, bin });
    setSel(null);
  };
  const check = () => {
    const c = CLASSIFY_ITEMS.filter((i) => assign[i.id] === i.bin).length;
    c >= 6 ? sfx.ok() : sfx.error();
    dispatch({ type: 'CLASSIFY_CHECK', correct: c, total: CLASSIFY_ITEMS.length, pts: c * CLASSIFY_POINTS });
  };

  const Chip = ({ it }) => {
    const ok = checked && assign[it.id] === it.bin;
    const bad = checked && assign[it.id] !== it.bin;
    return (
      <button
        className={`chip-data ${sel === it.id ? 'selected' : ''} ${ok ? 'ok' : ''} ${bad ? 'bad' : ''}`}
        draggable={!checked}
        onDragStart={(e) => e.dataTransfer.setData('text/plain', it.id)}
        onClick={(e) => {
          if (checked) return;
          if (assign[it.id]) {
            e.stopPropagation();
            // Si hay otro dato seleccionado, tocar un dato ubicado equivale a tocar su categoría
            if (sel && sel !== it.id) place(sel, assign[it.id]);
            else dispatch({ type: 'CLASSIFY_ASSIGN', item: it.id, bin: null });
            return;
          }
          setSel(sel === it.id ? null : it.id);
        }}
      >
        {checked && <Icon name={ok ? 'check' : 'x'} size={14} stroke={2.4} />}
        <span className="chip-text">{it.text}</span>
        {bad && <em className="mono">→ {BINS.find((b) => b.id === it.bin).label}</em>}
      </button>
    );
  };

  return (
    <Panel className="classify" glow>
      <div className="quiz-top">
        <span className="mono kicker">CLASIFICACIÓN DE INFORMACIÓN · {CLASSIFY_ITEMS.length} DATOS</span>
      </div>
      <h2 className="q-title">¿De dónde sale cada dato del perfil?</h2>
      <p className="muted">
        Selecciona un dato y luego toca la categoría a la que pertenece (en computador también puedes arrastrarlo). Toca un dato ya ubicado para
        devolverlo.
      </p>
      {!checked && (
        <div className="pool">
          {unassigned.length ? unassigned.map((it) => <Chip key={it.id} it={it} />) : <span className="muted small mono">TODOS LOS DATOS UBICADOS</span>}
        </div>
      )}
      <div className="bins">
        {BINS.map((b) => (
          <div
            key={b.id}
            className={`bin ${sel ? 'targetable' : ''}`}
            onClick={() => sel && place(sel, b.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              place(e.dataTransfer.getData('text/plain'), b.id);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && sel && place(sel, b.id)}
          >
            <div className="bin-head">
              <strong>{b.label}</strong>
              <span>{b.hint}</span>
            </div>
            <div className="bin-items">
              {CLASSIFY_ITEMS.filter((i) => assign[i.id] === b.id).map((it) => (
                <Chip key={it.id} it={it} />
              ))}
            </div>
          </div>
        ))}
      </div>
      {checked ? (
        <>
          <Feedback ok={correct >= 6} title={`${correct}/${CLASSIFY_ITEMS.length} correctas · +${correct * CLASSIFY_POINTS}`}>
            Los datos inferidos son los más delicados: nadie los entrega, el sistema los deduce y luego los usa para decidir qué mostrarte, qué precio
            ofrecerte o qué anuncio enviarte.
          </Feedback>
          <div className="quiz-actions end">
            <Btn onClick={onFinish}>Completar análisis</Btn>
          </div>
        </>
      ) : (
        <div className="quiz-actions end">
          <Btn onClick={check} disabled={!allAssigned}>
            Verificar clasificación
          </Btn>
        </div>
      )}
    </Panel>
  );
}

export default function Analysis() {
  const { state, dispatch } = useGame();
  const quizDone = Object.keys(state.quiz).length === QUIZ.length;
  const [part, setPart] = useState(quizDone ? 'classify' : 'quiz');
  const finish = () => {
    dispatch({ type: 'COMPLETE', id: 'analysis' });
    dispatch({ type: 'GO', stage: 'simulator' });
  };
  return (
    <div className="screen">
      <ScreenHead
        num="05"
        kicker="Caso #0842"
        title="Análisis de información"
        desc="Antes de perfilar, un buen sistema necesita interpretar los datos. Responde las preguntas y clasifica la información según su origen."
      />
      <div className="tabs">
        <button className={`tab ${part === 'quiz' ? 'active' : ''}`} onClick={() => setPart('quiz')}>
          <span className="mono">A</span> Interpretación {quizDone && <Icon name="check" size={14} />}
        </button>
        <button className={`tab ${part === 'classify' ? 'active' : ''}`} onClick={() => quizDone && setPart('classify')} disabled={!quizDone}>
          {!quizDone && <Icon name="lock" size={13} />}
          <span className="mono">B</span> Clasificación {state.classify.checked && <Icon name="check" size={14} />}
        </button>
      </div>
      {part === 'quiz' ? <Quiz onFinish={() => setPart('classify')} /> : <Classify onFinish={finish} />}
      <div className="screen-foot">
        <Btn variant="ghost" iconLeft="back" onClick={() => dispatch({ type: 'GO', stage: 'dashboard' })}>
          Centro de control
        </Btn>
      </div>
    </div>
  );
}
