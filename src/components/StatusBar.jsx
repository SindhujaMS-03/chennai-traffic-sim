import React from 'react';
import { useSimStore } from '../services/simStore.js';

export default function StatusBar() {
  const { signals, vehicles, accidents, emergencyVehicles, isRunning, aiOptimizationActive } = useSimStore();

  const greenCount = signals.filter(s => s.state === 'green').length;
  const redCount = signals.filter(s => s.state === 'red').length;
  const yellowCount = signals.filter(s => s.state === 'yellow').length;
  const activeAcc = accidents.filter(a => a.status !== 'resolved').length;
  const activeEV = emergencyVehicles.filter(v => v.status !== 'arrived').length;
  const avgQueue = signals.length
    ? (signals.reduce((a, s) => a + (s.queueLength || 0), 0) / signals.length).toFixed(1)
    : 0;

  return (
    <div style={{
      height: 32, background: 'rgba(4,8,18,0.98)',
      borderTop: '1px solid rgba(74,170,255,0.15)',
      display: 'flex', alignItems: 'center',
      padding: '0 16px', gap: 20, fontSize: 11, color: '#7a9bb5',
      flexShrink: 0, zIndex: 998
    }}>
      {/* Sim status */}
      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <span style={{
          width: 7, height: 7, borderRadius: '50%',
          background: isRunning ? '#00ff88' : '#ff3b3b',
          boxShadow: isRunning ? '0 0 6px #00ff88' : 'none',
          animation: isRunning ? 'pulse 1.5s infinite' : 'none'
        }} />
        {isRunning ? 'RUNNING' : 'PAUSED'}
      </span>

      <span>|</span>

      {/* Signal states */}
      <span>
        <span style={{ color: '#00ff88' }}>●{greenCount}</span>{' '}
        <span style={{ color: '#ffd700' }}>●{yellowCount}</span>{' '}
        <span style={{ color: '#ff3b3b' }}>●{redCount}</span>{' '}
        Signals
      </span>

      <span>|</span>
      <span>🚗 {vehicles.length} vehicles</span>
      <span>|</span>
      <span>📊 Avg queue: <b style={{ color: '#e8f4fd' }}>{avgQueue}</b></span>

      {activeAcc > 0 && (
        <>
          <span>|</span>
          <span style={{ color: '#ff3b3b', animation: 'pulse 0.8s infinite' }}>
            ⚠️ {activeAcc} accident{activeAcc > 1 ? 's' : ''} · {activeEV} emergency vehicle{activeEV !== 1 ? 's' : ''}
          </span>
        </>
      )}

      <span style={{ flex: 1 }} />

      <span style={{ color: aiOptimizationActive ? '#00ff88' : '#7a9bb5' }}>
        🤖 AI {aiOptimizationActive ? 'Optimizing' : 'Disabled'}
      </span>
      <span>|</span>
      <span>Chennai · Anna Nagar / Koyambedu · 13.085°N 80.210°E</span>
    </div>
  );
}
