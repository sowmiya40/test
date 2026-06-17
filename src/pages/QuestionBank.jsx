import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import {
  Plus, Trash2, Search, Edit3, X,
  CheckCircle, Upload, FileQuestion, Filter, Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const defaultForm = {
  text: '', option_a: '', option_b: '', option_c: '', option_d: '',
  correct_option: 'A', marks: 1, language: '', topic: '', difficulty: 'Medium', explanation: ''
};

const diffColor = { Easy: 'badge-success', Medium: 'badge-warning', Hard: 'badge-danger' };

const QuestionBank = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState({ language: '', difficulty: '' });
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['questions', filter],
    queryFn: async () => { const r = await api.get('/questions/', { params: filter }); return r.data; }
  });

  const saveMutation = useMutation({
    mutationFn: (d) => editingId ? api.put(`/questions/${editingId}`, d) : api.post('/questions/', d),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions']);
      setShowForm(false); setEditingId(null); setForm(defaultForm);
      toast.success(editingId ? 'Question updated' : 'Question added to bank');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed')
  });

  const bulkMutation = useMutation({
    mutationFn: (file) => { const fd = new FormData(); fd.append('file', file); return api.post('/questions/bulk-upload', fd); },
    onSuccess: (r) => { queryClient.invalidateQueries(['questions']); toast.success(r.data.message); },
    onError: (e) => toast.error(e.response?.data?.message || 'Upload failed')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/questions/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['questions']); toast.success('Question removed'); }
  });

  const openEdit = (q) => {
    setEditingId(q.id);
    setForm({ text: q.text, option_a: q.option_a, option_b: q.option_b, option_c: q.option_c, option_d: q.option_d, correct_option: q.correct_option, marks: q.marks, language: q.language || '', topic: q.topic || '', difficulty: q.difficulty, explanation: q.explanation || '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNew = () => { setEditingId(null); setForm(defaultForm); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const filtered = questions.filter(q =>
    !search || (q.text || '').toLowerCase().includes(search.toLowerCase()) || (q.topic || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileQuestion size={24} color="var(--primary)" /> Question Bank
          </h1>
          <p className="page-subtitle">Manage your MCQ repository — {questions.length} questions total</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Bulk Import
            <input type="file" hidden accept=".csv,.xlsx" onChange={e => e.target.files[0] && bulkMutation.mutate(e.target.files[0])} />
          </label>
          <button className="btn btn-primary" onClick={showForm ? () => setShowForm(false) : openNew}>
            {showForm ? <X size={15} /> : <Plus size={15} />}
            {showForm ? 'Cancel' : 'New Question'}
          </button>
        </div>
      </div>

      {/* Tip */}
      {!showForm && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, marginBottom: 20, fontSize: 12.5, color: 'var(--text-muted)' }}>
          <Info size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
          Supported bulk import formats: <strong style={{ color: 'var(--text)' }}>.csv, .xlsx</strong>.
          Required columns: <strong style={{ color: 'var(--text)' }}>text, option_a, option_b, option_c, option_d, correct_option</strong>
        </div>
      )}

      {/* Form Panel */}
      {showForm && (
        <div className="card mb-5 animate-fade" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
          <div className="card-header">
            <span style={{ fontWeight: 700, fontSize: 15 }}>{editingId ? 'Edit Question' : 'Add New Question'}</span>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 4, borderRadius: 6 }}>
              <X size={16} />
            </button>
          </div>
          <div className="card-body">
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label>Question Text *</label>
                <textarea className="form-control" rows={3} placeholder="Write your question here..." required value={form.text} onChange={e => set('text', e.target.value)} style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {['a', 'b', 'c', 'd'].map(opt => (
                  <div key={opt} className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{
                        width: 20, height: 20, borderRadius: 5, background: form.correct_option === opt.toUpperCase() ? 'var(--success)' : 'rgba(255,255,255,0.06)',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: 'white'
                      }}>{opt.toUpperCase()}</span>
                      Option {opt.toUpperCase()} {form.correct_option === opt.toUpperCase() && <CheckCircle size={11} color="var(--success)" />}
                    </label>
                    <input className="form-control" required placeholder={`Option ${opt.toUpperCase()}`} value={form[`option_${opt}`]} onChange={e => set(`option_${opt}`, e.target.value)} />
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                <div className="form-group">
                  <label>Correct Answer</label>
                  <select className="form-control" value={form.correct_option} onChange={e => set('correct_option', e.target.value)}>
                    {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>Option {o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <input className="form-control" placeholder="e.g. Python" value={form.language} onChange={e => set('language', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select className="form-control" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Marks</label>
                  <input type="number" className="form-control" min={1} value={form.marks} onChange={e => set('marks', e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label>Explanation (Optional)</label>
                <textarea className="form-control" rows={2} placeholder="Why is this the correct answer?" value={form.explanation} onChange={e => set('explanation', e.target.value)} style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Discard</button>
                <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : (editingId ? 'Update Question' : 'Save Question')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" className="form-control" placeholder="Search questions or topics..." style={{ paddingLeft: 34, fontSize: 13 }} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={14} color="var(--text-muted)" />
          <select className="form-control" style={{ width: 150, fontSize: 13 }} value={filter.language} onChange={e => setFilter(f => ({ ...f, language: e.target.value }))}>
            <option value="">All Subjects</option>
            {['Python', 'Java', 'Database', 'Aptitude', 'General'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="form-control" style={{ width: 140, fontSize: 13 }} value={filter.difficulty} onChange={e => setFilter(f => ({ ...f, difficulty: e.target.value }))}>
            <option value="">All Levels</option>
            <option>Easy</option><option>Medium</option><option>Hard</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? (
          <div style={{ padding: 48 }}><LoadingSpinner message="Loading questions..." /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: 40 }}>#</th>
                <th>Question</th>
                <th>Subject</th>
                <th>Level</th>
                <th>Answer</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q, idx) => (
                <tr key={q.id}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: 13 }}>{idx + 1}</td>
                  <td style={{ maxWidth: 400 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {q.text}
                    </div>
                    {q.topic && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, display: 'block' }}>#{q.topic}</span>}
                  </td>
                  <td>
                    <span className="badge badge-primary">{q.language || 'General'}</span>
                  </td>
                  <td>
                    <span className={`badge ${diffColor[q.difficulty] || 'badge-warning'}`}>{q.difficulty || 'Medium'}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 6, background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, color: 'var(--success)' }}>
                        {q.correct_option}
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {q[`option_${q.correct_option?.toLowerCase()}`]}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button className="btn btn-outline btn-sm" title="Edit" onClick={() => openEdit(q)}><Edit3 size={13} /></button>
                      <button className="btn btn-danger btn-sm" title="Delete"
                        onClick={() => window.confirm('Delete this question permanently?') && deleteMutation.mutate(q.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state" style={{ padding: '48px 24px' }}>
                      <FileQuestion size={36} style={{ opacity: 0.2 }} />
                      <p style={{ fontSize: 13 }}>{questions.length === 0 ? 'No questions yet. Add your first one!' : 'No questions match your search.'}</p>
                      {questions.length === 0 && <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={14} /> Add Question</button>}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default QuestionBank;
