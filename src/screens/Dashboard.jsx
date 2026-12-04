import { useGame, isUnlocked } from '../state/game.jsx';
import { Btn, Panel, Bar, SysMsg, useElapsed } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import { Ring, CityMap, ActivityChart, DataNetwork } from '../components/Visuals.jsx';
import { CLUES, MODULES, MODULE_INFO, PROFILE_GROUPS, CASE } from '../data/caseData.js';

function labelFor(groupId, value) {
  const g = PROFILE_GROUPS.find((x) => x.id === groupId);
  if (!g) return '';
  if (Array.isArray(value)) return value.map((v) => g.options.find((o) => o.id === v)?.label).filter(Boolean).join(', ');
  return g.options.find((o) => o.id === value)?.label || '';
}

export default function Dashboard() {
  const { state, dispatch } = useGame();
  const elapsed = useElapsed(state.startedAt, state.finishedAt);
  const unlockedClues = CLUES.filter((c) => state.clues[c.id]?.unlocked);
  const active = Object.fromEntries(unlockedClues.map((c) => [c.id, true]));
  const locOn = !!state.clues.locations?.unlocked;
  const actOn = !!state.clues.activity?.unlocked;

  const moduleProgress = {
    clues: Math.round((CLUES.filter((c) => state.clues[c.id]?.answer != null).length / CLUES.length) * 100),
    analysis: state.done.analysis ? 100 : Math.round(((Object.keys(state.quiz).length + (state.classify.checked ? 1 : 0)) / 6) * 100),
    simulator: state.profile.saved ? 100 : 0,
    feed: state.feed.published ? 100 : 0,
    identity: state.identity.solved ? 100 : 0,
  };
  const overall = Math.round(MODULES.reduce((a, m) => a + moduleProgress[m], 0) / MODULES.length);
  const next = MODULES.find((m) => !state.done[m]);
  const allDone = !next;
  const postStage = !state.done.reveal ? 'reveal' : !state.done.reflection ? 'reflection' : 'results';

  const p = state.profile;
  const tags = CLUES.filter((c) => state.clues[c.id]?.correct).map((c) => c.tag);

  return (
    <div className="screen dashboard">
      <div className="dash-head">
        <div>
          <div className="kicker">
            <span className="mono num">03</span> Centro de control · {CASE.title}
          </div>
          <h1 className="screen-title">Investigación activa</h1>
          <p className="screen-desc">
            {state.analyst ? `${state.analyst}, a` : 'A'}naliza las pistas disponibles, identifica patrones en el comportamiento digital del usuario y
            determina su identidad.
          </p>
        </div>
        <div className="dash-cta">
          {!allDone ? (
            <Btn className="btn-lg" onClick={() => dispatch({ type: 'GO', stage: next })}>
              {state.done.clues || Object.keys(state.clues).length ? 'Continuar' : 'Comenzar'}: {MODULE_INFO[next].title}
            </Btn>
          ) : (
            <Btn className="btn-lg" onClick={() => dispatch({ type: 'GO', stage: postStage })}>
              {postStage === 'reveal' ? 'Ver revelación' : postStage === 'reflection' ? 'Ir a la reflexión final' : 'Ver resultados'}
            </Btn>
          )}
        </div>
      </div>

      <div className="dash-grid">
        <Panel className="d-status" kicker="Estado del sistema">
          <div className="d-ring">
            <Ring value={overall} size={130} sub="COMPLETADO" />
          </div>
          <div className="d-bars">
            {MODULES.map((m) => (
              <Bar key={m} label={MODULE_INFO[m].title} value={moduleProgress[m]} />
            ))}
          </div>
        </Panel>

        <Panel className="d-map" kicker="Mapa de actividad" title="Huella geográfica" right={<span className={`badge ${locOn ? 'b-cyan' : ''}`}>{locOn ? 'GPS ACTIVO' : 'CIFRADO'}</span>}>
          <div className="d-map-wrap">
            <CityMap reveal={locOn} compact />
            {!locOn && (
              <div className="d-locked mono">
                <Icon name="lock" size={22} />
                Desencripta la pista de ubicaciones para ver el mapa
              </div>
            )}
          </div>
          <div className="d-objective">
            <Icon name="target" size={26} />
            <p>
              <strong>Objetivo:</strong> reconstruir el perfil del usuario a partir de su huella digital y de las evidencias de su actividad en línea.
            </p>
          </div>
        </Panel>

        <Panel className="d-file" kicker="Expediente del usuario">
          <div className="file-top">
            <Avatar person={state.identity.solved ? 'laura' : 'unknown'} size={92} scanned={!state.identity.solved} />
            <dl className="file-dl mono">
              <dt>USUARIO</dt>
              <dd className="c-violet">{state.identity.solved ? 'LAURA GÓMEZ RUIZ' : CASE.userId + ' · DESCONOCIDO'}</dd>
              <dt>NIVEL DE EXPOSICIÓN</dt>
              <dd className="c-amber">{unlockedClues.length >= 3 ? 'ALTO' : unlockedClues.length ? 'MEDIO' : 'EN EVALUACIÓN'}</dd>
              <dt>HUELLA DIGITAL</dt>
              <dd>ACTIVA</dd>
              <dt>ÚLTIMA CONEXIÓN</dt>
              <dd>HACE 2 MIN</dd>
            </dl>
          </div>
          <div className="file-fields">
            {[
              ['Edad', p.saved ? labelFor('age', p.sel.age) : null],
              ['Ubicación', p.saved ? labelFor('location', p.sel.location) : null],
              ['Ocupación', p.saved ? labelFor('occupation', p.sel.occupation) : null],
              ['Intereses', p.saved ? labelFor('interests', p.sel.interests) : null],
            ].map(([k, v]) => (
              <div key={k} className="file-field">
                <span>{k}</span>
                <b className={v ? '' : 'redacted'}>{v || '████████'}</b>
              </div>
            ))}
          </div>
          {tags.length > 0 && (
            <div className="tags">
              {tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          )}
        </Panel>

        <Panel className="d-tasks" kicker="Actividades" title="Módulos de la investigación">
          <ul className="tasks">
            {MODULES.map((m, i) => {
              const unlocked = isUnlocked(state, m);
              const done = state.done[m];
              return (
                <li key={m} className={`task ${done ? 'done' : unlocked ? 'open' : 'locked'}`}>
                  <span className="task-n mono">{String(i + 4).padStart(2, '0')}</span>
                  <div className="task-ico">
                    <Icon name={done ? 'check' : unlocked ? MODULE_INFO[m].icon : 'lock'} size={18} />
                  </div>
                  <div className="task-body">
                    <strong>{MODULE_INFO[m].title}</strong>
                    <span>{MODULE_INFO[m].desc}</span>
                  </div>
                  <div className="task-side">
                    <span className="mono task-pts">
                      {state.scoreBy[m] || 0}/{MODULE_INFO[m].max}
                    </span>
                    {unlocked ? (
                      <Btn small variant={done ? 'ghost' : 'primary'} onClick={() => dispatch({ type: 'GO', stage: m })}>
                        {done ? 'Revisar' : 'Abrir'}
                      </Btn>
                    ) : (
                      <span className="badge">BLOQUEADO</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel className="d-net" kicker="Red de datos" title="Fuentes conectadas">
          <DataNetwork active={active} />
          <p className="muted small">
            {unlockedClues.length}/{CLUES.length} fuentes desencriptadas
          </p>
        </Panel>

        <Panel className="d-act" kicker="Gráfico de actividad" title="Conexiones por hora" right={<span className="badge">{actOn ? '30 DÍAS' : 'CIFRADO'}</span>}>
          <ActivityChart visible={actOn} />
          <p className="muted small">{actOn ? 'Pico de actividad entre las 21:00 y la 01:00.' : 'Desencripta la actividad digital para ver el patrón.'}</p>
        </Panel>

        <Panel className="d-log" kicker="Registro" title="Pistas recientes">
          {state.log.length === 0 ? (
            <p className="muted small">Aún no hay actividad registrada.</p>
          ) : (
            <ul className="log">
              {state.log.slice(0, 6).map((l) => (
                <li key={l.t + l.text}>
                  <span className="mono">{new Date(l.t).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</span>
                  <span>{l.text}</span>
                  {l.pts !== 0 && <b className={`mono ${l.pts > 0 ? 'c-green' : 'c-red'}`}>{l.pts > 0 ? `+${l.pts}` : l.pts}</b>}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className="d-time" kicker="Tiempo de investigación">
          <div className="timer mono">{elapsed}</div>
          <SysMsg tone="cyan">ANALYZING DIGITAL FOOTPRINT…</SysMsg>
        </Panel>
      </div>
    </div>
  );
}
