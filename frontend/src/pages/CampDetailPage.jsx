import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campAPI, inventoryAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, MapPin, Users, Package, ClipboardList,
  Plus, Trash2, AlertTriangle, Phone, Edit3, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['FOOD', 'WATER', 'MEDICINE', 'SANITATION', 'CLOTHING', 'SHELTER', 'ELECTRICITY', 'OTHER'];
const URGENCY = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function AddInventoryModal({ campId, onClose, onDone }) {
  const [form, setForm] = useState({ resourceName: '', category: 'FOOD', quantity: '', unit: '', minimumThreshold: '' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await inventoryAPI.addOrUpdate(campId, { ...form, quantity: parseFloat(form.quantity), minimumThreshold: form.minimumThreshold ? parseFloat(form.minimumThreshold) : null });
      toast.success('Inventory updated');
      onDone(); onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-white/10 flex justify-between"><h3 className="font-bold text-white">Add / Update Inventory</h3><button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div><label className="block text-xs text-gray-400 mb-1">Resource Name *</label><input className="input-field" value={form.resourceName} onChange={e => set('resourceName', e.target.value)} required placeholder="e.g. Rice" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-400 mb-1">Category</label><select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}</select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Unit</label><input className="input-field" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="kg / L / pcs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-400 mb-1">Quantity *</label><input type="number" step="any" className="input-field" value={form.quantity} onChange={e => set('quantity', e.target.value)} required /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Min Threshold</label><input type="number" step="any" className="input-field" value={form.minimumThreshold} onChange={e => set('minimumThreshold', e.target.value)} /></div>
          </div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button><button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">{loading ? 'Saving...' : 'Save'}</button></div>
        </form>
      </div>
    </div>
  );
}

function AddRequestModal({ campId, onClose, onDone }) {
  const [form, setForm] = useState({ resourceName: '', category: 'FOOD', quantityRequested: '', unit: '', description: '', urgencyLevel: 'MEDIUM' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestAPI.create(campId, { ...form, quantityRequested: parseFloat(form.quantityRequested) });
      toast.success('Request submitted');
      onDone(); onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-white/10 flex justify-between"><h3 className="font-bold text-white">Submit Resource Request</h3><button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div><label className="block text-xs text-gray-400 mb-1">Resource *</label><input className="input-field" value={form.resourceName} onChange={e => set('resourceName', e.target.value)} required placeholder="e.g. Paracetamol" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-400 mb-1">Category</label><select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}</select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Urgency</label><select className="input-field" value={form.urgencyLevel} onChange={e => set('urgencyLevel', e.target.value)}>{URGENCY.map(u => <option key={u} value={u} className="bg-gray-900">{u}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-400 mb-1">Quantity *</label><input type="number" step="any" className="input-field" value={form.quantityRequested} onChange={e => set('quantityRequested', e.target.value)} required /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Unit</label><input className="input-field" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="kg / L / pcs" /></div>
          </div>
          <div><label className="block text-xs text-gray-400 mb-1">Description</label><textarea className="input-field resize-none" rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description..." /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button><button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">{loading ? 'Submitting...' : 'Submit Request'}</button></div>
        </form>
      </div>
    </div>
  );
}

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
      toast.success('Fulfilled!');
      onDone(); onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-sm">
        <div className="p-5 border-b border-white/10 flex justify-between"><h3 className="font-bold text-white">Fulfill Request</h3><button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <p className="text-sm text-gray-300">Fulfilling: <strong className="text-white">{request.resourceName}</strong></p>
          <p className="text-xs text-gray-400">Remaining: {remaining} {request.unit || 'units'}</p>
          <div><label className="block text-xs text-gray-400 mb-1">Quantity to Fulfill *</label><input type="number" step="any" max={remaining} className="input-field" value={qty} onChange={e => setQty(e.target.value)} required /></div>
          <div><label className="block text-xs text-gray-400 mb-1">Your Name / Organization</label><input className="input-field" value={donorName} onChange={e => setDonorName(e.target.value)} placeholder="Optional" /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button><button type="submit" disabled={loading} className="btn-success flex-1 justify-center">{loading ? 'Saving...' : 'Confirm'}</button></div>
        </form>
      </div>
    </div>
  );
}

