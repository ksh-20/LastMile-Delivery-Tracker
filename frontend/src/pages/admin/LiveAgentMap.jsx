import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Truck, Navigation, Activity, RefreshCw, Radio, User, Shield, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';

const createAgentRadarIcon = (status) => {
  const color = status === 'AVAILABLE' ? '#10b981' : status === 'BUSY' ? '#f59e0b' : '#64748b';
  return L.divIcon({
    className: 'agent-radar-icon',
    html: `
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: ${color};
          opacity: 0.25;
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: ${color};
          border: 2px solid white;
          box-shadow: 0 4px 10px rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
};

function MapViewSetter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);
  return null;
}

export default function LiveAgentMap() {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/agents/all');
      setAgents(res.data);
      if (res.data.length > 0 && !selectedAgent) {
        setSelectedAgent(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load fleet:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
    const interval = setInterval(fetchAgents, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, []);

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent);
    if (agent.current_lat && agent.current_lng) {
      setMapCenter([agent.current_lat, agent.current_lng]);
    }
  };

  const availableCount = agents.filter((a) => a.status === 'AVAILABLE').length;
  const busyCount = agents.filter((a) => a.status === 'BUSY').length;
  const offlineCount = agents.filter((a) => a.status === 'OFFLINE').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Radio className="w-6 h-6 text-amber-400 animate-pulse" />
            <span>Real-Time Delivery Fleet Radar</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Live GPS telemetry streaming from active delivery partners across all logistics zones.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> {availableCount} Available
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> {busyCount} Busy
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-slate-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-slate-500" /> {offlineCount} Offline
            </span>
          </div>

          <button
            onClick={fetchAgents}
            className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid: Map + Agent List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Full Interactive Map */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-slate-800 overflow-hidden shadow-2xl h-[560px] relative">
          <MapContainer
            center={mapCenter}
            zoom={12}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', background: '#0f172a' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            
            {agents.map((agent) => {
              const aLat = agent.current_lat || 28.6139;
              const aLng = agent.current_lng || 77.2090;
              return (
                <Marker
                  key={agent.id}
                  position={[aLat, aLng]}
                  icon={createAgentRadarIcon(agent.status)}
                  eventHandlers={{
                    click: () => handleAgentClick(agent),
                  }}
                >
                  <Popup>
                    <div className="text-xs p-1 text-slate-900">
                      <p className="font-bold text-sm text-slate-950">{agent.user?.name || 'Agent'}</p>
                      <p className="text-slate-600">Zone: {agent.zone_name}</p>
                      <p className="font-semibold text-brand-600">Status: {agent.status}</p>
                      <p className="text-slate-500">Active Load: {agent.current_active_orders} / {agent.max_capacity}</p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            <MapViewSetter center={mapCenter} />
          </MapContainer>
        </div>

        {/* Agent Cards Sidebar */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4 max-h-[560px] flex flex-col">
          <div className="pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Fleet Registry ({agents.length})</h2>
            <p className="text-xs text-slate-400">Click an agent to center radar map</p>
          </div>

          <div className="space-y-3 overflow-y-auto flex-1 pr-1">
            {agents.map((agent) => {
              const isSelected = selectedAgent?.id === agent.id;
              return (
                <div
                  key={agent.id}
                  onClick={() => handleAgentClick(agent)}
                  className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-md'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-800 text-amber-400 flex items-center justify-center font-bold text-xs">
                        <Truck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-white">{agent.user?.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{agent.zone_name}</p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      agent.status === 'AVAILABLE'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : agent.status === 'BUSY'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-slate-700 text-slate-300'
                    }`}>
                      {agent.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span>
                      Active Load: <strong className="text-slate-200 font-mono">{agent.current_active_orders} / {agent.max_capacity}</strong>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {agent.current_lat?.toFixed(3)}, {agent.current_lng?.toFixed(3)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
