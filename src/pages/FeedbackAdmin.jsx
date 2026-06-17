import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, CheckCircle2, Clock, User, ChevronRight } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const FeedbackAdmin = () => {
  const queryClient = useQueryClient();

  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ['admin-feedback'],
    queryFn: async () => {
      const r = await api.get('/admin/feedback');
      return r.data;
    }
  });

  const confirmMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/feedback/${id}/confirm`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-feedback']);
      toast.success('Feedback acknowledged successfully!');
    },
    onError: () => toast.error('Failed to acknowledge feedback')
  });

  if (isLoading) return <LoadingSpinner message="Loading feedback..." />;

  const pending = feedbacks.filter(f => f.status === 'pending');
  const acknowledged = feedbacks.filter(f => f.status === 'acknowledged');

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Feedback</h1>
          <p className="page-subtitle">Review and acknowledge feedback submitted by students.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="card" style={{ padding: '12px 20px', textAlign: 'center', minWidth: 90 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--warning)' }}>{pending.length}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>PENDING</div>
          </div>
          <div className="card" style={{ padding: '12px 20px', textAlign: 'center', minWidth: 90 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)' }}>{acknowledged.length}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CONFIRMED</div>
          </div>
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <MessageSquare size={48} style={{ opacity: 0.15, margin: '0 auto 16px' }} />
          <div style={{ fontWeight: 700, fontSize: 18 }}>No Feedback Yet</div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Student feedback will appear here once submitted.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Pending Section */}
          {pending.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Clock size={15} color="var(--warning)" />
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Pending Confirmation ({pending.length})
                </span>
              </div>
              {pending.map(fb => (
                <FeedbackCard
                  key={fb.id}
                  feedback={fb}
                  onConfirm={() => confirmMutation.mutate(fb.id)}
                  isConfirming={confirmMutation.isPending}
                />
              ))}
            </div>
          )}

          {/* Acknowledged Section */}
          {acknowledged.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 8 }}>
                <CheckCircle2 size={15} color="var(--success)" />
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Acknowledged ({acknowledged.length})
                </span>
              </div>
              {acknowledged.map(fb => (
                <FeedbackCard key={fb.id} feedback={fb} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const FeedbackCard = ({ feedback, onConfirm, isConfirming }) => {
  const isPending = feedback.status === 'pending';
  const date = new Date(feedback.created_at).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="card mb-3" style={{
      border: `1px solid ${isPending ? 'rgba(251,191,36,0.25)' : 'var(--card-border)'}`,
      background: isPending ? 'rgba(251,191,36,0.03)' : 'var(--card-bg)'
    }}>
      <div className="card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--primary-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 14, color: 'var(--primary)'
            }}>
              {feedback.student_name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{feedback.student_name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{feedback.student_email}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>{date}</span>
            <span className={`badge ${isPending ? 'badge-warning' : 'badge-success'}`}>
              {isPending ? 'Pending' : '✓ Acknowledged'}
            </span>
          </div>
        </div>

        <div style={{
          background: 'var(--input-bg)', borderRadius: 8,
          padding: '14px 16px', marginBottom: isPending ? 16 : 0
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: 'var(--primary)' }}>
            {feedback.subject}
          </div>
          <div style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.7 }}>
            {feedback.content}
          </div>
        </div>

        {isPending && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              id={`confirm-btn-${feedback.id}`}
              className="btn btn-primary btn-sm"
              onClick={onConfirm}
              disabled={isConfirming}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <CheckCircle2 size={14} />
              {isConfirming ? 'Confirming...' : 'Confirm & Acknowledge'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackAdmin;
