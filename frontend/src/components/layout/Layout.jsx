import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Map, Tent, ClipboardList, Heart,
  Users, LogOut, Menu, X, User, AlertTriangle, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/map', icon: Map, label: 'Live Map' },
  { to: '/camps', icon: Tent, label: 'Relief Camps' },
  { to: '/requests', icon: ClipboardList, label: 'Requests' },
  { to: '/donations', icon: Heart, label: 'Donations' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={clsx(
        'flex flex-col transition-all duration-300 bg-black/30 backdrop-blur-xl border-r border-white/10',
        sidebarOpen ? 'w-64' : 'w-16'
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-4 border-b border-white/10">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <span className="font-bold text-white text-lg leading-tight">ReliefMesh</span>
              <p className="text-xs text-gray-400">Crisis Coordination</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-gray-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                isActive
                  ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="font-medium text-sm">{label}</span>}
              {sidebarOpen && <ChevronRight size={14} className="ml-auto opacity-50" />}
            </NavLink>
          ))}

          {isAdmin() && (
            <NavLink
              to="/users"
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )}
            >
              <Users size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="font-medium text-sm">Users</span>}
              {sidebarOpen && <ChevronRight size={14} className="ml-auto opacity-50" />}
            </NavLink>
          )}
        </nav>

        {/* User area */}
        <div className="border-t border-white/10 p-3 space-y-1">
          <NavLink to="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
            <User size={18} className="flex-shrink-0" />
            {sidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-gray-400">{user?.role}</p>
              </div>
            )}
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-red-600/10 hover:text-red-400 transition-colors"
          >
            <LogOut size={18} className="flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
