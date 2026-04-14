import { useEffect, useState } from 'react';
import './index.css';

interface MarketData {
  asof_utc: string;
  risk: {
    vix: number | null;
    dxy: number | null;
    spx_fut: number | null;
  };
  br: {
    win: number | null;
    wdo: number | null;
    di1: number | null;
  };
  notes: string[];
}

function App() {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInitialMarketData = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/market/snapshot');
      if (!response.ok) throw new Error('Falha HTTP backend');
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialMarketData();
    
    // Conecta via WebSocket para Stream 0.1s Tick
    const ws = new WebSocket('ws://localhost:8000/api/v1/market/ws');
    
    ws.onmessage = (event) => {
      const liveData = JSON.parse(event.data);
      // Efeito de Flash (Glow Update) na tela do trader
      setData(liveData);
      
      const el = document.getElementById("flash-update");
      if(el) {
         el.classList.add("flash-active");
         setTimeout(() => el.classList.remove("flash-active"), 300);
      }
    };

    ws.onerror = (e) => console.log('WebSocket Error:', e);

    return () => {
        ws.close();
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="loading-screen">
        <div style={{ fontSize: '2rem' }}>⟳</div>
        <div>Carregando Motores de Análise...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="header-container">
        <div>
          <h1 className="title-glow">WS Trader Suprema</h1>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>
            Plataforma Institucional de Macro e Inteligência
          </p>
        </div>
        <div className="timestamp">
          <span className="status-indicator"></span>
          Sistema Online
          <br />
          {data ? new Date(data.asof_utc).toLocaleString('pt-BR') : 'Sem dados'}
        </div>
      </div>

      {error && (
        <div className="glass-panel" style={{ borderColor: 'var(--danger)', marginTop: '2rem' }}>
          <h3 style={{ color: 'var(--danger)' }}>Erro de Conexão</h3>
          <p>{error}</p>
        </div>
      )}

      {data && (
        <>
          <h2 style={{ marginTop: '2.5rem', marginBottom: '-1rem', fontSize: '1.25rem' }}>Termômetro de Risco Global</h2>
          <div className="dashboard-grid">
            <div className="glass-panel" style={{ animationDelay: '0.1s' }}>
              <div className="metric-label">Índice VIX (Medo)</div>
              <div className="metric-value">{data.risk.vix ? data.risk.vix.toFixed(2) : 'N/A'}</div>
              <div className={data.risk.vix && data.risk.vix > 20 ? 'trend-down' : 'trend-up'}>
                {data.risk.vix && data.risk.vix > 20 ? 'Risco Elevado' : 'Mercado Estável'}
              </div>
            </div>
            
            <div className="glass-panel" style={{ animationDelay: '0.2s' }}>
              <div className="metric-label">Dollar Index (DXY)</div>
              <div className="metric-value">{data.risk.dxy ? data.risk.dxy.toFixed(2) : 'N/A'}</div>
              <div className="trend-up">Força Global do Dólar</div>
            </div>

            <div className="glass-panel" style={{ animationDelay: '0.3s' }}>
              <div className="metric-label">S&P 500</div>
              <div className="metric-value">{data.risk.spx_fut ? data.risk.spx_fut.toFixed(2) : 'N/A'}</div>
              <div className="trend-up">Mãe do Mercado</div>
            </div>
          </div>

          <h2 style={{ marginTop: '2.5rem', marginBottom: '-1rem', fontSize: '1.25rem' }}>Ativos Locais (B3)</h2>
          <div className="dashboard-grid">
            <div className="glass-panel" style={{ animationDelay: '0.4s' }}>
              <div className="metric-label">Ibovespa / Mini Índice</div>
              <div className="metric-value">{data.br.win ? data.br.win.toFixed(0) : 'N/A'}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>pts</div>
            </div>
            
            <div className="glass-panel" style={{ animationDelay: '0.5s' }}>
              <div className="metric-label">Dólar Futuro (USD/BRL)</div>
              <div className="metric-value">{data.br.wdo ? data.br.wdo.toFixed(4) : 'N/A'}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>R$</div>
            </div>

            <div className="glass-panel" style={{ animationDelay: '0.6s' }}>
              <div className="metric-label">Selic (Juros Base)</div>
              <div className="metric-value">{data.br.di1 ? data.br.di1.toFixed(2) : 'N/A'}%</div>
              <div className={data.br.di1 && data.br.di1 > 10 ? 'trend-down' : 'trend-up'}>
                {data.br.di1 && data.br.di1 > 10 ? 'Contracionista' : 'Neutro'}
              </div>
            </div>
          </div>
          
          <div className="glass-panel" style={{ marginTop: '2rem', animationDelay: '0.7s', background: 'rgba(88, 166, 255, 0.05)' }}>
            <h3 style={{ marginBottom: '0.5rem' }}><span style={{ marginRight: '8px' }}>🤖</span>Insights do Motor</h3>
            <ul style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              {data.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
