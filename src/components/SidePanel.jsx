import React, { useState } from 'react';
import { useSimStore } from '../services/simStore.js';

const STATE_COLOR = { green: '#00ff88', yellow: '#ffd700', red: '#ff3b3b' };
const LOG_COLORS = { emergency: '#ff3b3b', success: '#00ff88', info: '#4af', warn: '#ffd700' };

export default function SidePanel() {
  const { signals, logs, accidents, emergencyVehicles, setSelectedSignal } = useSimStore();
  const [tab, setTab] = useState('signals');

  const activeAcc = accidents.filter(a => a.status !== 'resolved');
  const activeEV = emergencyVehicles.filter(v => v.status !== 'arrived');

  return (
    <div style={{
      width: 260, background: 'rgba(6,12,24,0.97)',
      borderRight: '1px solid rgba(74,170,255,0.15)',
      display: 'flex', flexDirection: 'column', zIndex: 999, flexShrink: 0
    }}>
      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(74,170,255,0.15)' }}>
        {['signals','log','emergency'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '10px 4px', border: 'none', cursor: 'pointer', fontSize: 11,
            fontWeight: tab === t ? 700 : 400,
            background: tab === t ? 'rgba(74,170,255,0.12)' : 'transparent',
            color: tab === t ? '#4af' : '#7a9bb5',
            borderBottom: tab === t ? '2px solid #4af' : '2px solid transparent',
            textTransform: 'uppercase', letterSpacing: 0.5, transition: 'all 0.2s'
          }}>
            {t === 'emergency' ? `🚨 ${activeAcc.length > 0 ? activeAcc.length : ''}` : t === 'signals' ? '🚦' : '📋'} {t}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>

        {/* SIGNALS TAB */}
        {tab === 'signals' && (
          <div>
            <div style={{ fontSize: 10, color: '#7a9bb5', padding: '4px 4px 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
              {signals.length} Active Signals
            </div>
            {signals.map(sig => (
              <div
                key={sig.id}
                onClick={() => setSelectedSignal({ ...sig })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 10px', marginBottom: 4, borderRadius: 8, cursor: 'pointer',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(74,170,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div style={{
                  width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
                  background: STATE_COLOR[sig.state],
                  boxShadow: `0 0 6px ${STATE_COLOR[sig.state]}`
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: '#e8f4fd', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {sig.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#7a9bb5' }}>
                    Queue: {Math.round(sig.queueLength)} · {sig.state.toUpperCase()}
                  </div>
                </div>
                {/* Queue bar */}
                <div style={{ width: 32, textAlign: 'right' }}>
                  <div style={{ fontSize: 10, color: sig.queueLength > 15 ? '#ff3b3b' : sig.queueLength > 8 ? '#ffd700' : '#00ff88', fontWeight: 700 }}>
                    {Math.round(sig.queueLength)}
                  </div>
                </div>
              </div>
            ))}

            {/* Density Legend */}
            <div style={{ marginTop: 16, padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: '#7a9bb5', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Road Density</div>
              {[
                { color: 'rgba(255,60,60,0.9)', label: 'High Traffic' },
                { color: 'rgba(255,200,0,0.9)', label: 'Medium Traffic' },
                { color: 'rgba(100,200,100,0.7)', label: 'Normal Flow' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                  <div style={{ width: 24, height: 4, borderRadius: 2, background: item.color }} />
                  <span style={{ fontSize: 11, color: '#e8f4fd' }}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Signal legend */}
            <div style={{ marginTop: 10, padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: '#7a9bb5', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Map Legend</div>
              {[
                { icon: '🟢', label: 'Traffic Signal' },
                { icon: '🏥', label: 'Hospital' },
                { icon: '⚠️', label: 'Accident' },
                { icon: '🔵', label: 'Normal Vehicle' },
                { icon: '⚪', label: 'Ambulance' },
                { icon: '🟠', label: 'Fire Engine' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14 }}>{item.icon}</span>
                  <span style={{ fontSize: 11, color: '#e8f4fd' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LOG TAB */}
        {tab === 'log' && (
          <div>
            <div style={{ fontSize: 10, color: '#7a9bb5', padding: '4px 4px 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
              Activity Log
            </div>
            {logs.length === 0 && (
              <div style={{ color: '#7a9bb5', fontSize: 12, textAlign: 'center', padding: 20 }}>No events yet...</div>
            )}
            {logs.map(log => (
              <div key={log.id} style={{
                padding: '7px 10px', marginBottom: 4, borderRadius: 7,
                background: `${LOG_COLORS[log.type] || '#4af'}11`,
                border: `1px solid ${LOG_COLORS[log.type] || '#4af'}33`,
              }}>
                <div style={{ fontSize: 11, color: LOG_COLORS[log.type] || '#4af', lineHeight: 1.4 }}>{log.message}</div>
                <div style={{ fontSize: 10, color: '#7a9bb5', marginTop: 2 }}>{log.time}</div>
              </div>
            ))}
          </div>
        )}

        {/* EMERGENCY TAB */}
        {tab === 'emergency' && (
          <div>
            <div style={{ fontSize: 10, color: '#7a9bb5', padding: '4px 4px 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
              Emergency Status
            </div>

            {activeAcc.length === 0 ? (
              <div style={{
                padding: 16, textAlign: 'center', color: '#00ff88', fontSize: 12,
                background: 'rgba(0,255,136,0.06)', borderRadius: 8, border: '1px solid rgba(0,255,136,0.2)'
              }}>
                ✓ No Active Accidents
              </div>
            ) : (
              activeAcc.map(acc => (
                <div key={acc.id} style={{
                  padding: '10px', marginBottom: 8, borderRadius: 8,
                  background: 'rgba(255,59,59,0.08)', border: '1px solid rgba(255,59,59,0.35)'
                }}>
                  <div style={{ fontSize: 12, color: '#ff3b3b', fontWeight: 700, marginBottom: 4 }}>
                    ⚠️ ACCIDENT #{acc.id.split('_')[1]}
                  </div>
                  <div style={{ fontSize: 11, color: '#e8f4fd' }}>Severity: {acc.severity}</div>
                  <div style={{ fontSize: 11, color: '#7a9bb5' }}>Status: {acc.status.replace(/_/g,' ')}</div>
                  <div style={{ fontSize: 11, color: '#7a9bb5' }}>
                    Lat: {acc.lat.toFixed(4)}, Lng: {acc.lng.toFixed(4)}
                  </div>
                </div>
              ))
            )}

            {activeEV.length > 0 && (
              <>
                <div style={{ fontSize: 10, color: '#7a9bb5', padding: '8px 4px 4px', textTransform: 'uppercase' }}>
                  Emergency Vehicles
                </div>
                {activeEV.map(ev => (
                  <div key={ev.id} style={{
                    padding: '10px', marginBottom: 6, borderRadius: 8,
                    background: ev.type === 'ambulance' ? 'rgba(255,255,255,0.06)' : 'rgba(255,107,53,0.08)',
                    border: `1px solid ${ev.type === 'ambulance' ? 'rgba(255,255,255,0.2)' : 'rgba(255,107,53,0.35)'}`,
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: ev.type === 'ambulance' ? '#fff' : '#ff6b35', marginBottom: 4 }}>
                      {ev.type === 'ambulance' ? '🚑 Ambulance' : '🚒 Fire Engine'}
                    </div>
                    <div style={{ fontSize: 11, color: '#e8f4fd' }}>Status: {ev.status}</div>
                    {ev.targetHospital && (
                      <div style={{ fontSize: 11, color: '#4af' }}>→ {ev.targetHospital.name}</div>
                    )}
                    <div style={{ marginTop: 6, background: 'rgba(0,0,0,0.3)', borderRadius: 4, height: 4 }}>
                      <div style={{
                        height: '100%', borderRadius: 4,
                        background: ev.type === 'ambulance' ? '#fff' : '#ff6b35',
                        width: `${Math.min(100, (ev.progress / (ev.path?.length || 1)) * 100)}%`,
                        transition: 'width 0.3s'
                      }} />
                    </div>
                    <div style={{ fontSize: 10, color: '#7a9bb5', marginTop: 2 }}>
                      Progress: {Math.round((ev.progress / (ev.path?.length || 1)) * 100)}%
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* AI signal optimization summary */}
            <div style={{ marginTop: 12, padding: '10px', background: 'rgba(0,255,136,0.05)', borderRadius: 8, border: '1px solid rgba(0,255,136,0.15)' }}>
              <div style={{ fontSize: 10, color: '#00ff88', fontWeight: 700, marginBottom: 6 }}>🤖 AI SIGNAL COORDINATION</div>
              <div style={{ fontSize: 11, color: '#e8f4fd' }}>
                {activeAcc.length > 0
                  ? `Clearing green corridor for ${activeEV.length} emergency vehicle(s)`
                  : 'Optimizing flow across all intersections'}
              </div>
              <div style={{ fontSize: 10, color: '#7a9bb5', marginTop: 4 }}>
                Inter-signal communication active · Dijkstra routing enabled
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
