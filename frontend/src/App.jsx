import { useEffect, useState } from 'react';

const API_URL = 'https://solar-storms.local/api';

export default function App() {
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Загрузка данных с нашего Laravel API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [latestRes, historyRes] = await Promise.all([
        fetch(`${API_URL}/predictions/latest`),
        fetch(`${API_URL}/predictions/history`)
      ]);

      const latestData = await latestRes.json();
      const historyData = await historyRes.json();

      setLatest(latestData);
      setHistory(historyData);
    } catch (error) {
      console.error("Ошибка при получении данных от Оракула:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={styles.container}>
        <h2>🛰️ Связь с орбитальными спутниками...</h2>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>🌌 Космический Оракул</h1>
        <p>Мониторинг солнечных бурь на основе NASA DONKI & Qwen2.5 AI</p>
      </header>

      {latest && (
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <h2>Актуальный прогноз на завтра</h2>
            <span style={styles.badge}>{latest.status}</span>
          </div>

          <div style={styles.gaugeContainer}>
            <div style={styles.probabilityNumber}>{latest.probability}%</div>
            <div style={styles.probabilityLabel}>Вероятность геомагнитной бури</div>
          </div>

          <h3>Факторы риска:</h3>
          <ul style={styles.factorsList}>
            <li><strong>Базовый риск:</strong> {latest.factors?.base_risk}</li>
            <li><strong>Активность CME (NASA):</strong> {latest.factors?.cme_activity}</li>
            <li><strong>Анализ новостей (Qwen2.5 AI):</strong> {latest.factors?.ai_news_sentiment}</li>
          </ul>

          <p><strong>Заключение:</strong> {latest.risk_reason}</p>
        </section>
      )}

      {history.length > 0 && (
        <section style={{ ...styles.card, marginTop: '20px' }}>
          <h2>История прогнозов</h2>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Дата</th>
                <th>Вероятность</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{new Date(item.forecast_date).toLocaleDateString()}</td>
                  <td>{item.probability}%</td>
                  <td>
                    <span style={item.status === 'success' ? styles.statusSuccess : styles.statusPending}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

// Встроенные стили для аккуратного тёмного интерфейса
const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#e2e8f0',
    backgroundColor: '#0f172a',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#3b82f6',
    color: '#fff',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    textTransform: 'uppercase',
  },
  gaugeContainer: {
    textAlign: 'center',
    margin: '20px 0',
  },
  probabilityNumber: {
    fontSize: '64px',
    fontWeight: 'bold',
    color: '#f43f5e',
  },
  probabilityLabel: {
    color: '#94a3b8',
    fontSize: '14px',
  },
  factorsList: {
    lineHeight: '1.8',
    backgroundColor: '#0f172a',
    padding: '15px 25px',
    borderRadius: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '15px',
  },
  statusSuccess: {
    color: '#22c55e',
    fontWeight: 'bold',
  },
  statusPending: {
    color: '#eab308',
    fontWeight: 'bold',
  }
};