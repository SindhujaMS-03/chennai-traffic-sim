/**
 * Traffic Simulation API Service
 * Simulates backend APIs for:
 * - Signal state management & inter-signal communication
 * - Vehicle tracking & routing
 * - Accident detection & emergency response
 * - AI traffic optimization
 */

import { TRAFFIC_SIGNALS, HOSPITALS, ROAD_SEGMENTS, VEHICLE_ROUTES } from '../data/chennaiData.js';

// ─── Internal state ──────────────────────────────────────────────────────────
let signals = TRAFFIC_SIGNALS.map(s => ({ ...s }));
let vehicles = [];
let accidents = [];
let emergencyVehicles = [];
let vehicleIdCounter = 0;
let accidentIdCounter = 0;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const getSignal = (id) => signals.find(s => s.id === id);

const getSignalCoords = (id) => {
  const s = getSignal(id);
  return s ? [s.lat, s.lng] : null;
};

const lerp = (a, b, t) => a + (b - a) * t;

const lerpCoord = (from, to, t) => [
  lerp(from[0], to[0], t),
  lerp(from[1], to[1], t),
];

const distBetween = (s1id, s2id) => {
  const a = getSignalCoords(s1id), b = getSignalCoords(s2id);
  if (!a || !b) return Infinity;
  const dlat = a[0] - b[0], dlng = a[1] - b[1];
  return Math.sqrt(dlat * dlat + dlng * dlng);
};

// Dijkstra from signal id to hospital – returns signal path
const findPathToHospital = (fromSignalId, hospital) => {
  const allIds = signals.map(s => s.id);
  const dist = {};
  const prev = {};
  const unvisited = new Set(allIds);
  allIds.forEach(id => { dist[id] = Infinity; prev[id] = null; });
  dist[fromSignalId] = 0;

  // Build adjacency using neighbors
  while (unvisited.size > 0) {
    let u = null;
    unvisited.forEach(id => { if (u === null || dist[id] < dist[u]) u = id; });
    if (dist[u] === Infinity) break;
    unvisited.delete(u);
    const sig = getSignal(u);
    (sig?.neighbors || []).forEach(nid => {
      if (!unvisited.has(nid)) return;
      const d = dist[u] + distBetween(u, nid);
      if (d < dist[nid]) { dist[nid] = d; prev[nid] = u; }
    });
  }

  // Find closest signal to hospital
  let closestSig = allIds[0];
  let closestDist = Infinity;
  allIds.forEach(id => {
    const s = getSignal(id);
    const d = Math.sqrt((s.lat-hospital.lat)**2 + (s.lng-hospital.lng)**2);
    if (d < closestDist) { closestDist = d; closestSig = id; }
  });

  // Reconstruct path
  const path = [];
  let cur = closestSig;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  return path;
};

// ─── Signal Timing AI Optimizer ──────────────────────────────────────────────
const optimizeSignalTiming = (signalId) => {
  const sig = getSignal(signalId);
  if (!sig) return;
  const neighborQueues = sig.neighbors.map(nid => getSignal(nid)?.queueLength || 0);
  const avgNeighborQueue = neighborQueues.reduce((a,b)=>a+b,0) / (neighborQueues.length || 1);
  
  // AI logic: increase green time if queue is high, reduce if low
  let greenTime = 30;
  if (sig.queueLength > 15) greenTime = 50;
  else if (sig.queueLength > 10) greenTime = 40;
  else if (sig.queueLength < 5) greenTime = 20;

  // Coordinate with neighbors – if neighbor queue is high, reduce own green
  if (avgNeighborQueue > 15) greenTime = Math.max(15, greenTime - 10);

  return { optimizedGreenTime: greenTime, reason: `Queue: ${sig.queueLength}, Neighbor avg: ${Math.round(avgNeighborQueue)}` };
};

