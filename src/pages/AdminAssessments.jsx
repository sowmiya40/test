import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { ClipboardList, User, Calendar, CheckCircle, XCircle, Eye, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminAssessments = () => {
  const queryClient = useQueryClient();

  const { data: assessments, isLoading } = useQuery({
    queryKey: ['admin-assessments'],
    queryFn: async () => {
      const res = await api.get('/admin/assessments');
      return res.data;
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/assessments/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-assessments']);
      toast.success('Assessment status updated');
    }
  });

  if (isLoading) return <div className="p-4">Loading assessment overview...</div>;

  return (
    <div className="animate-fade">
      <div className="mb-4">
        <h1 style={{ fontSize: '28px', fontWeight: '900' }}>Assessment Oversight</h1>
        <p style={{ color: 'var(--text-muted)' }}>Monitor and manage all exams created by staff across the system.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
        {assessments?.map(a => (
          <div key={a.id} className="card h-100 table-row-hover">
            <div className="card-body">
              <div className="d-flex justify-between align-start mb-3">
                <div style={{ padding: '10px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', color: 'var(--primary)' }}>
                  <ClipboardList size={24} />
                </div>
                <span className={`badge ${a.is_active ? 'badge-success' : 'badge-danger'}`}>
                  {a.is_active ? 'Active' : 'Deactivated'}
                </span>
              </div>

              <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '8px' }}>{a.title}</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px', minHeight: '40px' }}>
                {a.description || 'No description provided.'}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px', padding: '16px', background: 'rgba(0,0,0,0.02)', borderRadius: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Created By</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={14} /> {a.created_by_name}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Duration</div>
                  <div style={{ fontSize: '14px', fontWeight: '600' }}>{a.duration_mins} Minutes</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Questions</div>
                  <div style={{ fontSize: '14px', fontWeight: '600' }}>{a.num_questions} Items</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Submissions</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--primary)' }}>{a.attempts_count} Attempts</div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button 
                  className={`btn ${a.is_active ? 'btn-outline-danger' : 'btn-outline-success'} flex-1 d-flex align-center justify-center gap-2`}
                  onClick={() => toggleMutation.mutate(a.id)}
                >
                  {a.is_active ? <><XCircle size={16} /> Deactivate</> : <><CheckCircle size={16} /> Activate</>}
                </button>
                <button className="btn btn-outline flex-1 d-flex align-center justify-center gap-2">
                  <BarChart2 size={16} /> Analytics
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAssessments;
