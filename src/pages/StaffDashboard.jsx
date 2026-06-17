import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import {
  ClipboardList, FileQuestion, Users, Bell,
  PlusCircle, ArrowRight, Activity, CheckCircle,
  TrendingUp, BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const StaffDashboard = () => {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['staff-dashboard'],
    queryFn: async () => {
      const res = await api.get('/staff/dashboard');
      return res.data;
    }
  });

  if (isLoading) return <LoadingSpinner message="Loading staff console..." />;
  if (error) return (
    <div className="empty-state">
      <p style={{ color: 'var(--danger)' }}>Failed to load dashboard data.</p>
    </div>
  );

  const stats = [
    { icon: ClipboardList, value: data?.total_assessments ?? 0, label: 'Assessments', color: '#1e40af', bg: 'var(--primary-light)' }, /* Deep Blue */
    { icon: FileQuestion,  value: data?.total_questions ?? 0,   label: 'Questions',   color: '#7e22ce', bg: 'rgba(192,132,252,0.15)' }, /* Deep Purple */
    { icon: Users,         value: data?.total_students ?? 0,    label: 'Students',    color: '#16a34a', bg: 'var(--success-light)' }, /* Strong Green */
    { icon: Bell,          value: data?.unread_notifications_count ?? 0, label: 'Notifications', color: '#d97706', bg: 'var(--warning-light)' }, /* Amber/Orange */
  ];

  return (
    <div className="animate-fade">
      {/* Hero */}
      <div className="hero-banner mb-6">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: 'white', marginBottom: 6 }}>Staff Console</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13.5 }}>Welcome back, <strong>{user?.name}</strong> — Manage your assessments and students</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/questions" className="btn" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', backdropFilter: 'blur(8px)' }}>
              <BookOpen size={15} /> Question Bank
            </Link>
            <Link to="/assessments" className="btn" style={{ background: 'white', color: '#4f46e5', fontWeight: 700 }}>
              <PlusCircle size={15} /> New Assessment
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16, marginBottom: 28 }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Recent Assessments */}
        <div className="card">
          <div className="card-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={15} color="var(--primary)" /> Recent Assessments
            </span>
            <Link to="/assessments" style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>

          {data?.recent_assessments?.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Attempts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_assessments.map(a => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{a.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {new Date(a.start_time).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--primary)' }}>{a.attempts_count}</span>
                        <div className="progress-bar" style={{ width: 50 }}>
                          <div className="progress-fill" style={{ width: `${Math.min((a.attempts_count / (data?.total_students || 1)) * 100, 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${a.is_active ? 'badge-success' : 'badge-secondary'}`}>
                        {a.is_active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state" style={{ padding: '48px 24px' }}>
              <ClipboardList size={36} style={{ opacity: 0.2 }} />
              <p style={{ fontSize: 13 }}>No assessments yet. Create your first one!</p>
              <Link to="/assessments" className="btn btn-primary btn-sm">
                <PlusCircle size={14} /> Create Assessment
              </Link>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick Access */}
          <div className="card">
            <div className="card-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={15} color="var(--primary)" /> Quick Actions
              </span>
            </div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { to: '/assessments', label: 'Create Assessment', icon: PlusCircle, color: '#1e40af' },
                { to: '/questions', label: 'Add Questions', icon: FileQuestion, color: '#7e22ce' },
                { to: '/reports', label: 'View Reports', icon: Activity, color: '#16a34a' },
                { to: '/notifications', label: 'Notifications', icon: Bell, color: '#d97706' },
              ].map(({ to, label, icon: Icon, color }) => (
                <Link
                  key={to} to={to}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                    borderRadius: 10, textDecoration: 'none', color: 'var(--text)',
                    border: '1px solid var(--border)', transition: 'all 0.15s',
                    fontSize: 13.5, fontWeight: 500, background: 'transparent'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={15} color={color} />
                  </div>
                  {label}
                  <ArrowRight size={13} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </Link>
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="card">
            <div className="card-header" style={{ fontSize: 13 }}>Staff Checklist</div>
            <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Assign correct answers to all questions',
                'Set valid start and end times',
                'Review assessment before publishing',
                'Monitor live exam participation',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  <CheckCircle size={14} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
