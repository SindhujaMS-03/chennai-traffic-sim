# 🚦 Chennai AI Traffic Management Simulation

A real-time traffic simulation for Chennai's **Anna Nagar / Koyambedu / Arumbakkam** area built with **React + Vite + Leaflet**.

---

## ⚡ Quick Start (VS Code)

### Prerequisites
Make sure you have these installed:
- **Node.js** v18 or higher → https://nodejs.org
- **npm** v9 or higher (comes with Node)
- **VS Code** → https://code.visualstudio.com

### Step 1 — Open in VS Code
```bash
# Unzip the project, then open VS Code in that folder
code chennai-traffic-sim
```

Or open VS Code → **File → Open Folder** → select the `chennai-traffic-sim` folder.

---

### Step 2 — Install dependencies

Open the **integrated terminal** in VS Code:
- Press `` Ctrl+` `` (backtick) or go to **Terminal → New Terminal**

Then run:
```bash
npm install
```

This installs:
- `react` + `react-dom` — UI framework
- `leaflet` + `react-leaflet` — interactive map
- `zustand` — lightweight state management
- `vite` — blazing fast dev server

---

### Step 3 — Start the dev server
```bash
npm run dev
```

You'll see:
```
  VITE v5.x.x  ready in Xms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open **http://localhost:5173** in your browser.

---

### Step 4 — Build for production (optional)
```bash
npm run build
npm run preview
```

---

## 🗂 Project Structure

```
chennai-traffic-sim/
├── index.html                    # Entry HTML
├── vite.config.js                # Vite config
├── package.json
└── src/
    ├── main.jsx                  # React root mount
    ├── App.jsx                   # Root layout component
    ├── styles/
    │   └── index.css             # Global styles & animations
    ├── data/
    │   └── chennaiData.js        # 📍 All map data:
    │                             #    - 10 traffic signals (real coords)
    │                             #    - 4 hospitals
    │                             #    - Road segments with density
    │                             #    - Vehicle route paths
    ├── services/
    │   ├── trafficAPI.js         # 🔌 Simulation API layer:
    │   │                         #    - MapAPI (signals, vehicles, accidents)
    │   │                         #    - SignalAPI (neighbor comms, emergency)
    │   │                         #    - AI optimizer (Dijkstra routing)
    │   │                         #    - tickSimulation() physics engine
    │   └── simStore.js           # 🗃 Zustand global state store
    ├── hooks/
    │   └── useSimulation.js      # ⏱ Simulation tick loop (100ms)
    └── components/
        ├── TrafficMap.jsx        # 🗺 Leaflet map + all markers
        ├── ControlBar.jsx        # 🎮 Top controls & stats
        ├── SidePanel.jsx         # 📋 Signals list / log / emergency
        ├── SignalPanel.jsx       # 📷 Signal detail + live feed
        ├── APIPanel.jsx          # 📡 API explorer overlay
        └── StatusBar.jsx         # 📊 Bottom status bar
```

---

## 🎮 How to Use

### Map Interactions
| Action | Result |
|--------|--------|
| **Click any signal node** (colored circle) | Opens live feed panel with camera, queue length, timing & AI prediction |
| **Click hospital** (🏥) | Shows hospital tooltip with name, type, beds |
| **Hover road segment** | Shows traffic density tooltip |

### Control Bar (top)
| Button | Action |
|--------|--------|
| **AI ON/OFF** | Toggles AI signal timing optimizer |
| **💥 Trigger Accident** | Manually triggers an accident → auto-dispatches ambulance + fire engine → clears path |
| **⏸ Pause / ▶ Resume** | Pauses/resumes the simulation |

### Side Panel (left)
- **Signals tab** — Live list of all 10 signals with state + queue
- **Log tab** — Activity log of all events
- **Emergency tab** — Active accidents, ambulance/fire engine progress bars

### API Explorer (bottom-right)
- Click **📡 API Explorer** to open
- Click any endpoint to see live JSON data from the simulation
- Demonstrates the API layer that would connect to a real backend

---

## 🏗 Architecture & Data Flow

```
┌─────────────────────────────────────────────────────┐
│                    REACT UI LAYER                   │
│  ControlBar → SidePanel → TrafficMap → SignalPanel  │
└────────────────────┬────────────────────────────────┘
                     │ Zustand store (simStore.js)
┌────────────────────▼────────────────────────────────┐
│                  API SERVICE LAYER                  │
│                                                     │
│   MapAPI                    SignalAPI               │
│   ├── getSignals()          ├── getNeighbors()      │
│   ├── getHospitals()        ├── optimizeSignal()    │
│   ├── getVehicles()         ├── handleEmergency()   │
│   ├── registerAccident()    ├── propagateGreen()    │
│   └── updateSignalsFromAI() └── clearPathForEmerg() │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│              SIMULATION ENGINE                      │
│   tickSimulation() @ 100ms                          │
│   ├── Move vehicles along routes                    │
│   ├── Stop vehicles at red signals                  │
│   ├── Cycle signal states (green→yellow→red)        │
│   ├── Move emergency vehicles (higher speed)        │
│   ├── AI optimizer adjusts green timings            │
│   └── Dijkstra path finding to hospital             │
└─────────────────────────────────────────────────────┘
```

