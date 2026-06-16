import React, { useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { MAP_CENTER, MAP_ZOOM, DENSITY_COLORS, HOSPITALS } from '../data/chennaiData.js';
import { useSimStore } from '../services/simStore.js';

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: '', iconUrl: '', shadowUrl: '' });

const SIGNAL_COLORS = { green: '#00ff88', yellow: '#ffd700', red: '#ff3b3b' };

const createSignalIcon = (state, isEmergencyCleared = false) => {
  const color = isEmergencyCleared ? '#00ff88' : SIGNAL_COLORS[state] || '#aaa';
  const glow = isEmergencyCleared ? '0 0 16px #00ff88, 0 0 32px #00ff88' : `0 0 8px ${color}`;
  const ring = isEmergencyCleared ? 'border: 3px solid #fff;' : '';
  return L.divIcon({
    className: '',
    html: `<div style="
      width:20px;height:20px;border-radius:50%;
      background:${color};
      box-shadow:${glow};
      border:2px solid rgba(255,255,255,0.6);
      ${ring}
      transition: background 0.3s, box-shadow 0.3s;
      cursor:pointer;
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const createVehicleIcon = (type, stopped) => {
  const colors = { car: '#4af', ambulance: '#fff', fire_engine: '#ff6b35' };
  const color = colors[type] || '#4af';
  const size = type === 'car' ? 10 : 16;
  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px;height:${size}px;
      border-radius:${type==='car'?'2px':'50%'};
      background:${color};
      box-shadow:0 0 ${type==='car'?'4px':'10px'} ${color};
      opacity:${stopped?0.6:1};
      ${type!=='car'?'animation:emergencyPulse 0.5s infinite;border:2px solid white;':''}
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
  });
};

const createHospitalIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:28px;height:28px;border-radius:6px;
    background:#1a3a4a;border:2px solid #00ccff;
    display:flex;align-items:center;justify-content:center;
    font-size:16px;cursor:pointer;
    box-shadow:0 0 10px rgba(0,200,255,0.5);
  ">🏥</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const createAccidentIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:24px;height:24px;border-radius:50%;
    background:rgba(255,50,50,0.9);
    display:flex;align-items:center;justify-content:center;
    font-size:14px;animation:emergencyPulse 0.8s infinite;
    box-shadow:0 0 20px #ff3b3b;
  ">⚠️</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function TrafficMap() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layersRef = useRef({ signals: {}, vehicles: {}, roads: [], hospitals: {}, accidents: {} });

  const { signals, vehicles, accidents, emergencyVehicles, roadSegments, setSelectedSignal, addLog } = useSimStore();

  // Initialize map
  useEffect(() => {
    if (mapInstance.current) return;
    const map = L.map(mapRef.current, {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map);

    mapInstance.current = map;

    // Add hospitals (static)
    HOSPITALS.forEach(h => {
      const marker = L.marker([h.lat, h.lng], { icon: createHospitalIcon() }).addTo(map);
      marker.bindTooltip(`<b>${h.name}</b><br>${h.type} | ${h.beds} beds`, {
        className: 'custom-tooltip', permanent: false
      });
      layersRef.current.hospitals[h.id] = marker;
    });

    return () => { map.remove(); mapInstance.current = null; };
  }, []);

  // Update road segments (density colors)
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !signals.length) return;

    // Clear old roads
    layersRef.current.roads.forEach(r => map.removeLayer(r));
    layersRef.current.roads = [];

    const signalMap = {};
    signals.forEach(s => { signalMap[s.id] = s; });

    roadSegments.forEach(seg => {
      const from = signalMap[seg.from], to = signalMap[seg.to];
      if (!from || !to) return;
      const color = DENSITY_COLORS[seg.density] || DENSITY_COLORS.low;
      const weight = seg.density === 'high' ? 7 : seg.density === 'medium' ? 5 : 3;

      const poly = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], {
        color, weight, opacity: 0.85, lineCap: 'round'
      }).addTo(map);

      const label = seg.density === 'high' ? '🔴 High' : seg.density === 'medium' ? '🟡 Medium' : '🟢 Normal';
      poly.bindTooltip(`Traffic: ${label}`, { className: 'custom-tooltip' });
      layersRef.current.roads.push(poly);
    });
  }, [roadSegments, signals]);

  // Update signal markers
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !signals.length) return;
    const layers = layersRef.current;

    signals.forEach(sig => {
      const isEmergency = sig.state === 'green' && sig._emergencyCleared;
      const icon = createSignalIcon(sig.state, isEmergency);

      if (layers.signals[sig.id]) {
        layers.signals[sig.id].setIcon(icon);
        layers.signals[sig.id].setLatLng([sig.lat, sig.lng]);
      } else {
        const marker = L.marker([sig.lat, sig.lng], { icon, zIndexOffset: 100 }).addTo(map);
        marker.on('click', () => {
          setSelectedSignal({ ...sig });
          addLog(`📍 Viewing ${sig.name} — Queue: ${sig.queueLength}, State: ${sig.state}`, 'info');
        });
        layers.signals[sig.id] = marker;
      }
    });
  }, [signals]);

  // Update vehicles
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const layers = layersRef.current;

    const allVehicles = [
      ...vehicles.map(v => ({ ...v })),
      ...emergencyVehicles.map(ev => ({ ...ev, type: ev.type }))
    ];

    const activeIds = new Set(allVehicles.map(v => v.id));

    // Remove stale markers
    Object.keys(layers.vehicles).forEach(id => {
      if (!activeIds.has(id)) {
        map.removeLayer(layers.vehicles[id]);
        delete layers.vehicles[id];
      }
    });

    allVehicles.forEach(v => {
      if (!v.lat || !v.lng) return;
      const icon = createVehicleIcon(v.type, v.stopped);
      if (layers.vehicles[v.id]) {
        layers.vehicles[v.id].setLatLng([v.lat, v.lng]);
        layers.vehicles[v.id].setIcon(icon);
      } else {
        const marker = L.marker([v.lat, v.lng], { icon, zIndexOffset: 200 }).addTo(map);
        if (v.type !== 'car') {
          marker.bindTooltip(`<b>${v.type.replace('_',' ').toUpperCase()}</b><br>Status: ${v.status}`, {
            permanent: false, className: 'custom-tooltip'
          });
        }
        layers.vehicles[v.id] = marker;
      }
    });
  }, [vehicles, emergencyVehicles]);

  // Update accidents
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const layers = layersRef.current;

    const activeAcc = new Set(accidents.filter(a => a.status !== 'resolved').map(a => a.id));

    Object.keys(layers.accidents).forEach(id => {
      if (!activeAcc.has(id)) {
        map.removeLayer(layers.accidents[id]);
        delete layers.accidents[id];
      }
    });

    accidents.filter(a => a.status !== 'resolved').forEach(acc => {
      if (!layers.accidents[acc.id]) {
        const marker = L.marker([acc.lat, acc.lng], { icon: createAccidentIcon(), zIndexOffset: 300 }).addTo(map);
        marker.bindTooltip(`⚠️ ACCIDENT<br>Severity: ${acc.severity}<br>Status: ${acc.status}`, {
          className: 'custom-tooltip', permanent: true
        });
        layers.accidents[acc.id] = marker;
      } else {
        layers.accidents[acc.id].setLatLng([acc.lat, acc.lng]);
      }
    });
  }, [accidents]);

  return (
     <div
    style={{
      position: 'relative',
      width: '100%',
      height: '100%'
    }}
  >
    <div
      ref={mapRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '500px'
      }}
    />
    
      <style>{`
        .custom-tooltip {
          background: rgba(10,20,40,0.92) !important;
          border: 1px solid rgba(74,170,255,0.4) !important;
          color: #e8f4fd !important;
          font-family: 'Segoe UI', sans-serif !important;
          font-size: 12px !important;
          border-radius: 6px !important;
          padding: 6px 10px !important;
          white-space: nowrap;
        }
        .leaflet-tooltip-top::before { border-top-color: rgba(74,170,255,0.4) !important; }
      `}</style>
    </div>
  );
}
