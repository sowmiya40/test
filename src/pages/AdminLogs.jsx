import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { ShieldAlert, Clock, User, AlertCircle, ExternalLink, Activity } from 'lucide-react';

const AdminLogs = () => {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['malpractice-logs'],
    queryFn: async () => {
      const res = await api.get('/admin/malpractice-reports');
      return res.data;
    }
  });

  if (isLoading) return <div className="p-4">Loading security logs...</div>;

  return (
    <div className="animate-fade">
      <div className="d-flex justify-between align-end mb-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '900' }}>Security & Compliance</h1>
          <p style={{ color: 'var(--text-muted)' }}>Audit logs and malpractice detection for ongoing assessments.</p>
        </div>
        <div className="d-flex gap-4">
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '20px', fontWeight: '800', color: 'var(--danger)' }}>{logs?.length || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Flags Detected</div>
          </div>
          <div style={{ padding: '10px', background: 'rgba(239,68,68,0.1)', borderRadius: '12px', color: 'var(--danger)' }}>
            <ShieldAlert size={24} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-0">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', background: 'var(--card-bg)', borderBottom: '2px solid var(--card-border)' }}>
                  <th style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Timestamp</th>
                  <th style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Student</th>
                  <th style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Event Type</th>
                  <th style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Assessment</th>
                  <th style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs?.map(log => (
                  <tr key={log.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--card-border)' }}>
                    <td style={{ padding: '16px 24px', fontSize: '13px', whiteSpace: 'nowrap' }}>
                      <div className="d-flex align-center gap-2 text-muted">
                        <Clock size={14} /> {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div className="d-flex align-center gap-2" style={{ fontWeight: '600' }}>
                        <User size={16} className="text-primary" /> {log.student_name}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span className={`badge ${log.event === 'tab-switch' ? 'badge-danger' : 'badge-secondary'}`} style={{ textTransform: 'uppercase', fontSize: '10px' }}>
                        {log.event.replace('-', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: '500' }}>
                      {log.assessment_title}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div className="d-flex align-center gap-2" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        <AlertCircle size={14} className="text-danger" /> {log.details}
                      </div>
                    </td>
                  </tr>
                ))}
                {logs?.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <Activity size={48} style={{ opacity: 0.1, marginBottom: '12px' }} />
                      <div>No suspicious activity detected in the current audit period.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogs;
