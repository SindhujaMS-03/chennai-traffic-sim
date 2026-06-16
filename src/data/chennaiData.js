// Chennai - Anna Nagar / Koyambedu / Arumbakkam area
// Center: ~13.085, 80.210

export const MAP_CENTER = [13.085, 80.210];
export const MAP_ZOOM = 15;

export const TRAFFIC_SIGNALS = [
  {
    id: 'ts_1', name: 'Koyambedu Junction',
    lat: 13.0712, lng: 80.1993,
    state: 'green', timer: 30, yellowTimer: 5,
    queueLength: 12, nextState: 'yellow',
    neighbors: ['ts_2', 'ts_3', 'ts_4'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/koyambedu${i+1}/480/270`)
  },
  {
    id: 'ts_2', name: 'Arumbakkam Signal',
    lat: 13.0768, lng: 80.2087,
    state: 'red', timer: 45, yellowTimer: 5,
    queueLength: 8, nextState: 'green',
    neighbors: ['ts_1', 'ts_5', 'ts_6'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/arumbakkam${i+1}/480/270`)
  },
  {
    id: 'ts_3', name: 'Anna Nagar West Signal',
    lat: 13.0845, lng: 80.2090,
    state: 'green', timer: 25, yellowTimer: 5,
    queueLength: 5, nextState: 'yellow',
    neighbors: ['ts_2', 'ts_7', 'ts_8'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/annanagar${i+1}/480/270`)
  },
  {
    id: 'ts_4', name: 'Koyambedu Market Signal',
    lat: 13.0689, lng: 80.1945,
    state: 'yellow', timer: 5, yellowTimer: 5,
    queueLength: 20, nextState: 'red',
    neighbors: ['ts_1', 'ts_9'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/market${i+1}/480/270`)
  },
  {
    id: 'ts_5', name: 'CMBT Signal',
    lat: 13.0724, lng: 80.2042,
    state: 'red', timer: 35, yellowTimer: 5,
    queueLength: 15, nextState: 'green',
    neighbors: ['ts_2', 'ts_4', 'ts_6'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/cmbt${i+1}/480/270`)
  },
  {
    id: 'ts_6', name: 'Vadapalani Signal',
    lat: 13.0743, lng: 80.2108,
    state: 'green', timer: 40, yellowTimer: 5,
    queueLength: 9, nextState: 'yellow',
    neighbors: ['ts_2', 'ts_5', 'ts_7'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/vadapalani${i+1}/480/270`)
  },
  {
    id: 'ts_7', name: 'Anna Nagar Tower Signal',
    lat: 13.0867, lng: 80.2134,
    state: 'red', timer: 20, yellowTimer: 5,
    queueLength: 7, nextState: 'green',
    neighbors: ['ts_3', 'ts_6', 'ts_8'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/tower${i+1}/480/270`)
  },
  {
    id: 'ts_8', name: 'Anna Nagar East Signal',
    lat: 13.0889, lng: 80.2178,
    state: 'green', timer: 30, yellowTimer: 5,
    queueLength: 4, nextState: 'yellow',
    neighbors: ['ts_3', 'ts_7'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/annaeast${i+1}/480/270`)
  },
  {
    id: 'ts_9', name: 'Nerkundram Signal',
    lat: 13.0658, lng: 80.1978,
    state: 'yellow', timer: 5, yellowTimer: 5,
    queueLength: 18, nextState: 'red',
    neighbors: ['ts_4', 'ts_5'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/nerkundram${i+1}/480/270`)
  },
  {
    id: 'ts_10', name: 'Saligramam Signal',
    lat: 13.0798, lng: 80.2026,
    state: 'red', timer: 42, yellowTimer: 5,
    queueLength: 11, nextState: 'green',
    neighbors: ['ts_5', 'ts_6', 'ts_3'],
    feeds: Array.from({length:30}, (_,i) => `https://picsum.photos/seed/saligramam${i+1}/480/270`)
  },
];

export const HOSPITALS = [
  {
    id: 'h_1', name: 'Vijaya Hospital',
    lat: 13.0767, lng: 80.2145,
    type: 'Super Specialty', beds: 350, emergency: true
  },
  {
    id: 'h_2', name: 'KMCH - Koyambedu',
    lat: 13.0698, lng: 80.2010,
    type: 'Multi Specialty', beds: 200, emergency: true
  },
  {
    id: 'h_3', name: 'Global Hospital',
    lat: 13.0831, lng: 80.2056,
    type: 'Super Specialty', beds: 450, emergency: true
  },
  {
    id: 'h_4', name: 'Dr. Mehta Hospitals',
    lat: 13.0882, lng: 80.2167,
    type: 'Multi Specialty', beds: 180, emergency: true
  },
];

// Road segments between signals with traffic density
export const ROAD_SEGMENTS = [
  { from: 'ts_1', to: 'ts_2', density: 'high' },
  { from: 'ts_1', to: 'ts_4', density: 'medium' },
  { from: 'ts_2', to: 'ts_3', density: 'low' },
  { from: 'ts_2', to: 'ts_5', density: 'high' },
  { from: 'ts_2', to: 'ts_6', density: 'medium' },
  { from: 'ts_3', to: 'ts_7', density: 'low' },
  { from: 'ts_3', to: 'ts_8', density: 'low' },
  { from: 'ts_4', to: 'ts_5', density: 'high' },
  { from: 'ts_4', to: 'ts_9', density: 'medium' },
  { from: 'ts_5', to: 'ts_6', density: 'high' },
  { from: 'ts_5', to: 'ts_10', density: 'medium' },
  { from: 'ts_6', to: 'ts_7', density: 'medium' },
  { from: 'ts_7', to: 'ts_8', density: 'low' },
  { from: 'ts_9', to: 'ts_5', density: 'high' },
  { from: 'ts_10', to: 'ts_3', density: 'medium' },
];

// Routes for vehicles between signals
export const VEHICLE_ROUTES = [
  ['ts_1', 'ts_2', 'ts_5', 'ts_6'],
  ['ts_4', 'ts_1', 'ts_2', 'ts_3'],
  ['ts_9', 'ts_4', 'ts_1', 'ts_2'],
  ['ts_5', 'ts_10', 'ts_3', 'ts_7'],
  ['ts_6', 'ts_7', 'ts_8'],
  ['ts_3', 'ts_2', 'ts_1', 'ts_4'],
  ['ts_2', 'ts_6', 'ts_7', 'ts_3'],
  ['ts_1', 'ts_5', 'ts_10', 'ts_3'],
];

export const DENSITY_COLORS = {
  high: 'rgba(255, 60, 60, 0.8)',
  medium: 'rgba(255, 200, 0, 0.7)',
  low: 'rgba(100, 200, 100, 0.35)',
};
