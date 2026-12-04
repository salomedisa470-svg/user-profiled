import { useGame } from '../state/game.jsx';
import { Btn, Panel, SysMsg } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { Fingerprint } from '../components/Visuals.jsx';
import { MAX_SCORE } from '../data/caseData.js';

const STEPS = [
  { n: 1, t: 'Recolecta pistas', d: 'Desencripta ubicaciones, búsquedas, compras y actividad digital.' },
  { n: 2, t: 'Analiza patrones', d: 'Interpreta y clasifica los datos como lo haría un sistema.' },
  { n: 3, t: 'Construye el perfil', d: 'Simula al algoritmo y decide qué contenidos recomendar.' },
  { n: 4, t: 'Descubre la identidad', d: 'Cruza la evidencia y señala a la persona correcta.' },
];

export default function Briefing() {
  const { state, dispatch } = useGame();
  const accept = () => {
    dispatch({ type: 'COMPLETE', id: 'briefing' });
    dispatch({ type: 'GO', stage: 'dashboard' });
  };
  return (
    <div className="screen briefing">
      <div className="briefing-grid">
        <Panel className="briefing-main" glow>
          <SysMsg>NEW CASE DETECTED · CASO #0842 · CLASIFICACIÓN: CONFIDENCIAL</SysMsg>
          <h1 className="screen-title">Bienvenido/a, analista.</h1>
          <p className="lead">
            Hemos detectado a un usuario con un comportamiento digital intenso. No sabemos su nombre, pero sí sabemos dónde se conecta, qué busca,
            qué compra y qué mira.
          </p>
          <p>
            Durante esta investigación <strong>vas a pensar como un algoritmo</strong>. Tu misión es reconstruir la identidad de la persona a partir
            de su huella digital, construir su perfil y decidir qué contenido debería ver. Al final, descubrirás quién es y qué tan cerca estuvo tu
            perfil de la persona real.
          </p>
          <label className="field">
            <span className="field-label mono">NOMBRE CLAVE DEL ANALISTA (OPCIONAL)</span>
            <input
              type="text"
              value={state.analyst}
              maxLength={24}
              placeholder="Ej.: Analista Nova"
              onChange={(e) => dispatch({ type: 'SET_ANALYST', name: e.target.value })}
            />
          </label>
          <div className="briefing-cta">
            <Btn className="btn-xl" onClick={accept}>
              ACEPTAR MISIÓN
            </Btn>
            <span className="muted small">Tu progreso se guarda durante esta sesión del navegador.</span>
          </div>
        </Panel>

        <div className="briefing-side">
          <Panel kicker="Protocolo" title="Fases de la investigación">
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <span className="step-n mono">{s.n}</span>
                  <div>
                    <strong>{s.t}</strong>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel kicker="Reglas" title="Cómo se puntúa">
            <ul className="rules">
              <li>
                <Icon name="check" size={16} /> Las respuestas correctas suman puntos. Máximo posible: <b className="mono">{MAX_SCORE}</b>.
              </li>
              <li>
                <Icon name="bulb" size={16} /> Puedes pedir pistas, pero cuestan puntos.
              </li>
              <li>
                <Icon name="lock" size={16} /> Cada módulo se desbloquea al completar el anterior.
              </li>
              <li>
                <Icon name="alert" size={16} /> Tus decisiones tienen consecuencias: el perfil que construyas define el feed y el resultado.
              </li>
            </ul>
          </Panel>
        </div>
        <div className="briefing-fp" aria-hidden="true">
          <Fingerprint size={120} />
        </div>
      </div>
    </div>
  );
}
