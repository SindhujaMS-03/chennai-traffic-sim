import React, { useState, useEffect } from 'react';
import { useSimStore } from '../services/simStore.js';
import { SignalAPI } from '../services/trafficAPI.js';

const STATE_COLOR = { green: '#00ff88', yellow: '#ffd700', red: '#ff3b3b' };

export default function SignalPanel() {
  const { selectedSignal, clearSelectedSignal, selectedFeedIndex, cycleFeed, signals } = useSimStore();
  const [feedError, setFeedError] = useState(false);
  const [optimization, setOptimization] = useState(null);

  // Get live signal data from store (refreshes every tick)
  const liveSignal = signals.find(s => s.id === selectedSignal?.id) || selectedSignal;

  useEffect(() => {
    setFeedError(false);
  }, [selectedFeedIndex, selectedSignal?.id]);

  useEffect(() => {
    if (!liveSignal) return;
    const result = SignalAPI.optimizeSignal(liveSignal.id);
    if (result?.data) setOptimization(result.data);
  }, [liveSignal?.id]);

  if (!liveSignal) return null;

  const feeds = liveSignal.feeds || [];
  const currentFeed = feeds[selectedFeedIndex % feeds.length];
  const stateColor = STATE_COLOR[liveSignal.state] || '#aaa';
  const remainSecs = Math.round((liveSignal._remainingTick || 0) / 5);

  return (
    <div style={{
      position: 'absolute', top: 80, right: 16, width: 320,
      background: 'rgba(8,16,32,0.96)', border: '1px solid rgba(74,170,255,0.3)',
      borderRadius: 12, overflow: 'hidden', zIndex: 1000,
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      animation: 'slideIn 0.2s ease',
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(74,170,255,0.1)', padding: '12px 16px',
        borderBottom: '1px solid rgba(74,170,255,0.2)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <div style={{ fontSize: 11, color: '#7a9bb5', textTransform: 'uppercase', letterSpacing: 1 }}>Traffic Signal</div>
          <div style={{ fontWeight: 700, color: '#e8f4fd', fontSize: 14 }}>{liveSignal.name}</div>
        </div>
        <button onClick={clearSelectedSignal} style={{
          background: 'rgba(255,255,255,0.08)', border: 'none', color: '#7a9bb5',
          width: 28, height: 28, borderRadius: 6, cursor: 'pointer', fontSize: 16, lineHeight: '28px'
        }}>✕</button>
      </div>

      {/* Live Feed */}
      <div style={{ position: 'relative', background: '#000' }}>
        <div style={{
          position: 'absolute', top: 8, left: 8, zIndex: 2,
          background: 'rgba(255,0,0,0.85)', color: '#fff', fontSize: 10,
          padding: '2px 8px', borderRadius: 10, fontWeight: 700, letterSpacing: 1,
          display: 'flex', alignItems: 'center', gap: 4
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', display: 'inline-block', animation: 'pulse 1s infinite' }} />
          LIVE
        </div>
        <div style={{
          position: 'absolute', top: 8, right: 8, zIndex: 2,
          background: 'rgba(0,0,0,0.6)', color: '#aaa', fontSize: 10,
          padding: '2px 8px', borderRadius: 10
        }}>
          Feed {(selectedFeedIndex % feeds.length) + 1}/{feeds.length}
        </div>

        {feedError ? (
          <div style={{
            width: '100%', height: 160, background: '#0a1428',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            color: '#7a9bb5', fontSize: 13
          }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📷</div>
            <div>Camera Feed Unavailable</div>
          </div>
        ) : (
          <img
            src={currentFeed}
            alt="Traffic feed"
            onError={() => setFeedError(true)}
            style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
          />
        )}

        <button onClick={cycleFeed} style={{
          position: 'absolute', bottom: 8, right: 8,
          background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.2)',
          color: '#fff', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 11
        }}>Next Feed ▶</button>
      </div>

      {/* Signal state */}
      <div style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          {['red','yellow','green'].map(s => (
            <div key={s} style={{
              flex: 1, textAlign: 'center', padding: '8px 4px',
              background: liveSignal.state === s ? `${STATE_COLOR[s]}22` : 'rgba(255,255,255,0.04)',
              border: `1px solid ${liveSignal.state === s ? STATE_COLOR[s] : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 8, transition: 'all 0.3s'
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%', margin: '0 auto 4px',
                background: STATE_COLOR[s],
                boxShadow: liveSignal.state === s ? `0 0 10px ${STATE_COLOR[s]}` : 'none',
                opacity: liveSignal.state === s ? 1 : 0.3
              }} />
              <div style={{ fontSize: 10, color: liveSignal.state === s ? '#e8f4fd' : '#7a9bb5', textTransform: 'capitalize' }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          {[
            { label: 'Queue Length', value: `${Math.round(liveSignal.queueLength || 0)} vehicles`, icon: '🚗' },
            { label: 'Time Remaining', value: `${remainSecs}s`, icon: '⏱' },
            { label: 'Signal Timing', value: `G:${liveSignal.timer}s Y:${liveSignal.yellowTimer}s`, icon: '🕐' },
            { label: 'Next State', value: liveSignal.nextState?.toUpperCase() || '—', icon: '⏭', color: STATE_COLOR[liveSignal.nextState] },
          ].map(item => (
            <div key={item.label} style={{
              background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px',
              border: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{ fontSize: 10, color: '#7a9bb5', marginBottom: 2 }}>{item.icon} {item.label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: item.color || '#e8f4fd' }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* AI Optimization */}
        {optimization && (
          <div style={{
            background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)',
            borderRadius: 8, padding: '10px 12px'
          }}>
            <div style={{ fontSize: 10, color: '#00ff88', marginBottom: 4, fontWeight: 700 }}>🤖 AI OPTIMIZATION</div>
            <div style={{ fontSize: 12, color: '#e8f4fd' }}>
              Suggested Green: <b style={{ color: '#00ff88' }}>{optimization.optimizedGreenTime}s</b>
            </div>
            <div style={{ fontSize: 11, color: '#7a9bb5', marginTop: 2 }}>{optimization.reason}</div>
          </div>
        )}

        {/* Neighbors */}
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 10, color: '#7a9bb5', marginBottom: 6 }}>CONNECTED SIGNALS</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {(liveSignal.neighbors || []).map(nid => {
              const n = signals.find(s => s.id === nid);
              return n ? (
                <span key={nid} style={{
                  fontSize: 10, padding: '3px 8px', borderRadius: 10,
                  background: `${STATE_COLOR[n.state]}22`,
                  border: `1px solid ${STATE_COLOR[n.state]}66`,
                  color: STATE_COLOR[n.state]
                }}>
                  {n.name.split(' ')[0]}
                </span>
              ) : null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
