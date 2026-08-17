import { useEffect, useRef, useState } from 'react';
import './App.css';

const API_URL = 'https://solar-storms.local/api';
const statusMeta = { success: ['Прогноз готов', 'calm'], pending: ['Обработка данных', 'watch'], warning: ['Требует внимания', 'alert'] };
const formatDate = date => date ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date)) : '—';
const riskMeta = value => value >= 60 ? ['Высокий риск', 'high'] : value >= 30 ? ['Повышенный риск', 'medium'] : ['Низкая активность', 'low'];

function Icon({ name }) { const paths = { sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>, radar: <><circle cx="12" cy="12" r="8"/><path d="M12 12 18 6M12 4v8h8"/></>, calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>, pulse: <path d="M2 12h4l2.2-6 4 12 2.4-6H22"/>, refresh: <><path d="M20 11a8 8 0 0 0-14.9-4M4 4v4h4M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4"/></> }; return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>; }
function SolarScene() { return <div className="solar-system" aria-hidden="true"><div className="solar-halo"/><div className="solar-disc"><i/><i/><i/></div></div>; }
function StarField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let frame;
    let stars = [];
    const random = (min, max) => Math.random() * (max - min) + min;
    const setup = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({ length: Math.min(230, Math.max(85, Math.round(window.innerWidth / 7))) }, () => ({ x: random(0, window.innerWidth), y: random(0, window.innerHeight), size: random(.35, 1.35), alpha: random(.18, .78), speed: random(.002, .012), phase: random(0, Math.PI * 2), warm: Math.random() > .84 }));
    };
    const draw = time => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      stars.forEach(star => {
        const glow = star.alpha * (.72 + Math.sin(time * star.speed + star.phase) * .28);
        context.beginPath();
        context.fillStyle = star.warm ? `rgba(255, 221, 176, ${glow})` : `rgba(201, 217, 255, ${glow})`;
        context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        context.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    setup(); draw(0); window.addEventListener('resize', setup);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', setup); };
  }, []);
  return <canvas ref={canvasRef} className="star-field" aria-hidden="true"/>;
}
function Header() { return <nav className="topbar"><a className="brand" href="#forecast"><span className="brand-mark"><Icon name="sun"/></span><span>КОСМИЧЕСКИЙ <b>ОРАКУЛ</b></span></a><div className="live-status"><i/>Системы мониторинга онлайн</div></nav>; }

export default function App() {
  const [latest, setLatest] = useState(null), [history, setHistory] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState(false);
  const reload = async () => { setLoading(true); setError(false); try { const [latestResponse, historyResponse] = await Promise.all([fetch(`${API_URL}/predictions/latest`), fetch(`${API_URL}/predictions/history`)]); if (!latestResponse.ok || !historyResponse.ok) throw new Error('API unavailable'); setLatest(await latestResponse.json()); setHistory(await historyResponse.json()); } catch (e) { console.error(e); setError(true); } finally { setLoading(false); } };
  useEffect(() => { reload(); }, []);
  if (loading || error || !latest) return <Offline loading={loading} onRetry={reload}/>;
  const probability = Number(latest.probability) || 0, [risk, riskClass] = riskMeta(probability), [status, statusClass] = statusMeta[latest.status?.toLowerCase()] || [latest.status || 'Ожидание данных', 'watch'];
  return <main className="app-shell"><div className="space-grid"/><StarField/><SolarScene/><Header/>
    <section className="hero"><div className="eyebrow"><span/>Центр космической погоды</div><h1>Прогноз геомагнитной<br/><em>активности</em></h1><p>Солнечные события, наблюдение NASA DONKI и AI-анализ — в одном понятном прогнозе.</p></section>
    <section className="forecast-card" id="forecast"><div className="forecast-heading"><div><div className="section-kicker"><Icon name="radar"/>Оперативный прогноз</div><h2>Геомагнитная обстановка</h2><p><Icon name="calendar"/>Прогноз на {formatDate(latest.forecast_date)}</p></div><span className={`status-pill ${statusClass}`}><i/>{status}</span></div>
      <div className="forecast-core"><div className="risk-dial" style={{ '--value': `${probability * 3.6}deg` }}><div><b>{probability}<small>%</small></b><span>вероятность бури</span></div></div><div className="risk-summary"><span className={`risk-label ${riskClass}`}>{risk}</span><h3>Вероятность геомагнитной бури</h3><p>{latest.risk_reason || 'Система обрабатывает поступающие данные наблюдений.'}</p><div className="scale"><span>Спокойно</span><div><i style={{ left: `${probability}%` }}/></div><span>Критично</span></div></div></div>
      <div className="details"><div className="details-title"><Icon name="pulse"/><div><h3>Факторы прогноза</h3><p>Сигналы, учтённые в расчёте</p></div></div><div className="factor-grid"><Factor n="01" title="Базовый риск" value={latest.factors?.base_risk}/><Factor n="02" title="Активность CME · NASA" value={latest.factors?.cme_activity}/><Factor n="03" title="AI-анализ новостей" value={latest.factors?.ai_news_sentiment}/></div></div>
      <div className="source-row"><span><i/> NASA DONKI</span><span><i/> Qwen AI analysis</span><span><i/> Обновление по мере поступления данных</span></div>
    </section>
    <section className="history-section"><div className="history-header"><div><div className="section-kicker">Архив наблюдений</div><h2>История прогнозов</h2></div><span>{history.length} записей</span></div>{history.length ? <div className="history-table-wrap"><table><thead><tr><th>Дата прогноза</th><th>Вероятность</th><th>Уровень активности</th><th>Статус расчёта</th></tr></thead><tbody>{history.map(item => { const [title, tone] = riskMeta(item.probability); const [itemStatus, itemTone] = statusMeta[item.status?.toLowerCase()] || [item.status, 'watch']; return <tr key={item.id}><td>{formatDate(item.forecast_date)}</td><td><b>{item.probability}%</b></td><td><span className={`mini-risk ${tone}`}>{title}</span></td><td><span className={`table-status ${itemTone}`}><i/>{itemStatus}</span></td></tr>; })}</tbody></table></div> : <div className="empty-history">Архив прогнозов пока пуст.</div>}</section><footer>© 2026 Космический Оракул <span/> Данные: NASA DONKI · AI-модель Qwen</footer>
  </main>;
}
function Factor({ n, title, value }) { return <article className="factor"><span>{n}</span><p>{title}</p><strong>{value || 'Нет данных'}</strong></article>; }
function Offline({ loading, onRetry }) { return <main className="app-shell"><div className="space-grid"/><StarField/><SolarScene/><Header/><section className="offline-screen"><div className="offline-copy"><div className="eyebrow"><span/>Центр космической погоды</div><h1>{loading ? 'Сканируем солнечную активность' : 'Наблюдаем за Солнцем'}</h1><p>{loading ? 'Подключаемся к источникам космической погоды.' : 'Данные прогноза временно недоступны, но система наблюдения продолжает работу.'}</p>{!loading && <button onClick={onRetry}><Icon name="refresh"/>Обновить данные</button>}</div><div className="telemetry"><div><span>СТАТУС СЕТИ</span><b><i/> ОНЛАЙН</b></div><div><span>ИСТОЧНИК</span><b>NASA DONKI</b></div><div><span>ОБНОВЛЕНИЕ</span><b>В РЕАЛЬНОМ ВРЕМЕНИ</b></div></div></section></main>; }
