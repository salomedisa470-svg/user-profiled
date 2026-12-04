import { useGame } from '../state/game.jsx';
import { Btn, Panel, ScreenHead, Feedback, Bar, SysMsg } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { sfx } from '../components/sound.js';
import { FEED_POOL, FEED_SIZE, PROFILE_GROUPS } from '../data/caseData.js';

export function evaluateFeed(selected, interests) {
  const items = selected.map((id) => FEED_POOL.find((f) => f.id === id)).filter(Boolean);
  const n = Math.max(1, items.length);
  const relevant = items.filter((f) => f.topics.some((t) => interests.includes(t))).length;
  const cats = new Set(items.map((f) => f.category)).size;
  const relevance = Math.round((relevant / n) * 100);
  const diversity = items.length <= 1 ? 0 : Math.round(((cats - 1) / (FEED_SIZE - 1)) * 100);
  const opposite = items.some((f) => f.opposite);
  const ads = items.filter((f) => f.ad).length;
  const screenTime = Math.max(4, Math.round(10 + relevance * 0.35 - diversity * 0.06 + ads * 2));
  return { relevance, diversity, opposite, ads, screenTime, relevant };
}

export function feedPoints(r) {
  return Math.max(0, Math.round(Math.min(100, r.relevance * 1.2) * 1.2) + Math.round(r.diversity * 1.2) + (r.opposite ? 60 : 0) - r.ads * 20);
}

export default function Feed() {
  const { state, dispatch } = useGame();
  const { selected, published } = state.feed;
  const interests = state.profile.sel.interests || [];
  const r = evaluateFeed(selected, interests);
  const interestLabels = interests.map((id) => PROFILE_GROUPS.find((g) => g.id === 'interests').options.find((o) => o.id === id)?.label);

  const publish = () => {
    const pts = feedPoints(r);
    sfx.reveal();
    dispatch({ type: 'FEED_PUBLISH', pts, result: r });
  };
  const finish = () => {
    dispatch({ type: 'COMPLETE', id: 'feed' });
    dispatch({ type: 'GO', stage: 'identity' });
  };

  const messages = [];
  if (published) {
    if (r.relevance >= 80 && r.diversity < 50)
      messages.push(['bad', 'Burbuja de filtro', 'El feed es muy relevante, pero muestra casi siempre lo mismo. Así se refuerzan las opiniones previas y se reduce lo que el usuario llega a conocer.']);
    if (r.relevance < 50)
      messages.push(['bad', 'Recomendaciones desacertadas', 'Gran parte del feed no coincide con el perfil que construiste. Un perfil equivocado también decide lo que ve una persona.']);
    if (r.opposite) messages.push(['ok', 'Ampliaste la perspectiva', 'Incluiste un punto de vista distinto. La diversidad informativa protege la autonomía, aunque reduce el «engagement».']);
    if (r.ads) messages.push(['bad', 'Atención monetizada', `Incluiste ${r.ads} anuncio${r.ads > 1 ? 's' : ''}. El perfil también sirve para vender: cada interés detectado es una oportunidad comercial.`]);
    if (r.relevance >= 80 && r.diversity >= 50)
      messages.push(['ok', 'Equilibrio', 'Combinaste relevancia y variedad. Pocos sistemas lo hacen, porque su objetivo principal suele ser retener la atención.']);
  }

  return (
    <div className="screen">
      <ScreenHead
        num="07"
        kicker="Caso #0842"
        title="Personalización del feed"
        desc={`Selecciona ${FEED_SIZE} contenidos para el inicio del usuario y ordénalos. Tus recomendaciones se basan en el perfil que construiste: tus decisiones tienen consecuencias.`}
      />
      <div className="feed-grid">
        <div className="feed-left">
          <Panel className="feed-profile" kicker="Perfil activo">
            <div className="mini-tags">
              {interestLabels.length ? interestLabels.map((l) => <span key={l}>{l}</span>) : <span>Sin intereses definidos</span>}
            </div>
          </Panel>
          <div className="pool-grid">
            {FEED_POOL.map((f) => {
              const on = selected.includes(f.id);
              const match = f.topics.some((t) => interests.includes(t));
              const full = !on && selected.length >= FEED_SIZE;
              return (
                <button
                  key={f.id}
                  className={`content-card ${on ? 'on' : ''} ${f.ad ? 'is-ad' : ''}`}
                  disabled={published || full}
                  onClick={() => {
                    sfx.click();
                    dispatch({ type: 'FEED_TOGGLE', id: f.id, max: FEED_SIZE });
                  }}
                  aria-pressed={on}
                >
                  <div className="cc-top">
                    <span className="cc-ico">
                      <Icon name={f.icon} size={16} />
                    </span>
                    <span className="mono cc-format">{f.format.toUpperCase()}</span>
                    {match && <span className="cc-match" title="Coincide con el perfil">AFÍN</span>}
                    {on && (
                      <span className="cc-check">
                        <Icon name="check" size={13} stroke={2.6} />
                      </span>
                    )}
                  </div>
                  <p>{f.title}</p>
                  <span className="mono cc-cat">{f.category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="feed-right">
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-head">
              <span className="mono">Inicio · USER_8842</span>
              <span className="mono">
                {selected.length}/{FEED_SIZE}
              </span>
            </div>
            <div className="phone-feed">
              {selected.length === 0 && <div className="phone-empty mono">Selecciona contenidos para construir el feed</div>}
              {selected.map((id, i) => {
                const f = FEED_POOL.find((x) => x.id === id);
                return (
                  <div key={id} className={`post ${f.ad ? 'is-ad' : ''}`}>
                    <div className="post-thumb">
                      <Icon name={f.icon} size={18} />
                    </div>
                    <div className="post-body">
                      <span className="mono">
                        {i + 1}. {f.ad ? 'PATROCINADO' : f.format}
                      </span>
                      <p>{f.title}</p>
                    </div>
                    {!published && (
                      <div className="post-order">
                        <button onClick={() => dispatch({ type: 'FEED_MOVE', id, dir: -1 })} disabled={i === 0} aria-label="Subir">
                          <Icon name="up" size={13} />
                        </button>
                        <button onClick={() => dispatch({ type: 'FEED_MOVE', id, dir: 1 })} disabled={i === selected.length - 1} aria-label="Bajar">
                          <Icon name="down" size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <Panel className="feed-metrics" kicker="Métricas del algoritmo">
            <Bar label="Relevancia según el perfil" value={r.relevance} />
            <Bar label="Diversidad informativa" value={r.diversity} />
            <div className="metric-row mono">
              <span>
                <Icon name="clock" size={14} /> Tiempo en pantalla estimado
              </span>
              <b>{selected.length ? `${r.screenTime} min` : '--'}</b>
            </div>
            <div className="metric-row mono">
              <span>
                <Icon name="tag" size={14} /> Anuncios
              </span>
              <b>{r.ads}</b>
            </div>
            {!published ? (
              <Btn onClick={publish} disabled={selected.length !== FEED_SIZE} icon="feed" className="w100">
                Publicar feed
              </Btn>
            ) : (
              <SysMsg tone="cyan">FEED PUBLICADO · +{feedPoints(state.feed)} PTS</SysMsg>
            )}
          </Panel>
        </div>
      </div>

      {published && (
        <div className="feed-results">
          {messages.map(([t, title, body]) => (
            <Feedback key={title} ok={t === 'ok'} title={title}>
              {body}
            </Feedback>
          ))}
          <div className="quiz-actions end">
            <Btn className="btn-lg" onClick={finish}>
              Descubrir la identidad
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
