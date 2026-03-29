import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { Tent, AlertTriangle, Heart, Users, TrendingUp, ChevronRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const URGENCY_COLORS = { CRITICAL: '#ef4444', HIGH: '#f97316', MEDIUM: '#eab308', LOW: '#22c55e' };
const STATUS_COLORS = { ACTIVE: '#22c55e', FULL: '#ef4444', CLOSED: '#6b7280', STANDBY: '#f97316' };

function StatCard({ icon: Icon, label, value, sub, color, to }) {
  const content = (
    <div className={`card flex items-start gap-4 hover:border-white/20 transition-all ${to ? 'cursor-pointer' : ''}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-gray-400 text-sm">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
    </div>
  );

  const occupancyPct = stats?.totalCapacity > 0
    ? Math.round((stats.totalOccupancy / stats.totalCapacity) * 100)
    : 0;

  const chartData = stats?.recentCamps?.map(c => ({
    name: c.name.slice(0, 12) + '…',
    occupancy: c.currentOccupancy || 0,
    capacity: c.capacity || 0,
  })) || [];

  const urgencyData = (stats?.urgentRequests || []).reduce((acc, r) => {
    const key = r.urgencyLevel || 'MEDIUM';
    const ex = acc.find(x => x.name === key);
    if (ex) ex.value++;
    else acc.push({ name: key, value: 1 });
    return acc;
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity size={24} className="text-red-500" /> Operations Dashboard
          </h1>
          <p className="text-gray-400 text-sm mt-1">Real-time crisis response overview</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-green-400 bg-green-500/10 border border-green-500/30 px-3 py-1.5 rounded-full">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Live
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Tent} label="Active Camps" value={stats?.totalActiveCamps} sub="currently operational" color="bg-red-600" to="/camps" />
        <StatCard icon={AlertTriangle} label="Pending Requests" value={stats?.pendingRequests} sub={`${stats?.criticalRequests} critical`} color="bg-orange-500" to="/requests" />
        <StatCard icon={Heart} label="Total Donations" value={stats?.totalDonations} sub="pledged/delivered" color="bg-pink-600" to="/donations" />
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers} sub="registered responders" color="bg-blue-600" />
      </div>

      {/* Occupancy bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white">Overall Camp Occupancy</h3>
          <span className="text-sm font-bold text-white">{occupancyPct}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${occupancyPct > 90 ? 'bg-red-500' : occupancyPct > 70 ? 'bg-orange-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(occupancyPct, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>{stats?.totalOccupancy?.toLocaleString()} people sheltered</span>
          <span>{stats?.totalCapacity?.toLocaleString()} total capacity</span>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Camp occupancy bar chart */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-blue-400" /> Camp Capacity vs Occupancy
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1e1e3f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="capacity" fill="#3b82f6" opacity={0.4} radius={[4, 4, 0, 0]} />
              <Bar dataKey="occupancy" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Urgency distribution */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-orange-400" /> Request Urgency Distribution
          </h3>
          {urgencyData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={urgencyData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                    {urgencyData.map((entry, i) => (
                      <Cell key={i} fill={URGENCY_COLORS[entry.name] || '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e1e3f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {urgencyData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: URGENCY_COLORS[d.name] }} />
                    <span className="text-xs text-gray-300">{d.name}: <strong className="text-white">{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">No urgent requests</p>
          )}
        </div>
      </div>

      {/* Urgent requests table */}
      {stats?.urgentRequests?.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Urgent Requests</h3>
            <Link to="/requests" className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-2">
            {stats.urgentRequests.slice(0, 5).map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-white">{r.resourceName} — {r.campName}</p>
                  <p className="text-xs text-gray-400">{r.quantityRequested} {r.unit || 'units'} needed</p>
                </div>
                <span className={`badge-${r.urgencyLevel?.toLowerCase()}`}>{r.urgencyLevel}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
