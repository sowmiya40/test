import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import {
  Plus, Calendar, Clock, BookOpen, Trash2, Copy,
  Play, Pause, X, Upload, Layers, ChevronDown, ChevronUp,
  Calendar as CalendarIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const defaultForm = {
  title: '', description: '', start_time: '', end_time: '',
  duration_mins: 30, num_questions: 10, pass_marks: 5,
  language: '', difficulty: '',
  time_limit_per_question: 0, is_draft: true
};

const Assessments = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  // Reschedule state
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleStart, setRescheduleStart] = useState('');
  const [rescheduleEnd, setRescheduleEnd] = useState('');

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ['assessments'],
    queryFn: async () => { const r = await api.get('/assessments/'); return r.data; }
  });

  const createMutation = useMutation({
    mutationFn: (fd) => api.post('/assessments/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => {
      queryClient.invalidateQueries(['assessments']);
      setShowForm(false); setImportFile(null); setForm(defaultForm);
      toast.success('Assessment created!');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to create assessment')
  });
  // Reschedule mutation
  const rescheduleMutation = useMutation({
    mutationFn: ({ id, start_time, end_time }) => api.put(`/assessments/${id}/reschedule`, { start_time, end_time }),
    onSuccess: () => {
      queryClient.invalidateQueries(['assessments']);
      toast.success('Assessment rescheduled!');
      setRescheduleId(null);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to reschedule')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/assessments/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['assessments']); toast.success('Assessment deleted'); }
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => api.post(`/assessments/${id}/toggle-status`),
    onSuccess: (r) => { queryClient.invalidateQueries(['assessments']); toast.success(r.data.is_active ? 'Published!' : 'Deactivated'); }
  });

  const dupMutation = useMutation({
    mutationFn: (id) => api.post(`/assessments/${id}/duplicate`),
    onSuccess: () => { queryClient.invalidateQueries(['assessments']); toast.success('Duplicated as draft'); }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (importFile) fd.append('file', importFile);
    createMutation.mutate(fd);
  };

  if (isLoading) return <LoadingSpinner message="Loading assessments..." />;

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Assessments</h1>
          <p className="page-subtitle">Create and manage technical evaluations for students</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'New Assessment'}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card mb-6 animate-fade" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
          <div className="card-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <Layers size={16} color="var(--primary)" /> New Assessment Configuration
            </span>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 4, borderRadius: 6 }}>
              <X size={16} />
            </button>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Row 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Assessment Title *</label>
                  <input className="form-control" placeholder="e.g., Python Core Exam Q2" required value={form.title} onChange={e => set('title', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Subject / Language</label>
                  <input className="form-control" placeholder="e.g., Python" value={form.language} onChange={e => set('language', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Difficulty Filter</label>
                  <select className="form-control" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                    <option value="">Any</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label>Instructions / Description</label>
                <textarea className="form-control" rows={2} placeholder="Briefly describe the scope and rules..." value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
              </div>

              {/* Row 2 — Schedule */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Start Time *</label>
                  <input type="datetime-local" className="form-control" required value={form.start_time} onChange={e => set('start_time', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>End Time *</label>
                  <input type="datetime-local" className="form-control" required value={form.end_time} onChange={e => set('end_time', e.target.value)} />
                </div>
              </div>

              {/* Row 3 — Numbers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div className="form-group">
                  <label>Duration (mins)</label>
                  <input type="number" className="form-control" required min={5} value={form.duration_mins} onChange={e => set('duration_mins', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>No. of Questions</label>
                  <input type="number" className="form-control" required min={1} value={form.num_questions} onChange={e => set('num_questions', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Pass Mark</label>
                  <input type="number" className="form-control" required min={0} value={form.pass_marks} onChange={e => set('pass_marks', e.target.value)} />
                </div>
              </div>

              {/* File Upload */}
              <div className="form-group">
                <label>Import Questions (CSV / Excel — Optional)</label>
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                  border: '2px dashed var(--border)', borderRadius: 10, cursor: 'pointer',
                  transition: 'all 0.15s', background: 'var(--bg-input)'
                }}>
                  <Upload size={16} color="var(--text-muted)" />
                  <span style={{ fontSize: 13, color: importFile ? 'var(--text)' : 'var(--text-muted)', flex: 1 }}>
                    {importFile ? importFile.name : 'Click to upload CSV or Excel file'}
                  </span>
                  {importFile && (
                    <button type="button" onClick={e => { e.preventDefault(); setImportFile(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', display: 'flex' }}>
                      <X size={15} />
                    </button>
                  )}
                  <input type="file" hidden onChange={e => setImportFile(e.target.files[0])} accept=".csv,.xlsx" />
                </label>
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 5 }}>
                  Questions in the file will be added to the bank and auto-linked to this assessment.
                </p>
              </div>

              {/* Draft toggle + Submit */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textTransform: 'none', letterSpacing: 0 }}>
                  <div
                    onClick={() => set('is_draft', !form.is_draft)}
                    style={{
                      width: 40, height: 22, borderRadius: 11, transition: 'all 0.2s', cursor: 'pointer',
                      background: form.is_draft ? 'var(--warning)' : 'var(--success)',
                      position: 'relative', flexShrink: 0
                    }}
                  >
                    <div style={{
                      position: 'absolute', top: 3, left: form.is_draft ? 3 : 19,
                      width: 16, height: 16, borderRadius: '50%', background: 'white', transition: 'left 0.2s'
                    }} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>
                    {form.is_draft ? 'Save as Draft' : 'Publish immediately'}
                  </span>
                </label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Discard</button>
                  <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Processing...' : 'Create Assessment'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assessment Cards */}
      {assessments.length === 0 ? (
        <div className="empty-state card" style={{ padding: '64px 24px' }}>
          <Layers size={48} style={{ opacity: 0.15 }} />
          <div style={{ fontWeight: 700, fontSize: 18 }}>No Assessments Yet</div>
          <p style={{ fontSize: 13 }}>Create your first assessment to get started.</p>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
            <Plus size={14} /> Create Assessment
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {assessments.map(a => {
            const now = new Date();
            const start = new Date(a.start_time);
            const end = new Date(a.end_time);
            const isLive = now >= start && now <= end && a.is_active;

            return (
              <div key={a.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-body" style={{ flex: 1 }}>
                  {/* Badges */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <Layers size={20} />
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {a.is_draft && <span className="badge badge-warning">DRAFT</span>}
                      {isLive && <span className="badge badge-success">● LIVE</span>}
                      {!isLive && !a.is_draft && (
                        <span className={`badge ${a.is_active ? 'badge-primary' : 'badge-secondary'}`}>
                          {a.is_active ? 'PUBLISHED' : 'INACTIVE'}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6, lineHeight: 1.3 }}>{a.title}</h3>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 18, lineHeight: 1.6,
                    overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {a.description || 'Technical assessment for competency evaluation.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <span className="chip"><Clock size={11} /> {a.duration_mins}m</span>
                    <span className="chip"><BookOpen size={11} /> {a.num_questions} Qs</span>
                    <span className="chip"><Calendar size={11} /> {new Date(a.start_time).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Footer */}
                <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                  <button
                    className={`btn flex-1 ${a.is_active ? 'btn-outline' : 'btn-primary'}`}
                    style={{ fontSize: 13 }}
                    onClick={() => toggleMutation.mutate(a.id)}
                    disabled={toggleMutation.isPending}
                  >
                    {a.is_active ? <><Pause size={13} /> Deactivate</> : <><Play size={13} /> Publish</>}
                  </button>
                  <button className="btn btn-outline" title="Reschedule" onClick={() => { setRescheduleId(a.id); setRescheduleStart(a.start_time.slice(0,16)); setRescheduleEnd(a.end_time.slice(0,16)); }} style={{ padding: '9px 12px', marginLeft: '4px' }}>
                    <CalendarIcon size={14} />
                  </button>
                  <button className="btn btn-outline" title="Duplicate" onClick={() => dupMutation.mutate(a.id)} style={{ padding: '9px 12px' }}>
                    <Copy size={14} />
                  </button>
                  <button className="btn btn-danger" title="Delete" style={{ padding: '9px 12px' }}
                    onClick={() => window.confirm('Delete this assessment?') && deleteMutation.mutate(a.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '320px', padding: '24px', background: 'var(--bg)', color: 'var(--text)' }}>
            <div className="card-header" style={{ marginBottom: 12 }}>Reschedule Assessment</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Start Time</label>
              <input type="datetime-local" className="form-control" value={rescheduleStart} onChange={e => setRescheduleStart(e.target.value)} />
              <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>End Time</label>
              <input type="datetime-local" className="form-control" value={rescheduleEnd} onChange={e => setRescheduleEnd(e.target.value)} />
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setRescheduleId(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => {
                  rescheduleMutation.mutate({ id: rescheduleId, start_time: rescheduleStart, end_time: rescheduleEnd });
                }} disabled={rescheduleMutation.isPending}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assessments;
