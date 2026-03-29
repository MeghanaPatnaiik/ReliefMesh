import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { campAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Tent, Plus, Search, MapPin, Users, ChevronRight, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['ALL', 'ACTIVE', 'FULL', 'CLOSED', 'STANDBY'];

function CampCard({ camp }) {
  const pct = camp.capacity > 0 ? Math.round((camp.currentOccupancy / camp.capacity) * 100) : 0;
  return (
    <Link to={`/camps/${camp.id}`} className="card hover:border-white/25 transition-all group block">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate group-hover:text-red-400 transition-colors">{camp.name}</h3>
          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
            <MapPin size={10} /> {camp.district}, {camp.state}
          </p>
        </div>
        <span className={`badge-${camp.status?.toLowerCase()} ml-2 flex-shrink-0`}>{camp.status}</span>
      </div>

      {camp.disasterType && (
        <p className="text-xs text-orange-400 mb-3 font-medium">⚠ {camp.disasterType}</p>
      )}

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1"><Users size={10} /> Occupancy</span>
          <span className="font-semibold text-white">{camp.currentOccupancy ?? 0} / {camp.capacity ?? '?'}</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-orange-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
        <span>{camp.pendingRequests} pending requests</span>
        <ChevronRight size={12} className="group-hover:text-red-400 transition-colors" />
      </div>
    </Link>
  );
}

function CreateCampModal({ onClose, onCreated }) {
  const [coordinators, setCoordinators] = useState([]);
  const [form, setForm] = useState({
    name: '', address: '', district: '', state: 'Tamil Nadu',
    latitude: '', longitude: '', capacity: '', currentOccupancy: '',
    disasterType: '', contactPerson: '', contactPhone: '', coordinatorId: ''
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    userAPI.getByRole('COORDINATOR').then(r => setCoordinators(r.data.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        capacity: form.capacity ? parseInt(form.capacity) : null,
        currentOccupancy: form.currentOccupancy ? parseInt(form.currentOccupancy) : 0,
        coordinatorId: form.coordinatorId ? parseInt(form.coordinatorId) : null,
      };
      await campAPI.create(payload);
      toast.success('Camp created!');
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create camp');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Register New Relief Camp</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
        </div>
        <form onSubmit={submit} className="p-6 grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm text-gray-400 mb-1">Camp Name *</label>
            <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. VIT Vellore Relief Camp" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-gray-400 mb-1">Address *</label>
            <input className="input-field" value={form.address} onChange={e => set('address', e.target.value)} required placeholder="Full address" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">District</label>
            <input className="input-field" value={form.district} onChange={e => set('district', e.target.value)} placeholder="District" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">State</label>
            <input className="input-field" value={form.state} onChange={e => set('state', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Latitude *</label>
            <input type="number" step="any" className="input-field" value={form.latitude} onChange={e => set('latitude', e.target.value)} required placeholder="12.9716" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Longitude *</label>
            <input type="number" step="any" className="input-field" value={form.longitude} onChange={e => set('longitude', e.target.value)} required placeholder="79.1559" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Capacity</label>
            <input type="number" className="input-field" value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="500" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Current Occupancy</label>
            <input type="number" className="input-field" value={form.currentOccupancy} onChange={e => set('currentOccupancy', e.target.value)} placeholder="0" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Disaster Type</label>
            <select className="input-field" value={form.disasterType} onChange={e => set('disasterType', e.target.value)}>
              <option value="" className="bg-gray-900">Select type</option>
              {['Flood', 'Cyclone', 'Earthquake', 'Fire', 'Drought', 'Other'].map(t => (
                <option key={t} value={t} className="bg-gray-900">{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Coordinator</label>
            <select className="input-field" value={form.coordinatorId} onChange={e => set('coordinatorId', e.target.value)}>
              <option value="" className="bg-gray-900">None</option>
              {coordinators.map(c => (
                <option key={c.id} value={c.id} className="bg-gray-900">{c.fullName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Contact Person</label>
            <input className="input-field" value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} placeholder="Name" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Contact Phone</label>
            <input className="input-field" value={form.contactPhone} onChange={e => set('contactPhone', e.target.value)} placeholder="+91-XXXXXXXXXX" />
          </div>
          <div className="col-span-2 flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Creating...' : 'Create Camp'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CampsPage() {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [showCreate, setShowCreate] = useState(false);
  const { isCoordinator } = useAuth();

  const loadCamps = () => {
    setLoading(true);
    campAPI.getAll()
      .then(r => setCamps(r.data.data))
      .catch(() => toast.error('Failed to load camps'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadCamps(); }, []);

  const filtered = camps.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.district?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || c.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Tent size={24} className="text-red-500" /> Relief Camps
          </h1>
          <p className="text-gray-400 text-sm mt-1">{camps.length} camps registered</p>
        </div>
        {isCoordinator() && (
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={16} /> Register Camp
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field pl-9"
            placeholder="Search camps..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === s ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Tent size={40} className="mx-auto mb-3 opacity-30" />
          <p>No camps found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(camp => <CampCard key={camp.id} camp={camp} />)}
        </div>
      )}

      {showCreate && <CreateCampModal onClose={() => setShowCreate(false)} onCreated={loadCamps} />}
    </div>
  );
}
