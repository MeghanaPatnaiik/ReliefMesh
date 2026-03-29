import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { campAPI } from '../services/api';
import { Map, Tent, Users, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const statusColor = { ACTIVE: '#22c55e', FULL: '#ef4444', CLOSED: '#6b7280', STANDBY: '#f97316' };

function campIcon(status) {
  const color = statusColor[status] || '#3b82f6';
  return L.divIcon({
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21L12 3l10 18H2z"/><line x1="12" y1="3" x2="12" y2="21"/></svg>
    </div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

export default function MapPage() {
  const [camps, setCamps] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    campAPI.getAll()
      .then(r => setCamps(r.data.data))
      .catch(() => toast.error('Failed to load camps'))
      .finally(() => setLoading(false));
  }, []);

  // Center of Tamil Nadu
  const center = [11.1271, 78.6569];

  const legend = [
    { color: statusColor.ACTIVE, label: 'Active' },
    { color: statusColor.FULL, label: 'Full' },
    { color: statusColor.STANDBY, label: 'Standby' },
    { color: statusColor.CLOSED, label: 'Closed' },
  ];

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Map size={24} className="text-red-500" /> Live Relief Camp Map
        </h1>
        <p className="text-gray-400 text-sm mt-1">{camps.length} camps mapped in real-time</p>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Map */}
        <div className="flex-1 relative">
          {loading ? (
            <div className="flex items-center justify-center h-96 card">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
            </div>
          ) : (
            <MapContainer center={center} zoom={7} className="w-full rounded-xl" style={{ height: '600px' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {camps.map(camp => (
                <Marker
                  key={camp.id}
                  position={[camp.latitude, camp.longitude]}
                  icon={campIcon(camp.status)}
                  eventHandlers={{ click: () => setSelected(camp) }}
                >
                  <Popup>
                    <div className="min-w-[200px]">
                      <strong className="text-base">{camp.name}</strong>
                      <p className="text-sm text-gray-600 mt-1">{camp.address}</p>
                      <div className="mt-2 space-y-1 text-sm">
                        <p>Status: <strong style={{ color: statusColor[camp.status] }}>{camp.status}</strong></p>
                        <p>Occupancy: <strong>{camp.currentOccupancy}/{camp.capacity}</strong></p>
                        {camp.disasterType && <p>Disaster: <strong>{camp.disasterType}</strong></p>}
                        {camp.pendingRequests > 0 && (
                          <p className="text-red-600 font-semibold">⚠ {camp.pendingRequests} pending requests</p>
                        )}
                      </div>
                      <a href={`/camps/${camp.id}`} className="inline-block mt-2 text-blue-600 underline text-sm">
                        View Details →
                      </a>
                    </div>
                  </Popup>
                  {camp.status === 'ACTIVE' && camp.currentOccupancy / camp.capacity > 0.8 && (
                    <Circle center={[camp.latitude, camp.longitude]} radius={5000} pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.1, weight: 1 }} />
                  )}
                </Marker>
              ))}
            </MapContainer>
          )}

          {/* Legend */}
          <div className="absolute bottom-6 left-6 bg-gray-900/90 backdrop-blur border border-white/10 rounded-xl p-3 z-[1000]">
            <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Legend</p>
            {legend.map(l => (
              <div key={l.label} className="flex items-center gap-2 text-xs text-white mb-1">
                <div className="w-3 h-3 rounded-full" style={{ background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        <div className="w-72 flex-shrink-0 flex flex-col gap-3">
          <div className="card">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">Camp Summary</p>
            {Object.entries(statusColor).map(([status, color]) => {
              const count = camps.filter(c => c.status === status).length;
              return (
                <div key={status} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                    <span className="text-sm text-gray-300">{status}</span>
                  </div>
                  <span className="text-sm font-bold text-white">{count}</span>
                </div>
              );
            })}
          </div>

          {selected && (
            <div className="card border-red-500/30">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">Selected Camp</p>
              <h3 className="font-semibold text-white">{selected.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{selected.address}</p>
              <div className="mt-3 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400 flex items-center gap-1"><Users size={10} /> Occupancy</span>
                  <span className="text-white font-semibold">{selected.currentOccupancy}/{selected.capacity}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Status</span>
                  <span style={{ color: statusColor[selected.status] }} className="font-semibold">{selected.status}</span>
                </div>
                {selected.pendingRequests > 0 && (
                  <div className="flex items-center gap-1 text-xs text-orange-400">
                    <AlertTriangle size={10} /> {selected.pendingRequests} pending requests
                  </div>
                )}
              </div>
              <Link to={`/camps/${selected.id}`} className="btn-primary w-full justify-center text-xs mt-3">
                <Tent size={12} /> View Camp Details
              </Link>
            </div>
          )}

          <div className="card overflow-y-auto max-h-72">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">All Camps</p>
            <div className="space-y-2">
              {camps.map(camp => (
                <button key={camp.id} onClick={() => setSelected(camp)} className={`w-full text-left p-2 rounded-lg transition-all ${selected?.id === camp.id ? 'bg-red-600/20 border border-red-500/30' : 'bg-white/5 hover:bg-white/10'}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: statusColor[camp.status] }} />
                    <p className="text-xs font-medium text-white truncate">{camp.name}</p>
                  </div>
                  <p className="text-xs text-gray-500 ml-4 mt-0.5">{camp.district}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
