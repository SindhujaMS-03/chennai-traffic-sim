import React from 'react';
import TrafficMap from './components/TrafficMap.jsx';
import ControlBar from './components/ControlBar.jsx';
import SidePanel from './components/SidePanel.jsx';
import SignalPanel from './components/SignalPanel.jsx';
import APIPanel from './components/APIPanel.jsx';
import StatusBar from './components/StatusBar.jsx';
import { useSimulation } from './hooks/useSimulation.js';

export default function App() {
  // Start simulation loop
  useSimulation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Top bar */}
      <ControlBar />

      {/* Main content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* Left sidebar */}
        <SidePanel />

        <div style={{
    flex: 1,
    position: 'relative',
    minHeight: 0,
    height: '100%'
  }}
>
  <TrafficMap />
  <SignalPanel />
  <APIPanel />
</div>
      </div>

      {/* Bottom status bar */}
      <StatusBar />
    </div>
  );
}
