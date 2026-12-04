import { useState } from 'react';
import { useGame } from '../state/game.jsx';
import { Fingerprint, Globe, Barcode, TypeLines } from '../components/Visuals.jsx';
import { Btn, Bar } from '../components/UI.jsx';
import { sfx } from '../components/sound.js';

export default function Access() {
  const { state, dispatch } = useGame();
  const [phase, setPhase] = useState('idle'); // idle | scan | granted
  const resumed = !!state.startedAt;

  const begin = () => {
    setPhase('scan');
    sfx.scan();
    setTimeout(() => {
      setPhase('granted');
      sfx.unlock();
    }, 1900);
  };

  return (
    <div className="access">
      <div className="access-bg" aria-hidden="true">
        <div className="access-globe">
          <Globe size={560} />
        </div>
        <div className="eq">
          {Array.from({ length: 48 }).map((_, i) => (
            <span key={i} style={{ animationDelay: `${(i * 97) % 1300}ms`, height: `${12 + ((i * 37) % 60)}%` }} />
          ))}
        </div>
      </div>

      <div className="hud hud-tl">
        <span className="hud-dot" />
        <div className="mono">
          CENTRO DE INTELIGENCIA DIGITAL
          <br />
          N.º 0842-DF
        </div>
      </div>
      <div className="hud hud-tr mono">
        <span className="status-dot" /> ESTADO: <b className="c-green">ACTIVO</b>
        <Barcode width={96} />
      </div>

      <main className="access-main">
        <div className="mono access-restricted">ACCESO RESTRINGIDO //</div>
        <h1 className="logo-xl">
          USER_<span>PR0F1L3D</span>
        </h1>
        <p className="access-sub">¿Algoritmo o persona?</p>
        <div className="motto mono">INVESTIGA · ANALIZA · DESCUBRE</div>
        <p className="access-lede">
          Una experiencia interactiva para entender cómo tus datos construyen tu mundo digital. Esta vez, el algoritmo eres tú.
        </p>

        {phase === 'idle' && (
          <div className="access-actions">
            {!resumed ? (
              <Btn className="btn-xl" onClick={begin}>
                INICIAR INVESTIGACIÓN
              </Btn>
            ) : (
              <>
                <Btn className="btn-xl" onClick={() => dispatch({ type: 'GO', stage: state.done.briefing ? 'dashboard' : 'briefing' })}>
                  REANUDAR INVESTIGACIÓN
                </Btn>
                <Btn variant="ghost" icon="restart" onClick={() => dispatch({ type: 'RESET' })}>
                  Empezar de nuevo
                </Btn>
              </>
            )}
          </div>
        )}
        {phase === 'scan' && <div className="mono access-verify">VERIFICANDO CREDENCIALES BIOMÉTRICAS…</div>}
        {phase === 'granted' && (
          <div className="access-term">
            <TypeLines
              lines={['> SYSTEM ACCESS GRANTED.', '> NEW CASE DETECTED: #0842', '> Cargando expediente confidencial…']}
              speed={22}
              lineDelay={260}
              onDone={() => setTimeout(() => dispatch({ type: 'START' }), 500)}
            />
          </div>
        )}
      </main>

      <aside className="access-fp">
        <Fingerprint size={190} scanning={phase !== 'granted'} className={phase === 'scan' ? 'fp-active' : phase === 'granted' ? 'fp-ok' : ''} />
        <div className="mono fp-label">{phase === 'granted' ? 'IDENTIDAD VERIFICADA' : phase === 'scan' ? 'ESCANEANDO…' : 'COLOCA TU HUELLA'}</div>
      </aside>

      <div className="hud hud-bl">
        <div className="mono hud-bl-title">
          <span className="spinner" /> PERFIL EN PROCESO…
        </div>
        <Bar label="Recolección de datos" value={100} />
        <Bar label="Análisis de patrones" value={87} />
        <Bar label="Perfilamiento" value={64} />
        <Bar label="Resultados" value={8} right="--%" />
      </div>
      <div className="access-foot mono">
        <span>v1.0.0</span>
        <span>
          <span className="status-dot" /> SISTEMA EN LÍNEA
        </span>
      </div>
    </div>
  );
}
