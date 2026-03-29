import { useState, useEffect } from 'react';
import { donationAPI, campAPI } from '../services/api';
import { Heart, Plus, Search, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['FOOD', 'WATER', 'MEDICINE', 'SANITATION', 'CLOTHING', 'SHELTER', 'ELECTRICITY', 'OTHER'];
const STATUS_COLORS = { PLEDGED: 'badge-pending', IN_TRANSIT: 'badge-medium', DELIVERED: 'badge-fulfilled', CANCELLED: 'badge-closed' };

function DonateCampModal({ onClose, onDone }) {
  const [camps, setCamps] = useState([]);
  const [form, setForm] = useState({ campId: '', resourceName: '', category: 'FOOD', quantity: '', unit: '', donorName: '', donorContact: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => { campAPI.getActive().then(r => setCamps(r.data.data)).catch(() => {}); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await donationAPI.create({ ...form, campId: parseInt(form.campId), quantity: parseFloat(form.quantity) });
      toast.success('Donation recorded!');
      onDone(); onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-white/10 flex justify-between">
          <h3 className="font-bold text-white">Make a Donation</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Relief Camp *</label>
            <select className="input-field" value={form.campId} onChange={e => set('campId', e.target.value)} required>
              <option value="" className="bg-gray-900">Select a camp...</option>
              {camps.map(c => <option key={c.id} value={c.id} className="bg-gray-900">{c.name} — {c.district}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Resource Name *</label>
            <input className="input-field" value={form.resourceName} onChange={e => set('resourceName', e.target.value)} required placeholder="e.g. Rice, Water Bottles, Medicines" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Category</label>
              <select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Unit</label>
              <input className="input-field" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="kg / L / pcs" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Quantity *</label>
            <input type="number" step="any" className="input-field" value={form.quantity} onChange={e => set('quantity', e.target.value)} required placeholder="Amount" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Your Name</label>
              <input className="input-field" value={form.donorName} onChange={e => set('donorName', e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Contact</label>
              <input className="input-field" value={form.donorContact} onChange={e => set('donorContact', e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Notes</label>
            <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any special instructions..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              <Heart size={14} /> {loading ? 'Submitting...' : 'Donate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDonate, setShowDonate] = useState(false);
  const { isAdmin } = useAuth();

  const load = () => {
    setLoading(true);
    const fn = isAdmin() ? donationAPI.getAll() : donationAPI.getMy();
    fn.then(r => setDonations(r.data.data))
      .catch(() => toast.error('Failed to load donations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = donations.filter(d =>
    d.resourceName?.toLowerCase().includes(search.toLowerCase()) ||
    d.campName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Heart size={24} className="text-red-500" /> Donations
          </h1>
          <p className="text-gray-400 text-sm mt-1">{isAdmin() ? 'All donations' : 'Your donations'} — {donations.length} total</p>
        </div>
        <button onClick={() => setShowDonate(true)} className="btn-primary">
          <Plus size={16} /> Donate
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input-field pl-9" placeholder="Search by resource or camp..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Heart size={40} className="mx-auto mb-3 opacity-30" />
          <p>No donations yet</p>
          <button onClick={() => setShowDonate(true)} className="btn-primary mx-auto mt-4"><Plus size={14} /> Make a Donation</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map(d => (
            <div key={d.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-pink-600/20 rounded-lg flex items-center justify-center">
                    <Package size={14} className="text-pink-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{d.resourceName}</p>
                    <p className="text-xs text-gray-400">{d.category}</p>
                  </div>
                </div>
                <span className={STATUS_COLORS[d.status] || 'badge-pending'}>{d.status?.replace('_', ' ')}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5 space-y-1 text-xs text-gray-400">
                <div className="flex justify-between"><span>Camp</span><span className="text-white">{d.campName}</span></div>
                <div className="flex justify-between"><span>Quantity</span><span className="text-white font-semibold">{d.quantity} {d.unit || 'units'}</span></div>
                {d.donorName && <div className="flex justify-between"><span>Donor</span><span className="text-white">{d.donorName}</span></div>}
                <div className="flex justify-between"><span>Date</span><span className="text-white">{new Date(d.donatedAt).toLocaleDateString()}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDonate && <DonateCampModal onClose={() => setShowDonate(false)} onDone={load} />}
    </div>
  );
}
