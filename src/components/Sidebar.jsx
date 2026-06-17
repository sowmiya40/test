import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, FileQuestion, ClipboardCheck,
  LogOut, BarChart3, Trophy, Bell, ShieldAlert, Settings,
  TrendingUp, GraduationCap, MessageSquare
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role?.toLowerCase();

  const navGroups = {
    admin: [
      {
        label: 'Overview',
        items: [
          { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        label: 'Management',
        items: [
          { path: '/users', label: 'Users', icon: Users },
          { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
          { path: '/admin/assessments', label: 'Assessments', icon: ClipboardCheck },
        ]
      },
      {
        label: 'Analytics',
        items: [
          { path: '/reports', label: 'Reports', icon: BarChart3 },
          { path: '/admin/logs', label: 'Security Logs', icon: ShieldAlert },
          { path: '/notifications', label: 'Notifications', icon: Bell },
          { path: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
        ]
      },
      {
        label: 'System',
        items: [
          { path: '/admin/settings', label: 'Settings', icon: Settings },
        ]
      },
    ],
    staff: [
      {
        label: 'Overview',
        items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard }]
      },
      {
        label: 'Manage',
        items: [
          { path: '/questions', label: 'Questions', icon: FileQuestion },
          { path: '/assessments', label: 'Assessments', icon: ClipboardCheck },
          { path: '/reports', label: 'Reports', icon: BarChart3 },
          { path: '/admin/logs', label: 'Security Logs', icon: ShieldAlert },
          { path: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
        ]
      },
      {
        label: 'Comms',
        items: [{ path: '/notifications', label: 'Notifications', icon: Bell }]
      },
    ],
    student: [
      {
        label: 'Overview',
        items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard }]
      },
      {
        label: 'My Stats',
        items: [
          { path: '/performance', label: 'Performance', icon: TrendingUp },
          { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
        ]
      },
      {
        label: 'Account',
        items: [
          { path: '/notifications', label: 'Notifications', icon: Bell },
          { path: '/feedback', label: 'Feedback', icon: MessageSquare },
        ]
      },
    ]
  };

  const groups = navGroups[role] || [];

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div style={{ padding: '8px 20px 20px', borderBottom: '1px solid var(--primary-hover)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px -2px rgba(37, 99, 235, 0.4)'
          }}>
            <GraduationCap size={18} color="white" />
          </div>
          <div>
            {/* Branding text removed per request */}
            <div style={{ fontSize: 13, color: '#ffffff', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{user?.role} Portal</div>
          </div>
        </div>
      </div>

      {/* Nav Groups */}
      <nav style={{ flex: 1, padding: '12px 12px' }}>
        {groups.map(group => (
          <div key={group.label}>
            <div className="section-title">{group.label}</div>
            {group.items.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '16px 14px', borderTop: '1px solid var(--primary-hover)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 14, fontFamily: 'Space Grotesk', color: '#ffffff'
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: '#bfdbfe', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn btn-outline w-100"
          style={{ padding: '9px 14px', fontSize: 13, gap: 8, color: '#bfdbfe', borderColor: 'rgba(255, 255, 255, 0.2)' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
