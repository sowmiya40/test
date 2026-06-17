import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { Bell, CheckCheck, Clock, Mail, MailOpen } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Notifications = () => {
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/student/notifications');
      return res.data;
    }
  });

  const readMutation = useMutation({
    mutationFn: () => api.post('/student/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['student-dashboard']);
    }
  });

  if (isLoading) return <LoadingSpinner message="Loading notifications..." />;

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={24} color="var(--primary)" /> Notifications
          </h1>
          <p className="page-subtitle">
            {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline" onClick={() => readMutation.mutate()} disabled={readMutation.isPending}>
            <CheckCheck size={15} />
            {readMutation.isPending ? 'Marking...' : 'Mark all as read'}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state card" style={{ padding: '80px 24px' }}>
          <Bell size={48} style={{ opacity: 0.15, marginBottom: 4 }} />
          <div style={{ fontWeight: 700, fontSize: 18 }}>No Notifications</div>
          <p style={{ fontSize: 13.5, maxWidth: 280 }}>You're all caught up. New notifications will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((n, idx) => (
            <div
              key={n.id}
              className="card"
              style={{
                borderLeft: n.is_read ? '3px solid transparent' : '3px solid var(--primary)',
                opacity: n.is_read ? 0.75 : 1,
                transition: 'all 0.2s',
                animationDelay: `${idx * 0.04}s`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '18px 22px' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 11, flexShrink: 0,
                  background: n.is_read ? 'rgba(255,255,255,0.04)' : 'var(--primary-light)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: n.is_read ? 'var(--text-muted)' : 'var(--primary)',
                  border: `1px solid ${n.is_read ? 'var(--border)' : 'rgba(99,102,241,0.3)'}`
                }}>
                  {n.is_read ? <MailOpen size={17} /> : <Mail size={17} />}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: n.is_read ? 500 : 700, fontSize: 14, marginBottom: 4, color: n.is_read ? 'var(--text-muted)' : 'var(--text)' }}>
                    {n.subject || n.message || 'Notification'}
                  </div>
                  {n.body && (
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 8 }}>
                      {n.body}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-subtle)' }}>
                    <Clock size={11} />
                    {new Date(n.sent_at || n.created_at).toLocaleString()}
                  </div>
                </div>

                {!n.is_read && (
                  <div style={{ width: 8, height: 8, background: 'var(--primary)', borderRadius: '50%', flexShrink: 0, marginTop: 6, boxShadow: '0 0 8px var(--primary)' }} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
