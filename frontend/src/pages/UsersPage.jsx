import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { Users, Search, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_COLORS = { ADMIN: 'text-purple-400', COORDINATOR: 'text-blue-400', DONOR: 'text-green-400', CITIZEN: 'text-yellow-400' };
const ROLE_BG = { ADMIN: 'bg-purple-500/20 border-purple-500/30', COORDINATOR: 'bg-blue-500/20 border-blue-500/30', DONOR: 'bg-green-500/20 border-green-500/30', CITIZEN: 'bg-yellow-500/20 border-yellow-500/30' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const load = () => {
    setLoading(true);
    userAPI.getAll()
      .then(r => setUsers(r.data.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (id) => {
    try { await userAPI.toggleStatus(id); toast.success('Status updated'); load(); }
    catch { toast.error('Failed to update'); }
  };

  const filtered = users.filter(u => {
    const matchSearch = u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc; }, {});

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users size={24} className="text-red-500" /> User Management
        </h1>
        <p className="text-gray-400 text-sm mt-1">{users.length} registered users</p>
      </div>

      {/* Role summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {['ADMIN', 'COORDINATOR', 'DONOR', 'CITIZEN'].map(role => (
          <button key={role} onClick={() => setRoleFilter(roleFilter === role ? 'ALL' : role)}
            className={`card text-left transition-all hover:border-white/25 ${roleFilter === role ? 'border-red-500/40' : ''}`}>
            <p className={`text-2xl font-bold ${ROLE_COLORS[role]}`}>{counts[role] || 0}</p>
            <p className="text-xs text-gray-400 mt-1">{role}s</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-36" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          {['ALL', 'ADMIN', 'COORDINATOR', 'DONOR', 'CITIZEN'].map(r => (
            <option key={r} value={r} className="bg-gray-900">{r}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" /></div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4">User</th>
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4">Role</th>
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4 hidden md:table-cell">Organization</th>
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4 hidden lg:table-cell">Joined</th>
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4">Status</th>
                <th className="text-left text-xs text-gray-400 font-semibold uppercase tracking-wide p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <tr key={user.id} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${!user.enabled ? 'opacity-50' : ''}`}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${ROLE_BG[user.role]} ${ROLE_COLORS[user.role]} border`}>
                        {user.fullName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{user.fullName}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${ROLE_BG[user.role]} ${ROLE_COLORS[user.role]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    <span className="text-xs text-gray-300">{user.organization || '—'}</span>
                  </td>
                  <td className="p-4 hidden lg:table-cell">
                    <span className="text-xs text-gray-400">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
                  </td>
                  <td className="p-4">
                    <span className={user.enabled ? 'badge-active' : 'badge-closed'}>
                      {user.enabled ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button onClick={() => handleToggle(user.id)} className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-xs">
                      {user.enabled ? <ToggleRight size={16} className="text-green-400" /> : <ToggleLeft size={16} />}
                      {user.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Users size={36} className="mx-auto mb-2 opacity-30" /><p>No users found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
