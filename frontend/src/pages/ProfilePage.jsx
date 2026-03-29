import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Building, Shield, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getMe()
      .then(r => setProfile(r.data.data))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const ROLE_COLORS = { ADMIN: 'text-purple-400 bg-purple-500/20 border-purple-500/30', COORDINATOR: 'text-blue-400 bg-blue-500/20 border-blue-500/30', DONOR: 'text-green-400 bg-green-500/20 border-green-500/30', CITIZEN: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30' };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" /></div>;

  const p = profile || user;

  return (
    <div className="p-6 max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <User size={24} className="text-red-500" /> My Profile
      </h1>

      <div className="card">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold border ${ROLE_COLORS[p?.role]}`}>
            {p?.fullName?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{p?.fullName}</h2>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${ROLE_COLORS[p?.role]}`}>{p?.role}</span>
          </div>
        </div>

        {/* Info rows */}
        <div className="space-y-4">
          {[
            { icon: Mail, label: 'Email', value: p?.email },
            { icon: Phone, label: 'Phone', value: p?.phone || 'Not provided' },
            { icon: Building, label: 'Organization', value: p?.organization || 'Not provided' },
            { icon: Shield, label: 'Access Level', value: p?.role },
            { icon: Calendar, label: 'Joined', value: p?.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
              <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={14} className="text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm text-white font-medium mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-white mb-3">Role Permissions</h3>
        <div className="space-y-2 text-sm">
          {p?.role === 'ADMIN' && (
            <>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Manage all camps, users, and resources</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> View all donations and statistics</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Enable / disable user accounts</p>
            </>
          )}
          {p?.role === 'COORDINATOR' && (
            <>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Register and manage relief camps</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Update inventory and submit resource requests</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Track camp occupancy in real-time</p>
            </>
          )}
          {(p?.role === 'DONOR' || p?.role === 'CITIZEN') && (
            <>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> View all active relief camps on the map</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Fulfill resource requests</p>
              <p className="text-gray-300 flex items-center gap-2"><span className="text-green-400">✓</span> Track your donation history</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