// ─── MAP API ─────────────────────────────────────────────────────────────────
export const MapAPI = {
  getSignals: () => ({ success: true, data: signals }),

  getSignal: (id) => {
    const s = getSignal(id);
    return s ? { success: true, data: s } : { success: false, error: 'Not found' };
  },

  updateSignalState: (id, state) => {
    const s = getSignal(id);
    if (!s) return { success: false };
    s.state = state;
    s.nextState = state === 'green' ? 'yellow' : state === 'yellow' ? 'red' : 'green';
    return { success: true, data: s };
  },

  getHospitals: () => ({ success: true, data: HOSPITALS }),

  getNearestHospital: (lat, lng) => {
    let nearest = null, minDist = Infinity;
    HOSPITALS.forEach(h => {
      const d = Math.sqrt((h.lat-lat)**2 + (h.lng-lng)**2);
      if (d < minDist) { minDist = d; nearest = h; }
    });
    return { success: true, data: nearest };
  },

  getRoadDensity: () => ({ success: true, data: ROAD_SEGMENTS }),

  getVehicles: () => ({ success: true, data: vehicles }),

  getAccidents: () => ({ success: true, data: accidents }),

  getEmergencyVehicles: () => ({ success: true, data: emergencyVehicles }),

  registerAccident: (lat, lng, severity = 'medium') => {
    const acc = {
      id: `acc_${++accidentIdCounter}`,
      lat, lng, severity,
      timestamp: Date.now(),
      status: 'detected',
      ambulanceId: null,
      fireEngineId: null,
    };
    accidents.push(acc);
    // Trigger emergency response
    SignalAPI.handleEmergency(acc);
    return { success: true, data: acc };
  },

  resolveAccident: (id) => {
    const acc = accidents.find(a => a.id === id);
    if (acc) {
      acc.status = 'resolved';
      emergencyVehicles = emergencyVehicles.filter(v => v.accidentId !== id);
    }
    return { success: true };
  },

  updateSignalsFromAI: (updates) => {
    updates.forEach(u => {
      const s = getSignal(u.id);
      if (s) {
        if (u.timer !== undefined) s.timer = u.timer;
        if (u.state !== undefined) s.state = u.state;
      }
    });
    return { success: true };
  }
};

// ─── SIGNAL API (inter-signal communication) ─────────────────────────────────
export const SignalAPI = {
  getNeighbors: (id) => {
    const s = getSignal(id);
    if (!s) return { success: false };
    return { success: true, data: s.neighbors.map(nid => getSignal(nid)).filter(Boolean) };
  },

  propagateGreen: (path) => {
    // Sets signals along path to green in sequence
    path.forEach((id, i) => {
      setTimeout(() => {
        const s = getSignal(id);
        if (s) { s.state = 'green'; s.timer = 60; }
      }, i * 800);
    });
    return { success: true, path };
  },

  handleEmergency: (accident) => {
    const nearest = MapAPI.getNearestHospital(accident.lat, accident.lng).data;
    if (!nearest) return;

    // Find closest signal to accident
    let closestSig = signals[0], closestDist = Infinity;
    signals.forEach(s => {
      const d = Math.sqrt((s.lat-accident.lat)**2 + (s.lng-accident.lng)**2);
      if (d < closestDist) { closestDist = d; closestSig = s; }
    });

    const path = findPathToHospital(closestSig.id, nearest);

    // Create ambulance
    const amb = {
      id: `amb_${Date.now()}`,
      type: 'ambulance',
      accidentId: accident.id,
      path,
      progress: 0,
      speed: 0.008,
      lat: accident.lat,
      lng: accident.lng,
      status: 'responding',
      targetHospital: nearest,
    };
    emergencyVehicles.push(amb);
    accident.ambulanceId = amb.id;
    accident.status = 'ambulance_dispatched';

    // Propagate green along path
    SignalAPI.propagateGreen(path);

    // Create fire engine (slight delay)
    setTimeout(() => {
      const fire = {
        id: `fire_${Date.now()}`,
        type: 'fire_engine',
        accidentId: accident.id,
        path: [...path],
        progress: 0,
        speed: 0.006,
        lat: accident.lat + 0.001,
        lng: accident.lng + 0.001,
        status: 'responding',
        targetHospital: nearest,
      };
      emergencyVehicles.push(fire);
      accident.fireEngineId = fire.id;
    }, 2000);

    return { success: true, path, hospital: nearest };
  },

  clearPathForEmergency: (path) => {
    path.forEach(id => {
      const s = getSignal(id);
      if (s) { s.state = 'green'; s.timer = 90; }
    });
    return { success: true };
  },

  optimizeSignal: (id) => {
    const result = optimizeSignalTiming(id);
    const s = getSignal(id);
    if (s && result) { s.timer = result.optimizedGreenTime; }
    return { success: true, data: result };
  },

  getOptimizationData: () => {
    return {
      success: true,
      data: signals.map(s => ({
        id: s.id,
        queueLength: s.queueLength,
        state: s.state,
        timer: s.timer,
        optimization: optimizeSignalTiming(s.id),
      }))
    };
  }
};

