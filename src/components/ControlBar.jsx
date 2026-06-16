import React from 'react';
import { useSimStore } from '../services/simStore.js';

export default function ControlBar() {
  const {
    isRunning, toggleSimulation,
    aiOptimizationActive, toggleAI,
    triggerAccident, accidentTriggerCooldown,
    signals, vehicles, accidents, emergencyVehicles
  } = useSimStore();

  const activeAccidents = accidents.filter(a => a.status !== 'resolved').length;
  const activeEmergency = emergencyVehicles.filter(v => v.status !== 'arrived').length;

  return (
    <div style={{
      height: 60, background: 'rgba(6,12,24,0.97)',
      borderBottom: '1px solid rgba(74,170,255,0.2)',
      display: 'flex', alignItems: 'center',
      padding: '0 16px', gap: 12, zIndex: 1001, flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg,#4af,#00ff88)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16
        }}>🚦</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e8f4fd', lineHeight: 1.2 }}>Chennai TMS</div>
          <div style={{ fontSize: 10, color: '#4af' }}>AI Traffic Management</div>
        </div>
      </div>

      <div style={{ width: 1, height: 32, background: 'rgba(74,170,255,0.2)', margin: '0 4px' }} />

      {/* Stats */}
      {[
        { icon: '🚦', label: 'Signals', value: signals.length, color: '#4af' },
        { icon: '🚗', label: 'Vehicles', value: vehicles.length, color: '#00ff88' },
        { icon: '⚠️', label: 'Accidents', value: activeAccidents, color: activeAccidents > 0 ? '#ff3b3b' : '#7a9bb5' },
        { icon: '🚑', label: 'Emergency', value: activeEmergency, color: activeEmergency > 0 ? '#ff6b35' : '#7a9bb5' },
      ].map(stat => (
        <div key={stat.label} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(255,255,255,0.04)', borderRadius: 8,
          padding: '6px 12px', border: '1px solid rgba(255,255,255,0.07)'
        }}>
          <span style={{ fontSize: 14 }}>{stat.icon}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
            <div style={{ fontSize: 10, color: '#7a9bb5' }}>{stat.label}</div>
          </div>
        </div>
      ))}

      <div style={{ flex: 1 }} />

      {/* AI toggle */}
      <button onClick={toggleAI} style={{
        padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600,
        background: aiOptimizationActive ? 'rgba(0,255,136,0.12)' : 'rgba(255,255,255,0.06)',
        border: `1px solid ${aiOptimizationActive ? 'rgba(0,255,136,0.4)' : 'rgba(255,255,255,0.12)'}`,
        color: aiOptimizationActive ? '#00ff88' : '#7a9bb5',
        transition: 'all 0.2s',
      }}>
        🤖 AI {aiOptimizationActive ? 'ON' : 'OFF'}
      </button>

      {/* Trigger accident */}
      <button
        onClick={triggerAccident}
        disabled={accidentTriggerCooldown > 0}
        style={{
          padding: '7px 14px', borderRadius: 8, cursor: accidentTriggerCooldown > 0 ? 'not-allowed' : 'pointer',
          fontSize: 12, fontWeight: 600,
          background: accidentTriggerCooldown > 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,59,59,0.15)',
          border: `1px solid ${accidentTriggerCooldown > 0 ? 'rgba(255,255,255,0.08)' : 'rgba(255,59,59,0.4)'}`,
          color: accidentTriggerCooldown > 0 ? '#7a9bb5' : '#ff3b3b',
          transition: 'all 0.2s',
        }}>
        {accidentTriggerCooldown > 0 ? `⏳ Cooldown (${accidentTriggerCooldown})` : '💥 Trigger Accident'}
      </button>

      {/* Play/Pause */}
      <button onClick={toggleSimulation} style={{
        padding: '7px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700,
        background: isRunning ? 'rgba(255,215,0,0.15)' : 'rgba(0,255,136,0.15)',
        border: `1px solid ${isRunning ? 'rgba(255,215,0,0.4)' : 'rgba(0,255,136,0.4)'}`,
        color: isRunning ? '#ffd700' : '#00ff88',
        transition: 'all 0.2s',
      }}>
        {isRunning ? '⏸ Pause' : '▶ Resume'}
      </button>
    </div>
  );
}
