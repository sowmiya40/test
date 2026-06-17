import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';

const Exam = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);

  // ── Load Exam Data ────────────────────────────────────────────────────────
  const { data, isLoading, error } = useQuery({
    queryKey: ['attempt', attemptId],
    queryFn: async () => {
      const res = await api.get(`/assessments/attempt/${attemptId}`);
      return res.data;
    },
    onSuccess: (data) => {
      setAnswers(data.answers || {});
      // Calculate remaining time
      const start = new Date(data.started_at);
      const duration = data.assessment.duration_mins * 60;
      const elapsed = Math.floor((new Date() - start) / 1000);
      setTimeLeft(Math.max(0, duration - elapsed));
    }
  });

  // ── Timer Logic ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!data) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, !!data]);

  // ── Anti-Cheat Hooks ──────────────────────────────────────────────────────
  const logMutation = useMutation({
    mutationFn: (details) => api.post('/assessments/log-event', { 
      attempt_id: attemptId, 
      event_type: details.type, 
      details: details.msg 
    })
  });

  const logEvent = useCallback((type, msg = '') => {
    logMutation.mutate({ type, msg });
  }, [attemptId]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) logEvent('tab_switch', 'Student switched tab');
    };
    const handleBlur = () => logEvent('focus_loss', 'Window lost focus');
    
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('contextmenu', e => e.preventDefault());

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [logEvent]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const saveMutation = useMutation({
    mutationFn: (payload) => api.post('/assessments/save-answer', payload),
  });

  const submitMutation = useMutation({
    mutationFn: () => api.post('/assessments/submit', { attempt_id: attemptId }),
    onSuccess: () => {
      queryClient.invalidateQueries(['dashboard']);
      navigate(`/result/${attemptId}`);
    },
    onError: () => alert('Submission failed. Please check your connection.')
  });

  const selectOption = (qid, option) => {
    setAnswers(prev => ({ ...prev, [qid]: option }));
    saveMutation.mutate({ 
      attempt_id: attemptId, 
      question_id: qid, 
      selected_option: option 
    });
  };

  const handleSubmit = (isAuto = false) => {
    if (!isAuto && !window.confirm('Are you sure you want to submit?')) return;
    submitMutation.mutate();
  };

  if (isLoading) return <div className="auth-wrapper">Loading exam environment...</div>;
  if (error || !data) return <div className="auth-wrapper">Error loading exam.</div>;

  const currentQ = data.questions[currentIdx];
  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="layout-wrapper" style={{ height: '100vh', overflow: 'hidden' }}>
      {/* Question Main Panel */}
      <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div className="mb-4">
          <span className="badge badge-primary">Question {currentIdx + 1} of {data.questions.length}</span>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginTop: '12px', lineHeight: '1.6' }}>
            {currentQ.text}
          </h2>
        </div>

        <div style={{ display: 'grid', gap: '16px', flex: 1 }}>
          {['A', 'B', 'C', 'D'].map(key => {
            const optText = currentQ[`option_${key.toLowerCase()}`];
            const isSelected = answers[currentQ.id] === key;
            return (
              <label 
                key={key} 
                onClick={() => selectOption(currentQ.id, key)}
                style={{
                  padding: '20px', borderRadius: '12px', background: isSelected ? 'rgba(108,99,255,0.1)' : 'var(--input-bg)',
                  border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--card-border)'}`,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', transition: 'all 0.2s'
                }}
              >
                <div style={{ 
                  width: '32px', height: '32px', borderRadius: '8px', 
                  background: isSelected ? 'var(--primary)' : 'var(--card-border)',
                  display: 'flex', alignItems: 'center', justifyCenter: 'center', fontWeight: '800', fontSize: '13px'
                }}>
                  {key}
                </div>
                <div style={{ fontSize: '15px' }}>{optText}</div>
              </label>
            );
          })}
        </div>

        <div className="d-flex justify-between mt-4 pt-4" style={{ borderTop: '1px solid var(--card-border)' }}>
          <button 
            className="btn btn-outline" 
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(currentIdx - 1)}
          >
            <ChevronLeft size={18} /> Previous
          </button>
          
          {currentIdx === data.questions.length - 1 ? (
            <button className="btn btn-primary" onClick={() => handleSubmit()} disabled={submitMutation.isPending}>
              <CheckCircle2 size={18} /> {submitMutation.isPending ? 'Submitting...' : 'Finish Exam'}
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => setCurrentIdx(currentIdx + 1)}>
              Next <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Sidebar Navigation */}
      <div style={{ width: '320px', background: 'var(--sidebar-bg)', borderLeft: '1px solid var(--card-border)', padding: '32px' }}>
        <div className="card card-body" style={{ background: timeLeft < 300 ? 'rgba(234,84,85,0.1)' : 'rgba(108,99,255,0.1)', textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>TIME REMAINING</div>
          <div style={{ fontSize: '32px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Clock size={28} /> {formatTime(timeLeft)}
          </div>
        </div>

        <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '1px' }}>QUESTIONS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
          {data.questions.map((q, i) => (
            <div 
              key={q.id}
              onClick={() => setCurrentIdx(i)}
              style={{
                height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                background: currentIdx === i ? 'var(--primary)' : (answers[q.id] ? 'var(--success)' : 'transparent'),
                border: `1px solid ${currentIdx === i ? 'var(--primary)' : 'var(--card-border)'}`,
                color: (currentIdx === i || answers[q.id]) ? '#fff' : 'var(--text-muted)'
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>

        <div className="alert alert-warning mt-4" style={{ fontSize: '12px', background: 'rgba(245,166,35,0.05)', border: '1px solid var(--warning)', padding: '12px', borderRadius: '8px' }}>
          <AlertTriangle size={16} style={{ marginBottom: '4px' }} />
          <strong>Proctoring Active:</strong> Your activity is being monitored. Do not switch tabs or leave the window.
        </div>
      </div>
    </div>
  );
};

export default Exam;
