import { useEffect, useState } from 'react';
import api from '../api/client';
import LoadingSpinner from './LoadingSpinner';

export default function AiPanel({ refreshKey }) {
  const [suggestions, setSuggestions] = useState([]);
  const [provider, setProvider] = useState('mock');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/ai/suggestions');
        if (!active) return;
        setSuggestions(data.data.suggestions || []);
        setProvider(data.data.provider || 'mock');
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <aside className="ai-panel">
      <div className="ai-panel-header">
        <h2>AI coach</h2>
        <span className="provider-pill">{provider === 'openai' ? 'OpenAI' : 'Mock AI'}</span>
      </div>

      {loading ? <LoadingSpinner label="Gathering suggestions…" size="sm" /> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {!loading && !error ? (
        <ul className="suggestion-list">
          {suggestions.map((s, i) => (
            <li key={`${s.title}-${i}`} className={`suggestion ${s.type || 'insight'}`}>
              <strong>{s.title}</strong>
              <p>{s.message}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}
