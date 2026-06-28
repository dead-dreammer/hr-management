import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import {
  LayoutDashboard, Users, Calendar, DollarSign, Heart,
  Star, Shield, UserPlus, FolderOpen, Clock, Megaphone, LogOut, Menu, X
} from 'lucide-react';

const navItems = [
  { to: '/dashboard',     label: 'Dashboard',      icon: LayoutDashboard },
  { to: '/employees',     label: 'Employees',      icon: Users },
  { to: '/leave',         label: 'Leave',          icon: Calendar },
  { to: '/payroll',       label: 'Payroll',        icon: DollarSign },
  { to: '/benefits',      label: 'Benefits',       icon: Heart },
  { to: '/performance',   label: 'Performance',    icon: Star },
  { to: '/compliance',    label: 'Compliance',     icon: Shield },
  { to: '/onboarding',    label: 'Onboarding',     icon: UserPlus },
  { to: '/documents',     label: 'Documents',      icon: FolderOpen },
  { to: '/time-tracking', label: 'Time Tracking',  icon: Clock },
  { to: '/announcements', label: 'Announcements',  icon: Megaphone },
];

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 64,
        background: 'var(--primary)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width .2s',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
        {/* Logo */}
        <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', color: '#fff', padding: 4, display: 'flex' }}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          {sidebarOpen && <span style={{ color: '#fff', fontWeight: 700, fontSize: 16, whiteSpace: 'nowrap' }}>HR Management</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px 0' }}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 16px',
                color: isActive ? '#fff' : 'rgba(255,255,255,.7)',
                background: isActive ? 'rgba(255,255,255,.15)' : 'none',
                textDecoration: 'none',
                transition: 'all .15s',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              })}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,.1)' }}>
          {sidebarOpen && (
            <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 12, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <div style={{ fontWeight: 600, color: '#fff' }}>{user?.email}</div>
              <div style={{ textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            color: 'rgba(255,255,255,.7)', background: 'none', padding: '6px 0', width: '100%',
          }}>
            <LogOut size={16} />
            {sidebarOpen && 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
