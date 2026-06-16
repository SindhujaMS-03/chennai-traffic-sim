import { create } from 'zustand';
import { getSimState, MapAPI, SignalAPI } from '../services/trafficAPI.js';

export const useSimStore = create((set, get) => ({
  signals: [],
  vehicles: [],
  accidents: [],
  emergencyVehicles: [],
  roadSegments: [],
  selectedSignal: null,
  selectedFeedIndex: 0,
  logs: [],
  isRunning: true,
  accidentTriggerCooldown: 0,
  aiOptimizationActive: true,

  // Init
  init: () => {
    const state = getSimState();
    const roads = MapAPI.getRoadDensity().data;
    set({ signals: [...state.signals], vehicles: [...state.vehicles], roadSegments: roads });
  },

  // Sync state from simulation
  syncState: () => {
    const state = getSimState();
    const roads = MapAPI.getRoadDensity().data;
    set({
      signals: [...state.signals],
      vehicles: [...state.vehicles],
      accidents: [...state.accidents],
      emergencyVehicles: [...state.emergencyVehicles],
      roadSegments: [...roads],
    });
  },

  setSelectedSignal: (signal) => set({ selectedSignal: signal, selectedFeedIndex: 0 }),
  clearSelectedSignal: () => set({ selectedSignal: null }),

  cycleFeed: () => {
    const { selectedSignal, selectedFeedIndex } = get();
    if (!selectedSignal?.feeds) return;
    set({ selectedFeedIndex: (selectedFeedIndex + 1) % selectedSignal.feeds.length });
  },

  addLog: (message, type = 'info') => {
    const log = { id: Date.now() + Math.random(), message, type, time: new Date().toLocaleTimeString() };
    set(s => ({ logs: [log, ...s.logs].slice(0, 50) }));
  },

  triggerAccident: () => {
    const { signals, addLog, accidentTriggerCooldown } = get();
    if (accidentTriggerCooldown > 0) return;

    // Pick random position near a signal
    const sig = signals[Math.floor(Math.random() * signals.length)];
    const lat = sig.lat + (Math.random() - 0.5) * 0.003;
    const lng = sig.lng + (Math.random() - 0.5) * 0.003;

    const result = MapAPI.registerAccident(lat, lng, 'high');
    if (result.success) {
      addLog(`🚨 ACCIDENT at ${sig.name} area! Dispatching ambulance & fire engine...`, 'emergency');
      const hospital = MapAPI.getNearestHospital(lat, lng).data;
      if (hospital) {
        addLog(`🏥 Route cleared to ${hospital.name}`, 'success');
      }
    }
    set({ accidentTriggerCooldown: 60 }); // 60 ticks cooldown
  },

  toggleSimulation: () => set(s => ({ isRunning: !s.isRunning })),
  toggleAI: () => set(s => ({ aiOptimizationActive: !s.aiOptimizationActive })),

  decrementCooldown: () => set(s => ({ accidentTriggerCooldown: Math.max(0, s.accidentTriggerCooldown - 1) })),
}));