export default function CampDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isCoordinator } = useAuth();
  const [camp, setCamp] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('inventory');
  const [loading, setLoading] = useState(true);
  const [showInv, setShowInv] = useState(false);
  const [showReq, setShowReq] = useState(false);
  const [fulfillReq, setFulfillReq] = useState(null);
  const [updatingOcc, setUpdatingOcc] = useState(false);
  const [newOcc, setNewOcc] = useState('');

  const load = async () => {
    try {
      const [campRes, invRes, reqRes] = await Promise.all([
        campAPI.getById(id),
        inventoryAPI.getByCamp(id),
        requestAPI.getByCamp(id),
      ]);
      setCamp(campRes.data.data);
      setInventory(invRes.data.data);
      setRequests(reqRes.data.data);
      setNewOcc(campRes.data.data.currentOccupancy || 0);
    } catch { toast.error('Failed to load camp'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleDeleteItem = async (campId, itemId) => {
    if (!confirm('Remove this item?')) return;
    try { await inventoryAPI.remove(campId, itemId); toast.success('Removed'); load(); }
    catch { toast.error('Failed'); }
  };

  const handleUpdateOcc = async () => {
    setUpdatingOcc(true);
    try { await campAPI.updateOccupancy(id, parseInt(newOcc)); toast.success('Occupancy updated'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setUpdatingOcc(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" /></div>;
  if (!camp) return <div className="p-6 text-gray-400">Camp not found</div>;

  const pct = camp.capacity > 0 ? Math.round((camp.currentOccupancy / camp.capacity) * 100) : 0;

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <button onClick={() => navigate('/camps')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
        <ArrowLeft size={16} /> Back to Camps
      </button>

      {/* Camp header */}
      <div className="card">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{camp.name}</h1>
              <span className={`badge-${camp.status?.toLowerCase()}`}>{camp.status}</span>
              {camp.disasterType && <span className="text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full">⚠ {camp.disasterType}</span>}
            </div>
            <p className="text-gray-400 text-sm flex items-center gap-1 mt-1"><MapPin size={12} /> {camp.address}</p>
            {camp.contactPerson && <p className="text-gray-400 text-sm flex items-center gap-1 mt-0.5"><Phone size={12} /> {camp.contactPerson} — {camp.contactPhone}</p>}
          </div>

          {/* Occupancy update */}
          {isCoordinator() && (
            <div className="flex items-center gap-2">
              <input type="number" className="input-field w-24" value={newOcc} onChange={e => setNewOcc(e.target.value)} />
              <button onClick={handleUpdateOcc} disabled={updatingOcc} className="btn-secondary text-xs py-2">
                <RefreshCw size={12} /> Update Occ.
              </button>
            </div>
          )}
        </div>

        {/* Occupancy bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="flex items-center gap-1"><Users size={10} /> {camp.currentOccupancy} / {camp.capacity} people</span>
            <span>{pct}% full</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div className={`h-2 rounded-full transition-all ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-orange-500' : 'bg-green-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>

        {/* Coordinator */}
        {camp.coordinator && (
          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-400">
            Coordinator: <span className="text-white font-medium">{camp.coordinator.fullName}</span> ({camp.coordinator.email})
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['inventory', 'requests'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            {t === 'inventory' ? <><Package size={14} className="inline mr-1" />Inventory ({inventory.length})</> : <><ClipboardList size={14} className="inline mr-1" />Requests ({requests.length})</>}
          </button>
        ))}
      </div>

      {/* Inventory tab */}
      {tab === 'inventory' && (
        <div className="space-y-3">
          {isCoordinator() && (
            <button onClick={() => setShowInv(true)} className="btn-primary"><Plus size={14} /> Add Item</button>
          )}
          {inventory.length === 0 ? (
            <div className="text-center py-12 text-gray-500"><Package size={36} className="mx-auto mb-2 opacity-30" /><p>No inventory items</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {inventory.map(item => (
                <div key={item.id} className={`card flex items-center gap-3 ${item.belowThreshold ? 'border-orange-500/40 bg-orange-500/5' : ''}`}>
                  {item.belowThreshold && <AlertTriangle size={16} className="text-orange-400 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{item.resourceName}</p>
                    <p className="text-xs text-gray-400">{item.category} · {item.quantity} {item.unit || 'units'}</p>
                    {item.minimumThreshold && <p className="text-xs text-gray-500">Min threshold: {item.minimumThreshold}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-lg font-bold ${item.belowThreshold ? 'text-orange-400' : 'text-white'}`}>{item.quantity}</p>
                    <p className="text-xs text-gray-500">{item.unit}</p>
                  </div>
                  {isCoordinator() && (
                    <button onClick={() => handleDeleteItem(camp.id, item.id)} className="text-gray-500 hover:text-red-400 transition-colors ml-1">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Requests tab */}
      {tab === 'requests' && (
        <div className="space-y-3">
          {isCoordinator() && (
            <button onClick={() => setShowReq(true)} className="btn-primary"><Plus size={14} /> New Request</button>
          )}
          {requests.length === 0 ? (
            <div className="text-center py-12 text-gray-500"><ClipboardList size={36} className="mx-auto mb-2 opacity-30" /><p>No requests yet</p></div>
          ) : (
            <div className="space-y-3">
              {requests.map(req => {
                const pct2 = req.quantityRequested > 0 ? Math.round((req.quantityFulfilled / req.quantityRequested) * 100) : 0;
                return (
                  <div key={req.id} className="card">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-white">{req.resourceName}</p>
                          <span className={`badge-${req.urgencyLevel?.toLowerCase()}`}>{req.urgencyLevel}</span>
                          <span className={`badge-${req.status?.toLowerCase().replace('_', '-')}`}>{req.status}</span>
                        </div>
                        {req.description && <p className="text-xs text-gray-400 mt-0.5">{req.description}</p>}
                        <div className="mt-2">
                          <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>{req.quantityFulfilled} / {req.quantityRequested} {req.unit || 'units'}</span>
                            <span>{pct2}%</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5">
                            <div className="h-1.5 rounded-full bg-green-500 transition-all" style={{ width: `${pct2}%` }} />
                          </div>
                        </div>
                      </div>
                      {(req.status === 'PENDING' || req.status === 'PARTIALLY_FULFILLED') && (
                        <button onClick={() => setFulfillReq(req)} className="btn-success text-xs py-1.5 flex-shrink-0">
                          Fulfill
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showInv && <AddInventoryModal campId={camp.id} onClose={() => setShowInv(false)} onDone={load} />}
      {showReq && <AddRequestModal campId={camp.id} onClose={() => setShowReq(false)} onDone={load} />}
      {fulfillReq && <FulfillModal request={fulfillReq} onClose={() => setFulfillReq(null)} onDone={load} />}
    </div>
  );
}
