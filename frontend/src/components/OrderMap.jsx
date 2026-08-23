import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Create custom SVG markers
const createCustomIcon = (bgColor, iconSvg, size = 36) => {
  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background-color: ${bgColor};
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        color: white;
      ">
        ${iconSvg}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const pickupIcon = createCustomIcon(
  '#2563eb',
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`
);

const dropIcon = createCustomIcon(
  '#10b981',
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
);

const agentIcon = createCustomIcon(
  '#f59e0b',
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`,
  42
);

// Map Auto-Fitter component
function MapBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 12);
      } else {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }
  }, [bounds, map]);
  return null;
}

export default function OrderMap({ pickup, drop, agent, height = '360px', interactive = true }) {
  // Default fallback to center of India if missing
  const pLat = pickup?.lat || 19.0760;
  const pLng = pickup?.lng || 72.8777;
  const dLat = drop?.lat || 12.9716;
  const dLng = drop?.lng || 77.5946;
  const aLat = agent?.lat;
  const aLng = agent?.lng;

  const points = [[pLat, pLng], [dLat, dLng]];
  if (aLat && aLng) {
    points.push([aLat, aLng]);
  }

  const polylineCoords = [
    [pLat, pLng],
    ...(aLat && aLng ? [[aLat, aLng]] : []),
    [dLat, dLng],
  ];

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-700/60 shadow-xl" style={{ height }}>
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        scrollWheelZoom={interactive}
        dragging={interactive}
        style={{ height: '100%', width: '100%', background: '#0f172a' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Route Line */}
        <Polyline
          positions={polylineCoords}
          pathOptions={{
            color: '#3b82f6',
            weight: 4,
            dashArray: '8, 8',
            opacity: 0.85,
          }}
        />

        {/* Pickup Pin */}
        <Marker position={[pLat, pLng]} icon={pickupIcon}>
          <Popup>
            <div className="text-xs p-1 text-slate-900">
              <p className="font-bold text-blue-600">Pickup Origin</p>
              <p className="font-medium">{pickup?.name || "Pickup Hub"}</p>
              <p className="text-slate-600">{pickup?.address || "Address"}</p>
            </div>
          </Popup>
        </Marker>

        {/* Drop Pin */}
        <Marker position={[dLat, dLng]} icon={dropIcon}>
          <Popup>
            <div className="text-xs p-1 text-slate-900">
              <p className="font-bold text-emerald-600">Delivery Destination</p>
              <p className="font-medium">{drop?.name || "Customer Destination"}</p>
              <p className="text-slate-600">{drop?.address || "Address"}</p>
            </div>
          </Popup>
        </Marker>

        {/* Live Delivery Agent Pin */}
        {aLat && aLng && (
          <Marker position={[aLat, aLng]} icon={agentIcon}>
            <Popup>
              <div className="text-xs p-1 text-slate-900">
                <p className="font-bold text-amber-600 flex items-center gap-1">
                  <span>●</span> Live Agent Location
                </p>
                <p className="font-medium">{agent?.name || "Delivery Partner"}</p>
                <p className="text-slate-500">Status: {agent?.status || "Available"}</p>
                <p className="text-[10px] text-slate-400">Lat: {aLat.toFixed(4)}, Lng: {aLng.toFixed(4)}</p>
              </div>
            </Popup>
          </Marker>
        )}

        <MapBounds bounds={points} />
      </MapContainer>

      {/* Legend Badge */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/80 text-[11px] flex items-center gap-3 shadow-lg">
        <span className="flex items-center gap-1.5 font-medium text-blue-400">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Origin
        </span>
        {aLat && aLng && (
          <span className="flex items-center gap-1.5 font-medium text-amber-400 animate-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Live Agent
          </span>
        )}
        <span className="flex items-center gap-1.5 font-medium text-emerald-400">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Destination
        </span>
      </div>
    </div>
  );
}
