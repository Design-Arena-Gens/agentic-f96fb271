"use client";
import { useEffect, useState } from 'react';

type Stats = {
  totalResponses: number;
  averageSatisfaction: number;
  nps: number;
  featureCounts: Record<string, number>;
  frequencyCounts: Record<string, number>;
  lastUpdated?: string;
};

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setError(null);
      const res = await fetch('/api/stats', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load');
      const json = await res.json();
      setStats(json);
    } catch (e: any) {
      setError(e?.message || 'Failed');
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="card">
      <h2 className="section-title">Admin Dashboard</h2>
      <p className="helper">Aggregated survey results (server temp storage)</p>
      <div className="actions" style={{marginTop:12}}>
        <button className="button" onClick={load}>Refresh</button>
        <a className="link" href="/">Back</a>
      </div>
      <hr />
      {error && <div className="error">{error}</div>}
      {!stats ? <div>Loading...</div> : (
        <div className="grid">
          <div className="stat"><b>Total Responses:</b><br /> {stats.totalResponses}</div>
          <div className="stat"><b>Avg Satisfaction (1-5):</b><br /> {stats.averageSatisfaction.toFixed(2)}</div>
          <div className="stat"><b>NPS:</b><br /> {stats.nps.toFixed(0)}</div>
        </div>
      )}
      {stats && (
        <>
          <h3 className="section-title">Feature Usage</h3>
          <table className="table">
            <thead>
              <tr><th>Feature</th><th>Count</th></tr>
            </thead>
            <tbody>
              {Object.entries(stats.featureCounts).map(([k,v]) => (
                <tr key={k}><td>{k}</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>

          <h3 className="section-title">Usage Frequency</h3>
          <table className="table">
            <thead>
              <tr><th>Frequency</th><th>Count</th></tr>
            </thead>
            <tbody>
              {Object.entries(stats.frequencyCounts).map(([k,v]) => (
                <tr key={k}><td>{k}</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>

          {stats.lastUpdated && (
            <p className="helper">Last updated: {new Date(stats.lastUpdated).toLocaleString()}</p>
          )}
        </>
      )}
    </div>
  );
}
