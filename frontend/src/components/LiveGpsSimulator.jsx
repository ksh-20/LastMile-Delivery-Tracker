import React, { useState, useEffect } from 'react';
import { 
  Navigation, Play, Pause, Compass, MapPin, 
  RefreshCw, Check, Activity, Radio, AlertCircle 
} from 'lucide-react';
import api from '../api/client';

export default function LiveGpsSimulator({ onLocationUpdated, initialLat = 28.6310, initialLng = 77.2180 }) {
  const [lat, setLat] = useState(initialLat);
  const [lng, setLng] = useState(initialLng);
  const [status, setStatus] = useState('AVAILABLE');
  const [isSimulating, setIsSimulating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto push location update to backend
  const pushLocation = async (newLat, newLng, newStatus = status) => {
    try {
      setUpdating(true);
      setErrorMsg('');
      const res = await api.post('/agents/me/location', {
        current_lat: newLat,
        current_lng: newLng,
        status: newStatus
      });
      setLat(newLat);
      setLng(newLng);
      setSuccessMsg('GPS coordinates synced with server');
      setTimeout(() => setSuccessMsg(''), 2500);
      if (onLocationUpdated) {
        onLocationUpdated(res.data);
      }
    } catch (err) {
      console.error('Failed to sync location:', err);
      setErrorMsg(err.response?.data?.detail || 'Failed to update GPS location');
    } finally {
      setUpdating(false);
    }
  };

  // 1. Browser Real Device GPS
  const useBrowserGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = Number(pos.coords.latitude.toFixed(5));
        const userLng = Number(pos.coords.longitude.toFixed(5));
        pushLocation(userLat, userLng);
      },
      (err) => {
        setErrorMsg('Unable to retrieve device GPS. Ensure permissions are allowed.');
      }
    );
  };

  // 2. Step nudge in direction
  const nudge = (dLat, dLng) => {
    const newLat = Number((lat + dLat).toFixed(5));
    const newLng = Number((lng + dLng).toFixed(5));
    pushLocation(newLat, newLng);
  };

  // 3. Automated Route Patrol / Moving simulation
  useEffect(() => {
    let interval = null;
    if (isSimulating) {
      interval = setInterval(() => {
        // Slight organic wander (0.0008 deg ~ 90 meters)
        const jitterLat = (Math.random() - 0.48) * 0.0012;
        const jitterLng = (Math.random() - 0.48) * 0.0012;
        setLat((prevLat) => {
          const updatedLat = Number((prevLat + jitterLat).toFixed(5));
          setLng((prevLng) => {
            const updatedLng = Number((prevLng + jitterLng).toFixed(5));
            pushLocation(updatedLat, updatedLng);
            return updatedLng;
          });
          return updatedLat;
        });
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isSimulating, status]);

  const handleStatusChange = async (newStatus) => {
    setStatus(newStatus);
    await pushLocation(lat, lng, newStatus);
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-700/80 shadow-2xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Live Agent GPS Broadcaster
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Real-Time Stream
              </span>
            </h3>
            <p className="text-xs text-slate-400">Stream actual device coordinates or simulate on-field movement</p>
          </div>
        </div>
        
        {/* Availability Toggle */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700/60">
          {['AVAILABLE', 'BUSY', 'OFFLINE'].map((st) => (
            <button
              key={st}
              onClick={() => handleStatusChange(st)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                status === st
                  ? st === 'AVAILABLE'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                    : st === 'BUSY'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'bg-slate-700 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Lat/Long display and Quick Actions */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Coordinates Pill */}
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Current Lat / Long</span>
            <div className="font-mono text-xs font-semibold text-amber-400 mt-0.5">
              {lat.toFixed(5)}, {lng.toFixed(5)}
            </div>
          </div>
          <button
            onClick={useBrowserGps}
            title="Use Real Device GPS"
            className="p-2 rounded-lg bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 border border-brand-500/30 transition-all flex items-center gap-1.5 text-xs font-medium"
          >
            <Compass className="w-4 h-4" />
            <span>Use GPS</span>
          </button>
        </div>

        {/* Directional Nudge Pad */}
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center justify-center gap-2">
          <span className="text-[10px] uppercase font-semibold text-slate-400 mr-1">Move:</span>
          <button
            onClick={() => nudge(0.002, 0)}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-mono text-slate-300 hover:text-white transition"
          >
            ▲ North
          </button>
          <button
            onClick={() => nudge(-0.002, 0)}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-mono text-slate-300 hover:text-white transition"
          >
            ▼ South
          </button>
          <button
            onClick={() => nudge(0, -0.002)}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-mono text-slate-300 hover:text-white transition"
          >
            ◀ West
          </button>
          <button
            onClick={() => nudge(0, 0.002)}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-mono text-slate-300 hover:text-white transition"
          >
            ▶ East
          </button>
        </div>

        {/* Continuous Patrol Toggle */}
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Patrol Simulator</span>
            <p className="text-xs text-slate-300 mt-0.5">{isSimulating ? 'Moving organically...' : 'Movement Paused'}</p>
          </div>
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow ${
              isSimulating
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isSimulating ? 'Stop Patrol' : 'Simulate Drive'}</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
          <Check className="w-3.5 h-3.5" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mt-3 flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
