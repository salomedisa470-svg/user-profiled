import { useEffect } from 'react';
import { useGame, isUnlocked } from './state/game.jsx';
import { TopBar, Toasts } from './components/UI.jsx';
import { setSoundEnabled } from './components/sound.js';
import Access from './screens/Access.jsx';
import Briefing from './screens/Briefing.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Clues from './screens/Clues.jsx';
import Analysis from './screens/Analysis.jsx';
import Simulator from './screens/Simulator.jsx';
import Feed from './screens/Feed.jsx';
import Identity from './screens/Identity.jsx';
import Reveal from './screens/Reveal.jsx';
import Reflection from './screens/Reflection.jsx';
import Results from './screens/Results.jsx';

const SCREENS = {
  access: Access,
  briefing: Briefing,
  dashboard: Dashboard,
  clues: Clues,
  analysis: Analysis,
  simulator: Simulator,
  feed: Feed,
  identity: Identity,
  reveal: Reveal,
  reflection: Reflection,
  results: Results,
};

export default function App() {
  const { state, dispatch } = useGame();
  const stage = isUnlocked(state, state.stage) ? state.stage : 'access';

  useEffect(() => {
    if (stage !== state.stage) dispatch({ type: 'GO', stage });
  }, [stage, state.stage, dispatch]);

  useEffect(() => {
    setSoundEnabled(state.sound);
  }, [state.sound]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const Screen = SCREENS[stage] || Access;
  const chrome = stage !== 'access';

  return (
    <div className={`app stage-${stage}`}>
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow" aria-hidden="true" />
      {chrome && <TopBar />}
      <main className={chrome ? 'main' : ''} key={stage}>
        <Screen />
      </main>
      <Toasts />
      {chrome && (
        <footer className="foot mono">
          <span>USER_PR0F1L3D · ¿Algoritmo o persona?</span>
          <span>Experiencia educativa · Personas y datos ficticios</span>
        </footer>
      )}
    </div>
  );
}
