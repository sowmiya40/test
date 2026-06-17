import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import {
  Calendar, ClipboardList, Bell, FileQuestion,
  Activity, ShieldAlert, Megaphone, Send, Users, TrendingUp, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

const StatCard = ({ icon: Icon, value, label, color, bg }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: bg || `${color}18` }}>
      <Icon size={20} color={color} />
    </div>
    <div>
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [announcement, setAnnouncement] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard', user.role],
    queryFn: async () => {
      const role = user.role.toLowerCase();
      const endpoint = role === 'admin' ? '/admin/dashboard' : role === 'staff' ? '/staff/dashboard' : '/student/dashboard';
      const res = await api.get(endpoint);
      return res.data;
    },
    refetchInterval: user.role === 'admin' ? 15000 : false
  });

  const announceMutation = useMutation({
    mutationFn: (message) => api.post('/admin/announcements', { message }),
    onSuccess: () => { setAnnouncement(''); toast.success('Announcement sent to all users!'); }
  });

  if (isLoading) return (
    <div className="empty-state animate-pulse">
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--primary)', borderTopColor: 'transparent' }} className="animate-spin" />
      <p>Loading dashboard...</p>
    </div>
  );
  if (error) return <div className="empty-state"><p style={{ color: 'var(--danger)' }}>Failed to load dashboard.</p></div>;

  const isAdmin = user.role.toLowerCase() === 'admin';
  const isStaff = user.role.toLowerCase() === 'staff';

  const adminStats = [
    { icon: Zap, value: data?.ongoing_exams || 0, label: 'Live Exams', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
    { icon: Users, value: data?.total_students || 0, label: 'Students', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
    { icon: TrendingUp, value: `${data?.participation_rate || 0}%`, label: 'Participation', color: '#4ade80', bg: 'rgba(74,222,128,0.12)' },
    { icon: ShieldAlert, value: data?.suspicious_activities || 0, label: 'Security Flags', color: '#fb7185', bg: 'rgba(251,113,133,0.12)' },
    { icon: FileQuestion, value: data?.total_questions || 0, label: 'Questions', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' },
  ];

  const staffStats = [
    { icon: ClipboardList, value: data?.total_assessments || 0, label: 'Assessments', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
    { icon: Users, value: data?.total_students || 0, label: 'Students', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
    { icon: Bell, value: data?.unread_notifications_count || 0, label: 'Notifications', color: '#fb923c', bg: 'rgba(251,146,60,0.12)' },
  ];

  return (
    <div className="animate-fade">
      {/* Hero */}
      <div className="hero-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.2)' }}>
            <Activity size={24} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: 'white', marginBottom: 4 }}>
              {isAdmin ? 'Admin Dashboard' : isStaff ? 'Staff Dashboard' : 'Student Console'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13.5 }}>
              Welcome back, <strong>{user.name}</strong> — {isAdmin ? 'System overview & real-time monitoring' : isStaff ? 'Manage your assessments and students' : 'Your assessments and progress'}
            </p>
          </div>
        </div>
      </div>

      {/* Stat Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {(isAdmin ? adminStats : isStaff ? staffStats : [
          { icon: ClipboardList, value: data?.available_assessments?.length || 0, label: 'Available', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
          { icon: Activity, value: data?.past_attempts?.length || 0, label: 'Completed', color: '#4ade80', bg: 'rgba(74,222,128,0.12)' },
          { icon: Bell, value: data?.unread_notifications_count || 0, label: 'Notifications', color: '#fb923c', bg: 'rgba(251,146,60,0.12)' },
        ]).map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1fr 1fr' : '1fr', gap: 24 }}>
        {/* Recent Assessments */}
        {!isAdmin && (
          <div className="card">
            <div className="card-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClipboardList size={15} color="var(--primary)" />
                {isStaff ? 'Recent Assessments' : 'Available Assessments'}
              </span>
            </div>
            <div style={{ padding: '8px 0' }}>
              {((isStaff ? data?.recent_assessments : data?.available_assessments) || []).length > 0 ? (
                (isStaff ? data?.recent_assessments : data?.available_assessments).slice(0, 5).map(a => (
                  <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{a.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {a.duration_mins}m · {a.num_questions || '—'} questions
                      </div>
                    </div>
                    <span className={`badge ${a.is_active ? 'badge-success' : 'badge-secondary'}`}>
                      {a.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-state" style={{ padding: '40px 24px' }}>
                  <p style={{ fontSize: 13 }}>No assessments found.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Broadcaster */}
        {isAdmin && (
          <>
            <div className="card">
              <div className="card-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Megaphone size={15} color="var(--primary)" /> Global Broadcaster</span>
              </div>
              <div className="card-body">
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                  Send an instant announcement to all students and staff.
                </p>
                <textarea
                  className="form-control"
                  rows="5"
                  placeholder="Type your announcement message here..."
                  value={announcement}
                  onChange={e => setAnnouncement(e.target.value)}
                  style={{ resize: 'vertical', marginBottom: 14 }}
                />
                <button
                  className="btn btn-primary w-100"
                  style={{ padding: '12px', fontSize: 14 }}
                  disabled={!announcement.trim() || announceMutation.isPending}
                  onClick={() => announceMutation.mutate(announcement)}
                >
                  <Send size={15} />
                  {announceMutation.isPending ? 'Sending...' : 'Broadcast to All Users'}
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Users size={15} color="var(--primary)" /> Recent Users</span>
              </div>
              <div style={{ padding: '8px 0' }}>
                {(data?.recent_users || []).map(u => (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 9,
                      background: 'var(--primary-light)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 13, color: '#a5b4fc'
                    }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{u.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{u.email}</div>
                    </div>
                    <span className={`badge badge-${u.role === 'admin' ? 'danger' : u.role === 'staff' ? 'warning' : 'primary'}`}>{u.role}</span>
                  </div>
                ))}
                {(!data?.recent_users || data.recent_users.length === 0) && (
                  <div className="empty-state" style={{ padding: '40px 24px' }}><p style={{ fontSize: 13 }}>No users found.</p></div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
