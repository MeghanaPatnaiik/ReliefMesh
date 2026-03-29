import { useState, useEffect } from 'react';
import { requestAPI } from '../services/api';
import { ClipboardList, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const URGENCY_COLORS = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' };

function FulfillModal({ request, onClose, onDone }) {
  const [qty, setQty] = useState('');
  const [donorName, setDonorName] = useState('');
  const [loading, setLoading] = useState(false);
  const remaining = request.quantityRequested - request.quantityFulfilled;
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestAPI.fulfill(request.id, { quantityToFulfill: parseFloat(qty), donorName });
      toast.success('Request fulfilled!');
      onDone(); onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-sm">
        <div className="p-5 border-b border-white/10 flex justify-between">
          <h3 className="font-bold text-white">Fulfill Request</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div className="card bg-white/5">
            <p className="text-sm font-medium text-white">{request.resourceName}</p>
            <p className="text-xs text-gray-400">{request.campName} · {request.urgencyLevel}</p>
            <p className="text-xs text-gray-400 mt-1">Remaining: <strong className="text-white">{remaining} {request.unit}</strong></p>
          </div>
          <div><label className="block text-xs text-gray-400 mb-1">Quantity to Provide *</label><input type="number" step="any" max={remaining} className="input-field" value={qty} onChange={e => setQty(e.target.value)} required placeholder={`Max: ${remaining}`} /></div>
          <div><label className="block text-xs text-gray-400 mb-1">Donor Name / Organization</label><input className="input-field" value={donorName} onChange={e => setDonorName(e.target.value)} placeholder="Optional" /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-success flex-1 justify-center">{loading ? 'Saving...' : 'Confirm Donation'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [fulfillReq, setFulfillReq] = useState(null);

  const load = () => {
    setLoading(true);
    requestAPI.getAllActive()
      .then(r => setRequests(r.data.data))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = requests.filter(r => {
    const matchSearch = r.resourceName?.toLowerCase().includes(search.toLowerCase()) ||
      r.campName?.toLowerCase().includes(search.toLowerCase());
    const matchUrgency = urgencyFilter === 'ALL' || r.urgencyLevel === urgencyFilter;
    return matchSearch && matchUrgency;
  });

  const grouped = {
    CRITICAL: filtered.filter(r => r.urgencyLevel === 'CRITICAL'),
    HIGH: filtered.filter(r => r.urgencyLevel === 'HIGH'),
    MEDIUM: filtered.filter(r => r.urgencyLevel === 'MEDIUM'),
    LOW: filtered.filter(r => r.urgencyLevel === 'LOW'),
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ClipboardList size={24} className="text-red-500" /> Active Requests
        </h1>
        <p className="text-gray-400 text-sm mt-1">{requests.length} open requests across all camps</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="Search by resource or camp..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(u => (
            <button key={u} onClick={() => setUrgencyFilter(u)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${urgencyFilter === u ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {u}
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
          <ClipboardList size={40} className="mx-auto mb-3 opacity-30" /><p>No active requests</p>
        </div>
      ) : urgencyFilter !== 'ALL' ? (
        <RequestGrid requests={filtered} onFulfill={setFulfillReq} />
      ) : (
        Object.entries(grouped).map(([level, reqs]) => reqs.length > 0 && (
          <div key={level}>
            <h2 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${
              level === 'CRITICAL' ? 'text-red-400' : level === 'HIGH' ? 'text-orange-400' : level === 'MEDIUM' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              <span className={`badge-${level.toLowerCase()}`}>{level}</span> — {reqs.length} requests
            </h2>
            <RequestGrid requests={reqs} onFulfill={setFulfillReq} />
          </div>
        ))
      )}

      {fulfillReq && <FulfillModal request={fulfillReq} onClose={() => setFulfillReq(null)} onDone={load} />}
    </div>
  );
}

function RequestGrid({ requests, onFulfill }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mb-6">
      {requests.map(req => {
        const pct = req.quantityRequested > 0 ? Math.round((req.quantityFulfilled / req.quantityRequested) * 100) : 0;
        const canFulfill = req.status === 'PENDING' || req.status === 'PARTIALLY_FULFILLED';
        return (
          <div key={req.id} className={`card flex flex-col gap-3 ${req.urgencyLevel === 'CRITICAL' ? 'border-red-500/30 bg-red-500/5' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-white">{req.resourceName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{req.campName}</p>
              </div>
              <span className={URGENCY_COLORS[req.urgencyLevel]}>{req.urgencyLevel}</span>
            </div>
            {req.description && <p className="text-xs text-gray-400">{req.description}</p>}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{req.quantityFulfilled} / {req.quantityRequested} {req.unit}</span>
                <span>{pct}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5">
                <div className="h-1.5 rounded-full bg-green-500" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className={`badge-${req.status?.toLowerCase().replace('_', '-')}`}>{req.status?.replace('_', ' ')}</span>
              {canFulfill && (
                <button onClick={() => onFulfill(req)} className="btn-success text-xs py-1.5">Donate</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
