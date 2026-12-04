import { createContext, useContext, useEffect, useReducer } from 'react';
import { STAGES } from '../data/caseData.js';

const STORAGE_KEY = 'user-profiled:v1';

export const initialState = {
  stage: 'access',
  analyst: '',
  startedAt: null,
  finishedAt: null,
  score: 0,
  scoreBy: { clues: 0, analysis: 0, simulator: 0, feed: 0, identity: 0, reflection: 0 },
  log: [],
  done: {},
  clues: {}, // id -> { unlocked, answer }
  quiz: {}, // id -> { choice, correct }
  classify: { assign: {}, checked: false, correct: 0 },
  profile: { sel: { age: null, location: null, occupation: null, interests: [], habits: [] }, hints: [], saved: false, accuracy: 0, fieldResult: {} },
  feed: { selected: [], published: false, relevance: 0, diversity: 0, opposite: false, ads: 0 },
  identity: { discarded: [], hintUsed: false, solved: false, attempts: 0 },
  reflection: { answers: {}, text: '', done: false },
  sound: true,
};

function addPoints(state, module, pts, text) {
  const score = Math.max(0, state.score + pts);
  return {
    ...state,
    score,
    scoreBy: { ...state.scoreBy, [module]: (state.scoreBy[module] || 0) + pts },
    log: [{ t: Date.now(), text, pts }, ...state.log].slice(0, 40),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'GO':
      return { ...state, stage: action.stage };
    case 'START':
      return { ...state, startedAt: state.startedAt || Date.now(), stage: 'briefing' };
    case 'SET_ANALYST':
      return { ...state, analyst: action.name.slice(0, 24) };
    case 'COMPLETE':
      return { ...state, done: { ...state.done, [action.id]: true } };
    case 'TOGGLE_SOUND':
      return { ...state, sound: !state.sound };

    // ---- Pistas
    case 'CLUE_UNLOCK': {
      const s = { ...state, clues: { ...state.clues, [action.id]: { unlocked: true, answer: null } } };
      return { ...s, log: [{ t: Date.now(), text: `Pista desencriptada: ${action.label}`, pts: 0 }, ...s.log] };
    }
    case 'CLUE_ANSWER': {
      const c = state.clues[action.id];
      if (!c || c.answer !== null) return state;
      const s = { ...state, clues: { ...state.clues, [action.id]: { ...c, answer: action.answer, correct: action.correct } } };
      return addPoints(s, 'clues', action.correct ? 100 : 0, action.correct ? `Patrón identificado: ${action.label}` : `Inferencia errónea: ${action.label}`);
    }

    // ---- Quiz
    case 'QUIZ_ANSWER': {
      if (state.quiz[action.id]) return state;
      const s = { ...state, quiz: { ...state.quiz, [action.id]: { choice: action.choice, correct: action.correct } } };
      return addPoints(s, 'analysis', action.correct ? action.pts : 0, action.correct ? 'Respuesta correcta en el análisis' : 'Respuesta incorrecta en el análisis');
    }

    // ---- Clasificación
    case 'CLASSIFY_ASSIGN':
      if (state.classify.checked) return state;
      return { ...state, classify: { ...state.classify, assign: { ...state.classify.assign, [action.item]: action.bin } } };
    case 'CLASSIFY_CHECK': {
      if (state.classify.checked) return state;
      const s = { ...state, classify: { ...state.classify, checked: true, correct: action.correct } };
      return addPoints(s, 'analysis', action.pts, `Clasificación: ${action.correct}/${action.total} correctas`);
    }

    // ---- Perfil
    case 'PROFILE_SELECT': {
      if (state.profile.saved) return state;
      return { ...state, profile: { ...state.profile, sel: { ...state.profile.sel, [action.group]: action.value } } };
    }
    case 'PROFILE_HINT': {
      if (state.profile.hints.includes(action.group) || state.profile.saved) return state;
      const s = { ...state, profile: { ...state.profile, hints: [...state.profile.hints, action.group] } };
      return addPoints(s, 'simulator', -action.cost, 'Pista del simulador solicitada');
    }
    case 'PROFILE_SAVE': {
      if (state.profile.saved) return state;
      const s = { ...state, profile: { ...state.profile, saved: true, accuracy: action.accuracy, fieldResult: action.fieldResult } };
      return addPoints(s, 'simulator', action.pts, `Perfil generado · precisión ${action.accuracy}%`);
    }

    // ---- Feed
    case 'FEED_TOGGLE': {
      if (state.feed.published) return state;
      const sel = state.feed.selected;
      const next = sel.includes(action.id) ? sel.filter((x) => x !== action.id) : sel.length >= action.max ? sel : [...sel, action.id];
      return { ...state, feed: { ...state.feed, selected: next } };
    }
    case 'FEED_MOVE': {
      if (state.feed.published) return state;
      const sel = [...state.feed.selected];
      const i = sel.indexOf(action.id);
      const j = i + action.dir;
      if (i < 0 || j < 0 || j >= sel.length) return state;
      [sel[i], sel[j]] = [sel[j], sel[i]];
      return { ...state, feed: { ...state.feed, selected: sel } };
    }
    case 'FEED_PUBLISH': {
      if (state.feed.published) return state;
      const s = { ...state, feed: { ...state.feed, published: true, ...action.result } };
      return addPoints(s, 'feed', action.pts, `Feed publicado · relevancia ${action.result.relevance}% · diversidad ${action.result.diversity}%`);
    }

    // ---- Identidad
    case 'ID_HINT': {
      if (state.identity.hintUsed || state.identity.solved) return state;
      const s = { ...state, identity: { ...state.identity, hintUsed: true } };
      return addPoints(s, 'identity', -action.cost, 'Análisis de coincidencias solicitado');
    }
    case 'ID_GUESS': {
      const id = state.identity;
      if (id.solved || id.discarded.includes(action.id)) return state;
      const attempts = id.attempts + 1;
      if (action.correct) {
        const s = { ...state, identity: { ...id, attempts, solved: true } };
        return addPoints(s, 'identity', action.pts, 'IDENTITY REVEALED · identificación correcta');
      }
      const s = { ...state, identity: { ...id, attempts, discarded: [...id.discarded, action.id] } };
      return addPoints(s, 'identity', 0, `Candidato descartado: ${action.name}`);
    }

    // ---- Reflexión
    case 'REFLECT_ANSWER':
      return { ...state, reflection: { ...state.reflection, answers: { ...state.reflection.answers, [action.id]: action.value } } };
    case 'REFLECT_TEXT':
      return { ...state, reflection: { ...state.reflection, text: action.text.slice(0, 600) } };
    case 'REFLECT_DONE': {
      if (state.reflection.done) return state;
      const s = { ...state, reflection: { ...state.reflection, done: true }, finishedAt: Date.now() };
      return addPoints(s, 'reflection', action.pts, 'Reflexión final completada');
    }

    case 'RESET':
      return { ...initialState, sound: state.sound };
    default:
      return state;
  }
}

function load() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
}

const GameCtx = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* almacenamiento no disponible: el juego sigue en memoria */
    }
  }, [state]);
  return <GameCtx.Provider value={{ state, dispatch }}>{children}</GameCtx.Provider>;
}

export function useGame() {
  return useContext(GameCtx);
}

// ---- Selectores
export function isUnlocked(state, stage) {
  const d = state.done;
  switch (stage) {
    case 'access':
      return true;
    case 'briefing':
      return !!state.startedAt;
    case 'dashboard':
      return !!d.briefing;
    case 'clues':
      return !!d.briefing;
    case 'analysis':
      return !!d.clues;
    case 'simulator':
      return !!d.analysis;
    case 'feed':
      return !!d.simulator;
    case 'identity':
      return !!d.feed;
    case 'reveal':
      return !!d.identity;
    case 'reflection':
      return !!d.reveal;
    case 'results':
      return !!d.reflection;
    default:
      return false;
  }
}

export function progressPct(state) {
  const order = STAGES.map((s) => s.id);
  const doneCount = order.filter((id) => (id === 'access' ? !!state.startedAt : id === 'dashboard' ? !!state.done.briefing : state.done[id])).length;
  return Math.round((doneCount / order.length) * 100);
}
