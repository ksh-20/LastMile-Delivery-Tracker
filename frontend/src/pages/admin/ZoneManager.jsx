import React, { useState, useEffect } from 'react';
import { 
  MapPin, Plus, Trash2, Edit2, Check, 
  X, Search, Globe, Shield, RefreshCw, AlertCircle 
} from 'lucide-react';
import api from '../../api/client';

export default function ZoneManager() {
  const [zones, setZones] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchPincode, setSearchPincode] = useState('');

  // Zone create/edit modal
  const [zoneModalOpen, setZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [zoneForm, setZoneForm] = useState({ name: '', code: '', description: '', is_active: true });

  // Area create/edit modal
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaForm, setAreaForm] = useState({
    pincode: '',
    area_name: '',
    city: 'New Delhi',
    state: 'Delhi',
    center_lat: 28.6139,
    center_lng: 77.2090,
    zone_id: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchZonesAndAreas = async () => {
    try {
      setLoading(true);
      const [zonesRes, areasRes] = await Promise.all([
        api.get('/admin/zones'),
        api.get('/admin/areas'),
      ]);
      setZones(zonesRes.data);
      setAreas(areasRes.data);
      if (zonesRes.data.length > 0 && !selectedZoneId) {
        setSelectedZoneId(zonesRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load zones and areas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZonesAndAreas();
  }, []);

  // Zone CRUD operations
  const handleSaveZone = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMsg('');
    try {
      if (editingZone) {
        await api.put(`/admin/zones/${editingZone.id}`, zoneForm);
      } else {
        await api.post('/admin/zones', zoneForm);
      }
      setZoneModalOpen(false);
      setEditingZone(null);
      fetchZonesAndAreas();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to save zone.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteZone = async (id) => {
    if (!window.confirm('Are you sure you want to delete this zone and its area mappings?')) return;
    try {
      await api.delete(`/admin/zones/${id}`);
      fetchZonesAndAreas();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete zone.');
    }
  };

  // Area CRUD operations
  const handleSaveArea = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMsg('');
    try {
      const payload = {
        ...areaForm,
        zone_id: Number(areaForm.zone_id || selectedZoneId),
        center_lat: Number(areaForm.center_lat),
        center_lng: Number(areaForm.center_lng),
      };

      if (editingArea) {
        await api.put(`/admin/areas/${editingArea.id}`, payload);
      } else {
        await api.post('/admin/areas', payload);
      }
      setAreaModalOpen(false);
      setEditingArea(null);
      fetchZonesAndAreas();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to save area mapping.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteArea = async (id) => {
    if (!window.confirm('Remove this area and pincode mapping?')) return;
    try {
      await api.delete(`/admin/areas/${id}`);
      fetchZonesAndAreas();
    } catch (err) {
      alert('Failed to delete area.');
    }
  };

  const filteredAreas = areas.filter((a) => {
    const matchesZone = !selectedZoneId || a.zone_id === selectedZoneId;
    const matchesSearch =
      !searchPincode ||
      a.pincode.includes(searchPincode) ||
      a.area_name.toLowerCase().includes(searchPincode.toLowerCase());
    return matchesZone && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <MapPin className="w-6 h-6 text-brand-400" />
            <span>Zone & Area Pincode Architecture</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure logistics delivery zones, map postal codes, and establish GPS centers for distance calculation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingZone(null);
              setZoneForm({ name: '', code: '', description: '', is_active: true });
              setZoneModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Zone</span>
          </button>
          <button
            onClick={() => {
              setEditingArea(null);
              setAreaForm({
                pincode: '',
                area_name: '',
                city: 'New Delhi',
                state: 'Delhi',
                center_lat: 28.6139,
                center_lng: 77.2090,
                zone_id: selectedZoneId ? String(selectedZoneId) : '',
              });
              setAreaModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Map Pincode</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Zones on Left, Areas/Pincodes on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Zones List Card */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Configured Zones ({zones.length})</h2>
          </div>

          <div className="space-y-2.5">
            {zones.map((zone) => {
              const isSelected = selectedZoneId === zone.id;
              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-brand-500/10 border-brand-500/50 shadow-md'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-white">{zone.name}</p>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {zone.code}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{zone.description || 'No description'}</p>
                    <span className="text-[10px] text-brand-400 font-semibold block pt-0.5">
                      {zone.areas_count || 0} Pincodes • {zone.agents_count || 0} Agents
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingZone(zone);
                        setZoneForm({
                          name: zone.name,
                          code: zone.code,
                          description: zone.description || '',
                          is_active: zone.is_active,
                        });
                        setZoneModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteZone(zone.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pincodes Table Card */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Mapped Service Areas & Pincodes ({filteredAreas.length})
              </h2>
              <p className="text-xs text-slate-400">Postal code mappings utilized for automatic zone detection</p>
            </div>

            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchPincode}
                onChange={(e) => setSearchPincode(e.target.value)}
                placeholder="Search pincode or area..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Pincode</th>
                  <th className="py-2.5 px-3">Area Name</th>
                  <th className="py-2.5 px-3">City / State</th>
                  <th className="py-2.5 px-3">Center GPS</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-sans">
                {filteredAreas.map((area) => (
                  <tr key={area.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3 px-3 font-mono font-bold text-brand-300">{area.pincode}</td>
                    <td className="py-3 px-3 font-semibold text-slate-200">{area.area_name}</td>
                    <td className="py-3 px-3 text-slate-400">{area.city}, {area.state}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                      {area.center_lat.toFixed(4)}, {area.center_lng.toFixed(4)}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1">
                      <button
                        onClick={() => {
                          setEditingArea(area);
                          setAreaForm({
                            pincode: area.pincode,
                            area_name: area.area_name,
                            city: area.city,
                            state: area.state,
                            center_lat: area.center_lat,
                            center_lng: area.center_lng,
                            zone_id: String(area.zone_id),
                          });
                          setAreaModalOpen(true);
                        }}
                        className="p-1 text-slate-400 hover:text-white"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteArea(area.id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Zone Create / Edit Modal */}
      {zoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">{editingZone ? 'Edit Zone' : 'Create New Zone'}</h3>
              <button onClick={() => setZoneModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveZone} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Zone Name</label>
                <input
                  type="text"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  placeholder="e.g. South Delhi Hub"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Zone Code (Unique)</label>
                <input
                  type="text"
                  required
                  value={zoneForm.code}
                  onChange={(e) => setZoneForm({ ...zoneForm, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. ZONE_SOUTH"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono uppercase focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={zoneForm.description}
                  onChange={(e) => setZoneForm({ ...zoneForm, description: e.target.value })}
                  placeholder="Key areas covered in this zone..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setZoneModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Area Create / Edit Modal */}
      {areaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">{editingArea ? 'Edit Pincode Mapping' : 'Map New Pincode'}</h3>
              <button onClick={() => setAreaModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveArea} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Zone</label>
                <select
                  required
                  value={areaForm.zone_id}
                  onChange={(e) => setAreaForm({ ...areaForm, zone_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                >
                  <option value="">-- Choose Zone --</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name} ({z.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Postal Pincode</label>
                  <input
                    type="text"
                    required
                    value={areaForm.pincode}
                    onChange={(e) => setAreaForm({ ...areaForm, pincode: e.target.value.trim() })}
                    placeholder="110001"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Area / Locality Name</label>
                  <input
                    type="text"
                    required
                    value={areaForm.area_name}
                    onChange={(e) => setAreaForm({ ...areaForm, area_name: e.target.value })}
                    placeholder="e.g. Connaught Place"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Center Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={areaForm.center_lat}
                    onChange={(e) => setAreaForm({ ...areaForm, center_lat: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Center Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={areaForm.center_lng}
                    onChange={(e) => setAreaForm({ ...areaForm, center_lng: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAreaModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Pincode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
