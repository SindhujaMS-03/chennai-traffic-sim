import { useEffect, useRef } from 'react';
import { tickSimulation, spawnVehicle } from '../services/trafficAPI.js';
import { useSimStore } from '../services/simStore.js';

const TICK_MS = 100;         // simulation tick every 100ms
const SPAWN_EVERY = 8;       // spawn a vehicle every 8 ticks
const ACCIDENT_EVERY = 600;  // random accident check every 600 ticks (~60s)

export function useSimulation() {
  const tickRef = useRef(0);
  const intervalRef = useRef(null);
  const { isRunning, syncState, addLog, triggerAccident, decrementCooldown } = useSimStore();

  useEffect(() => {
    const store = useSimStore.getState();
    store.init();
    // Spawn initial vehicles
    for (let i = 0; i < 15; i++) spawnVehicle();
    store.syncState();
    addLog('🟢 Simulation initialized — Chennai Anna Nagar area loaded', 'success');
    addLog('🤖 AI Traffic Optimizer active', 'info');
    addLog('📡 Signal communication network established', 'info');
  }, []);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      tickRef.current++;
      const tick = tickRef.current;

      // Spawn vehicles periodically
      if (tick % SPAWN_EVERY === 0) spawnVehicle();

      // Tick simulation physics
      tickSimulation();

      // Random accident
      if (tick % ACCIDENT_EVERY === 0 && Math.random() < 0.4) {
        triggerAccident();
      }

      // Decrement accident cooldown
      if (tick % 10 === 0) decrementCooldown();

      // Sync React state every 2 ticks (50ms visual update)
      if (tick % 2 === 0) syncState();

    }, TICK_MS);

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);
}
