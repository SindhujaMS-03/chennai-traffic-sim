import React, { useState } from 'react';
import { useSimStore } from '../services/simStore.js';
import { MapAPI, SignalAPI } from '../services/trafficAPI.js';

const METHOD_COLORS = { GET: '#00ff88', POST: '#4af', PUT: '#ffd700', DELETE: '#ff3b3b' };

const ENDPOINTS = [
  { method: 'GET', path: '/api/map/signals', desc: 'All signal states & positions', fn: () => MapAPI.getSignals() },
  { method: 'GET', path: '/api/map/hospitals', desc: 'Hospital locations', fn: () => MapAPI.getHospitals() },
  { method: 'GET', path: '/api/map/vehicles', desc: 'All vehicle positions', fn: () => MapAPI.getVehicles() },
  { method: 'GET', path: '/api/map/density', desc: 'Road density segments', fn: () => MapAPI.getRoadDensity() },
  { method: 'GET', path: '/api/map/accidents', desc: 'Active accidents', fn: () => MapAPI.getAccidents() },
  { method: 'POST', path: '/api/map/accident', desc: 'Register new accident', fn: () => MapAPI.registerAccident(13.077, 80.205, 'high') },
  { method: 'GET', path: '/api/signal/optimize', desc: 'AI optimization data', fn: () => SignalAPI.getOptimizationData() },
  { method: 'GET', path: '/api/signal/neighbors/:id', desc: 'Signal neighbor graph', fn: () => SignalAPI.getNeighbors('ts_1') },
];

export default function APIPanel() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [activeEndpoint, setActiveEndpoint] = useState(null);

  const callEndpoint = (ep) => {
    setActiveEndpoint(ep.path);
    try {
      const res = ep.fn();
      setResult({ endpoint: ep.path, data: res });
    } catch (e) {
      setResult({ endpoint: ep.path, error: e.message });
    }
  };

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      style={{
        position: 'absolute', bottom: 20, right: 20, zIndex: 1000,
        background: 'rgba(8,16,32,0.95)', border: '1px solid rgba(74,170,255,0.4)',
        color: '#4af', padding: '10px 16px', borderRadius: 10, cursor: 'pointer',
        fontSize: 12, fontWeight: 700, boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', gap: 6
      }}>
      📡 API Explorer
    </button>
  );

  return (
    <div style={{
      position: 'absolute', bottom: 20, right: 20, width: 420, maxHeight: '70vh',
      background: 'rgba(6,12,24,0.97)', border: '1px solid rgba(74,170,255,0.3)',
      borderRadius: 12, zIndex: 1000, boxShadow: '0 8px 40px rgba(0,0,0,0.7)',
      display: 'flex', flexDirection: 'column', animation: 'slideIn 0.2s ease'
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid rgba(74,170,255,0.15)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <div style={{ fontWeight: 700, color: '#4af', fontSize: 13 }}>📡 API Explorer</div>
          <div style={{ fontSize: 10, color: '#7a9bb5' }}>Click endpoints to test live simulation data</div>
        </div>
        <button onClick={() => setOpen(false)} style={{
          background: 'rgba(255,255,255,0.06)', border: 'none', color: '#7a9bb5',
          width: 26, height: 26, borderRadius: 6, cursor: 'pointer', fontSize: 15
        }}>✕</button>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Endpoint list */}
        <div style={{ width: 180, borderRight: '1px solid rgba(74,170,255,0.1)', overflowY: 'auto', padding: 8 }}>
          {ENDPOINTS.map(ep => (
            <div
              key={ep.path}
              onClick={() => callEndpoint(ep)}
              style={{
                padding: '7px 8px', marginBottom: 3, borderRadius: 6, cursor: 'pointer',
                background: activeEndpoint === ep.path ? 'rgba(74,170,255,0.1)' : 'transparent',
                border: `1px solid ${activeEndpoint === ep.path ? 'rgba(74,170,255,0.3)' : 'transparent'}`,
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => { if (activeEndpoint !== ep.path) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (activeEndpoint !== ep.path) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{
                fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 4, marginBottom: 3, display: 'inline-block',
                background: `${METHOD_COLORS[ep.method]}22`,
                color: METHOD_COLORS[ep.method],
                border: `1px solid ${METHOD_COLORS[ep.method]}44`
              }}>{ep.method}</span>
              <div style={{ fontSize: 10, color: '#e8f4fd', fontFamily: 'monospace', marginTop: 2 }}>
                {ep.path.split('/').slice(-1)[0]}
              </div>
              <div style={{ fontSize: 9, color: '#7a9bb5' }}>{ep.desc}</div>
            </div>
          ))}
        </div>

        {/* Result pane */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
          {result ? (
            <>
              <div style={{ fontSize: 10, color: '#7a9bb5', marginBottom: 6, fontFamily: 'monospace' }}>
                Response: <span style={{ color: '#4af' }}>{result.endpoint}</span>
              </div>
              <pre style={{
                fontSize: 10, color: '#00ff88', background: 'rgba(0,255,136,0.05)',
                border: '1px solid rgba(0,255,136,0.15)', borderRadius: 6,
                padding: 8, overflow: 'auto', maxHeight: 280, fontFamily: 'monospace',
                whiteSpace: 'pre-wrap', wordBreak: 'break-all'
              }}>
                {JSON.stringify(result.data || result.error, null, 2).slice(0, 2000)}
              </pre>
            </>
          ) : (
            <div style={{ color: '#7a9bb5', fontSize: 12, textAlign: 'center', marginTop: 40 }}>
              Click an endpoint to see live data
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