// ─── Simulation tick ──────────────────────────────────────────────────────────
export const spawnVehicle = () => {
  const route = VEHICLE_ROUTES[Math.floor(Math.random() * VEHICLE_ROUTES.length)];
  const startSig = getSignal(route[0]);
  if (!startSig) return;
  const v = {
    id: `v_${++vehicleIdCounter}`,
    type: 'car',
    route,
    routeIndex: 0,
    progress: 0,
    speed: 0.003 + Math.random() * 0.003,
    lat: startSig.lat,
    lng: startSig.lng,
    stopped: false,
    color: `hsl(${Math.random()*60+180},70%,60%)`,
  };
  vehicles.push(v);
  if (vehicles.length > 60) vehicles.shift();
  return v;
};

export const tickSimulation = () => {
  // ── Advance normal vehicles ──
  vehicles.forEach(v => {
    const fromId = v.route[v.routeIndex];
    const toId = v.route[v.routeIndex + 1];
    if (!toId) {
      v.done = true;
      return;
    }
    const fromSig = getSignal(fromId);
    const toSig = getSignal(toId);
    if (!fromSig || !toSig) return;

    // Check if next signal is red – stop before it
    const distToNext = 1 - v.progress;
    if (distToNext < 0.15 && toSig.state === 'red') {
      v.stopped = true;
      toSig.queueLength = Math.min(30, (toSig.queueLength || 0) + 0.01);
      return;
    }
    v.stopped = false;

    const spd = v.speed * (v.stopped ? 0 : 1);
    v.progress += spd;

    if (v.progress >= 1) {
      v.routeIndex++;
      v.progress = 0;
      if (toSig) {
        toSig.queueLength = Math.max(0, (toSig.queueLength || 0) - 0.5);
      }
    }

    const from = [fromSig.lat, fromSig.lng];
    const to = [toSig.lat, toSig.lng];
    const pos = lerpCoord(from, to, v.progress);
    v.lat = pos[0];
    v.lng = pos[1];
  });

  // Remove done vehicles
  vehicles = vehicles.filter(v => !v.done);

  // ── Advance emergency vehicles ──
  emergencyVehicles.forEach(ev => {
    if (ev.status === 'arrived') return;
    const fromId = ev.path[Math.floor(ev.progress)];
    const toId = ev.path[Math.floor(ev.progress) + 1];
    if (!toId) { ev.status = 'arrived'; return; }

    const fromSig = getSignal(fromId);
    const toSig = getSignal(toId);
    if (!fromSig || !toSig) return;

    ev.progress += ev.speed * 4; // faster than normal

    const segProgress = ev.progress - Math.floor(ev.progress - ev.speed * 4);
    const from = [fromSig.lat, fromSig.lng];
    const to = [toSig.lat, toSig.lng];
    const pos = lerpCoord(from, to, Math.min(1, ev.progress % 1));
    ev.lat = pos[0];
    ev.lng = pos[1];

    if (ev.progress >= ev.path.length - 1) {
      ev.status = 'arrived';
      const accIdx = accidents.findIndex(a => a.id === ev.accidentId);
      if (accIdx >= 0) accidents[accIdx].status = 'resolved';
    }
  });

  // ── Cycle signal states ──
  signals.forEach(s => {
    s._tick = (s._tick || 0) + 1;
    const cycleDur = s.state === 'green' ? s.timer : s.state === 'yellow' ? s.yellowTimer : 40;
    if (s._tick >= cycleDur * 5) {
      s._tick = 0;
      if (s.state === 'green') s.state = 'yellow';
      else if (s.state === 'yellow') s.state = 'red';
      else s.state = 'green';
      s.nextState = s.state === 'green' ? 'yellow' : s.state === 'yellow' ? 'red' : 'green';

      // Update queue
      if (s.state === 'green') s.queueLength = Math.max(0, s.queueLength - 3);
      if (s.state === 'red') s.queueLength = Math.min(30, s.queueLength + 1);

      // Trigger AI optimization periodically
      SignalAPI.optimizeSignal(s.id);
    }
    s._remainingTick = Math.max(0, cycleDur * 5 - (s._tick || 0));
  });

  // Randomly update road densities
  if (Math.random() < 0.02) {
    const seg = ROAD_SEGMENTS[Math.floor(Math.random() * ROAD_SEGMENTS.length)];
    const densities = ['low', 'medium', 'high'];
    seg.density = densities[Math.floor(Math.random() * 3)];
  }
};

// Export mutable state references
export const getSimState = () => ({ signals, vehicles, accidents, emergencyVehicles });