---

## 🚨 Emergency Flow

When an accident is detected (manually or randomly):

```
1. MapAPI.registerAccident(lat, lng)
        ↓
2. SignalAPI.handleEmergency(accident)
        ↓
3. Find nearest hospital (MapAPI.getNearestHospital)
        ↓
4. Find closest signal to accident
        ↓
5. Dijkstra shortest path → hospital
        ↓
6. SignalAPI.propagateGreen(path)   ← clears corridor
        ↓
7. Spawn ambulance + fire engine on path
        ↓
8. Emergency vehicles travel at 2× speed
        ↓
9. On arrival → accident resolved, signals normalize
```

---

## 🤖 AI Traffic Optimization Logic

Each signal runs `optimizeSignalTiming()` on every state change:

```
queueLength > 15  →  green time = 50s  (heavy traffic)
queueLength > 10  →  green time = 40s  (medium traffic)
queueLength < 5   →  green time = 20s  (light traffic)
neighbor avg > 15 →  reduce own green by 10s (coordinate)
```

This mimics a gradient descent approach where each signal reads its own queue and neighbors' queues to reduce total system congestion.

---

## 🌐 Extending to a Real Backend

To connect to a real backend, replace the in-memory API calls in `trafficAPI.js` with `fetch()`:

```js
// Example: replace MapAPI.getSignals()
export const MapAPI = {
  getSignals: async () => {
    const res = await fetch('https://your-api.com/api/map/signals');
    return res.json();
  },
  // ...
};
```

**Suggested real backend endpoints:**
```
GET  /api/map/signals          → All signal positions + state
GET  /api/map/hospitals        → Hospital locations
GET  /api/map/vehicles         → Vehicle positions (WebSocket preferred)
POST /api/map/accident         → Register new accident
GET  /api/signal/neighbors/:id → Signal neighbor graph
POST /api/signal/optimize      → AI optimization run
POST /api/signal/emergency     → Emergency path clearing
```

For real-time vehicle positions, use **WebSockets**:
```js
const ws = new WebSocket('wss://your-api.com/ws/vehicles');
ws.onmessage = (e) => {
  const vehicles = JSON.parse(e.data);
  useSimStore.getState().setVehicles(vehicles);
};
```

---

## 📍 Map Area — Chennai Signals

| ID | Name | Coordinates |
|----|------|-------------|
| ts_1 | Koyambedu Junction | 13.0712, 80.1993 |
| ts_2 | Arumbakkam Signal | 13.0768, 80.2087 |
| ts_3 | Anna Nagar West | 13.0845, 80.2090 |
| ts_4 | Koyambedu Market | 13.0689, 80.1945 |
| ts_5 | CMBT Signal | 13.0724, 80.2042 |
| ts_6 | Vadapalani Signal | 13.0743, 80.2108 |
| ts_7 | Anna Nagar Tower | 13.0867, 80.2134 |
| ts_8 | Anna Nagar East | 13.0889, 80.2178 |
| ts_9 | Nerkundram Signal | 13.0658, 80.1978 |
| ts_10 | Saligramam Signal | 13.0798, 80.2026 |

---

## 🔧 VS Code Recommended Extensions

Install these for the best development experience:

1. **ESLint** — `dbaeumer.vscode-eslint`
2. **Prettier** — `esbenp.prettier-vscode`
3. **ES7+ React Snippets** — `dsznajder.es7-react-js-snippets`
4. **Auto Rename Tag** — `formulahendry.auto-rename-tag`

Install via VS Code Extensions panel (`Ctrl+Shift+X`) or:
```bash
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension dsznajder.es7-react-js-snippets
```

---

## 🐛 Troubleshooting

**Map tiles not loading?**
- Check your internet connection — tiles load from OpenStreetMap
- Try disabling browser extensions (uBlock, etc.)

**npm install fails?**
```bash
npm cache clean --force
npm install
```

**Port 5173 in use?**
```bash
# Change port in vite.config.js:
server: { port: 3000 }
```

**Blank map / no markers?**
- Open browser DevTools (F12) → Console for errors
- Make sure `leaflet.css` is loading (check Network tab)

---

## 📄 License
MIT — free to use and extend.
