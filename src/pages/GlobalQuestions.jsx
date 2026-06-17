import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Search, FileQuestion, Hash, User, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const difficultyBadge = (d) => {
  if (d === 'Easy')   return 'badge-success';
  if (d === 'Hard')   return 'badge-danger';
  return 'badge-warning';
};

const GlobalQuestions = () => {
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState('all');

  const { data: questions = [], isLoading, error } = useQuery({
    queryKey: ['admin-global-questions'],
    queryFn: async () => {
      const res = await api.get('/admin/questions');
      return res.data;
    }
  });

  const filtered = questions.filter(q => {
    const matchSearch = (q.text || '').toLowerCase().includes(search.toLowerCase()) ||
                        (q.creator_name || '').toLowerCase().includes(search.toLowerCase()) ||
                        (q.topic || '').toLowerCase().includes(search.toLowerCase());
    const matchDiff = diffFilter === 'all' || (q.difficulty || 'Medium') === diffFilter;
    return matchSearch && matchDiff;
  });

  const counts = {
    all: questions.length,
    Easy: questions.filter(q => q.difficulty === 'Easy').length,
    Medium: questions.filter(q => !q.difficulty || q.difficulty === 'Medium').length,
    Hard: questions.filter(q => q.difficulty === 'Hard').length,
  };

  if (isLoading) return <LoadingSpinner message="Loading question bank..." />;
  if (error) return (
    <div className="empty-state">
      <AlertCircle size={40} style={{ color: 'var(--danger)' }} />
      <p style={{ color: 'var(--danger)' }}>Failed to load question bank.</p>
    </div>
  );

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileQuestion size={24} color="var(--primary)" /> Global Question Bank
          </h1>
          <p className="page-subtitle">Audit all questions created across the system</p>
        </div>
        <span className="badge" style={{ 
          fontSize: 13, 
          padding: '8px 16px', 
          background: 'linear-gradient(135deg, #6366f1, #ec4899)', 
          color: 'white', 
          boxShadow: '0 4px 14px rgba(236, 72, 153, 0.4)',
          border: 'none',
          fontWeight: 700,
          letterSpacing: '0.02em'
        }}>
          {questions.length} Total Questions
        </span>
      </div>

      {/* Difficulty Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[['all', 'All'], ['Easy', 'Easy'], ['Medium', 'Medium'], ['Hard', 'Hard']].map(([val, lbl]) => (
          <button
            key={val}
            onClick={() => setDiffFilter(val)}
            style={{
              padding: '7px 16px', borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s',
              border: `1px solid ${diffFilter === val ? 'var(--primary)' : 'var(--border)'}`,
              background: diffFilter === val ? 'var(--primary-light)' : 'transparent',
              color: diffFilter === val ? '#a5b4fc' : 'var(--text-muted)',
              fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            {lbl}
            <span style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, padding: '1px 6px', fontSize: 11, fontWeight: 700 }}>
              {counts[val]}
            </span>
          </button>
        ))}
      </div>

      <div className="card">
        {/* Search */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ position: 'relative', maxWidth: 420 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search by question text, topic or creator..."
              className="form-control"
              style={{ paddingLeft: 36, fontSize: 13 }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Question</th>
              <th>Topic</th>
              <th>Difficulty</th>
              <th>Created By</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((q, idx) => (
              <tr key={q.id}>
                <td style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 700, width: 44 }}>{idx + 1}</td>
                <td style={{ maxWidth: 360 }}>
                  <div style={{
                    fontWeight: 600, fontSize: 13.5, lineHeight: 1.5,
                    overflow: 'hidden', display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                  }}>
                    {q.text}
                  </div>
                  <div style={{ marginTop: 5, display: 'flex', gap: 6 }}>
                    <span className="badge badge-outline" style={{ fontSize: 10 }}>{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                    {q.language && <span className="badge badge-info" style={{ fontSize: 10 }}>{q.language}</span>}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Hash size={12} color="var(--text-muted)" />
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{q.topic || 'General'}</span>
                  </div>
                </td>
                <td>
                  <span className={`badge ${difficultyBadge(q.difficulty)}`}>
                    {q.difficulty || 'Medium'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 8,
                      background: 'var(--primary-light)', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontWeight: 700, fontSize: 13,
                      color: '#a5b4fc', fontFamily: 'Space Grotesk'
                    }}>
                      {(q.creator_name || 'U')[0].toUpperCase()}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{q.creator_name || 'Unknown'}</span>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="empty-state" style={{ padding: '48px 24px' }}>
                    <FileQuestion size={36} style={{ opacity: 0.2 }} />
                    <p style={{ fontSize: 13 }}>No questions found matching your search.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GlobalQuestions;
