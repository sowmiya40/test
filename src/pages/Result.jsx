import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Trophy, XCircle, CheckCircle2, ChevronLeft } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Result = () => {
  const { attemptId } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['result', attemptId],
    queryFn: async () => {
      const res = await api.get(`/student/result/${attemptId}`);
      return res.data;
    }
  });

  if (isLoading) return <LoadingSpinner message="Retrieving your results..." />;
  if (!data) return <div className="p-4">Result not found.</div>;

  const { attempt, assessment, answers } = data;
  const passed = attempt.score >= assessment.pass_marks;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="card mb-4" style={{ 
        textAlign: 'center', padding: '40px', 
        background: passed ? 'rgba(40,199,111,0.05)' : 'rgba(234,84,85,0.05)',
        border: `1px solid ${passed ? 'var(--success)' : 'var(--danger)'}`
      }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>{passed ? '🎉' : '😔'}</div>
        <h1 style={{ color: passed ? 'var(--success)' : 'var(--danger)', fontSize: '32px', fontWeight: '800' }}>
          {passed ? 'PASSED!' : 'FAILED'}
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{assessment.title}</p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', marginTop: '32px' }}>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800' }}>{attempt.score}/{attempt.total_marks}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>SCORE</div>
          </div>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800' }}>{attempt.percentage}%</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>PERCENTAGE</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Answer Review</div>
        <div className="card-body">
          {answers.map((ans, idx) => (
            <div key={idx} style={{ padding: '20px', borderBottom: idx !== answers.length - 1 ? '1px solid var(--card-border)' : 'none' }}>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <span className={`badge ${ans.is_correct ? 'badge-success' : 'badge-danger'}`}>Q{idx + 1}</span>
                <div style={{ fontWeight: '600' }}>{ans.question_text}</div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', paddingLeft: '32px' }}>
                {['A', 'B', 'C', 'D'].map(key => {
                  const isCorrect = key === ans.correct_option;
                  const isSelected = key === ans.selected_option;
                  return (
                    <div 
                      key={key}
                      style={{
                        padding: '12px 16px', borderRadius: '8px', fontSize: '13px',
                        background: isCorrect ? 'rgba(40,199,111,0.1)' : (isSelected ? 'rgba(234,84,85,0.1)' : 'var(--input-bg)'),
                        border: `1px solid ${isCorrect ? 'var(--success)' : (isSelected ? 'var(--danger)' : 'var(--card-border)')}`,
                        display: 'flex', alignItems: 'center', gap: '8px'
                      }}
                    >
                      <span style={{ fontWeight: '800' }}>{key}.</span> {ans[`option_${key.toLowerCase()}`]}
                      {isCorrect && <CheckCircle2 size={16} style={{ marginLeft: 'auto', color: 'var(--success)' }} />}
                      {isSelected && !isCorrect && <XCircle size={16} style={{ marginLeft: 'auto', color: 'var(--danger)' }} />}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Link to="/" className="btn btn-outline">
          <ChevronLeft size={18} /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Result;
