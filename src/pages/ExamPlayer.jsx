import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import { Clock, ShieldAlert, ChevronLeft, ChevronRight, Send, CheckCircle, Circle } from 'lucide-react';
import toast from 'react-hot-toast';

const ExamPlayer = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [answers, setAnswers] = useState({});
  const [tabSwitchCount, setTabSwitchCount] = useState(
    () => parseInt(sessionStorage.getItem(`tabSwitch_${attemptId}`)) || 0
  );

  useEffect(() => {
    if (!attemptId || attemptId === 'undefined') {
      toast.error('Invalid session. Returning to dashboard.');
      navigate('/');
    }
  }, [attemptId, navigate]);

  const { data: examData, isLoading } = useQuery({
    queryKey: ['exam-attempt', attemptId],
    queryFn: async () => { const res = await api.get(`/assessments/attempt/${attemptId}`); return res.data; },
    refetchOnWindowFocus: false,
    enabled: !!attemptId && attemptId !== 'undefined'
  });

  const { data: questions, isLoading: isLoadingQ } = useQuery({
    queryKey: ['exam-questions', attemptId],
    queryFn: async () => { const res = await api.get(`/assessments/attempt/${attemptId}/questions`); return res.data; },
    enabled: !!examData,
    refetchOnWindowFocus: false
  });

  const handleSubmit = useCallback(async (isAuto = false, reason = null) => {
    try {
      await api.post(`/student/attempts/${attemptId}/submit`);
      toast.success(reason || (isAuto ? 'Time expired — exam auto-submitted.' : 'Exam submitted successfully!'));
      sessionStorage.removeItem(`tabSwitch_${attemptId}`);
      navigate(`/results/${attemptId}`);
    } catch {
      toast.error('Submission failed. Please contact admin.');
    }
  }, [attemptId, navigate]);

  // Timer
  useEffect(() => {
    if (examData?.started_at && examData?.assessment?.duration_mins) {
      const startedAtStr = examData.started_at.endsWith('Z') ? examData.started_at : `${examData.started_at}Z`;
      const end = new Date(startedAtStr).getTime() + examData.assessment.duration_mins * 60000;
      const interval = setInterval(() => {
        const diff = Math.max(0, end - Date.now());
        setTimeLeft(Math.floor(diff / 1000));
        if (diff <= 0) { clearInterval(interval); handleSubmit(true); }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [examData, handleSubmit]);

  // Security
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitchCount(prev => {
          const n = prev + 1;
          sessionStorage.setItem(`tabSwitch_${attemptId}`, n);
          api.post(`/student/attempts/${attemptId}/log-event`, { event_type: 'tab-switch', details: `Switch #${n}` });
          if (n >= 3) { toast.error('Malpractice detected. Auto-submitting...', { duration: 5000 }); handleSubmit(true, 'Auto-submitted: malpractice detected.'); }
          else toast.error(`Tab switch warning (${n}/3). One more will auto-submit.`, { icon: '🛡️' });
          return n;
        });
      }
    };
    const handleKey = e => {
      if ((e.ctrlKey || e.metaKey) && ['c','v','p','s','u'].includes(e.key.toLowerCase())) { e.preventDefault(); toast.error('Shortcuts disabled during exam.'); }
      if (e.key === 'F12') e.preventDefault();
    };
    const noCtx = e => e.preventDefault();
    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('keydown', handleKey);
    document.addEventListener('contextmenu', noCtx);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('contextmenu', noCtx);
    };
  }, [attemptId, handleSubmit]);

  const saveMutation = useMutation({
    mutationFn: ({ qId, option }) => api.post(`/student/attempts/${attemptId}/save-answer`, { question_id: qId, selected_option: option })
  });

  const handleOptionSelect = (qId, option) => {
    setAnswers(prev => ({ ...prev, [qId]: option }));
    saveMutation.mutate({ qId, option });
  };

  const formatTime = (s) => {
    if (s === null || isNaN(s)) return '--:--';
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  if (isLoading || isLoadingQ) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', flexDirection: 'column', gap: 16 }}>
      <div className="animate-spin" style={{ width: 44, height: 44, border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 600 }}>Entering Secure Exam Environment...</p>
    </div>
  );

  const currentQ = questions?.[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const totalQ = questions?.length || 0;
  const isUrgent = timeLeft !== null && timeLeft < 300;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(13,13,20,0.95)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(244,63,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={18} color="var(--danger)" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{examData?.assessment?.title}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Secure · Anti-Malpractice Active</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10, border: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>{answeredCount}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>/ {totalQ}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>answered</span>
          </div>

          {/* Timer */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px', borderRadius: 10,
            background: isUrgent ? 'rgba(244,63,94,0.12)' : 'rgba(99,102,241,0.12)',
            border: `1px solid ${isUrgent ? 'rgba(244,63,94,0.3)' : 'rgba(99,102,241,0.3)'}`,
            fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 18,
            color: isUrgent ? 'var(--danger)' : '#a5b4fc',
            letterSpacing: '-0.02em'
          }}>
            <Clock size={16} />
            {formatTime(timeLeft)}
          </div>

          <button className="btn btn-primary" style={{ padding: '9px 18px', fontSize: 13 }} onClick={() => handleSubmit(false)}>
            Submit <Send size={14} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '260px 1fr', maxWidth: 1280, margin: '0 auto', width: '100%', padding: '24px 32px', gap: 24 }}>
        {/* Left: Navigator */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 88 }}>
            <div className="card-header" style={{ fontSize: 12, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Navigator
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 20 }}>
                {questions?.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      style={{
                        height: 36, width: '100%', borderRadius: 8,
                        border: isCurrent ? '2px solid var(--primary)' : `1px solid ${isAnswered ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`,
                        background: isCurrent ? 'var(--primary-light)' : isAnswered ? 'var(--success-light)' : 'transparent',
                        color: isCurrent ? '#a5b4fc' : isAnswered ? '#4ade80' : 'var(--text-muted)',
                        fontWeight: isCurrent ? 800 : 600, fontSize: 13,
                        cursor: 'pointer', transition: 'all 0.15s'
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { color: 'var(--primary)', label: 'Current' },
                  { color: 'var(--success)', label: 'Answered' },
                  { color: 'var(--text-muted)', label: 'Unanswered' },
                ].map(({ color, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: color, opacity: 0.7 }} />
                    {label}
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', marginTop: 16, paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ background: 'var(--success-light)', padding: '10px', borderRadius: 10, textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--success)', fontFamily: 'Space Grotesk' }}>{answeredCount}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Done</div>
                </div>
                <div style={{ background: 'var(--danger-light)', padding: '10px', borderRadius: 10, textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--danger)', fontFamily: 'Space Grotesk' }}>{totalQ - answeredCount}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Left</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Question */}
        <div className="card" style={{ height: 'fit-content' }}>
          <div className="card-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge badge-primary">Q {currentIdx + 1} / {totalQ}</span>
            </span>
            <span className="badge badge-outline">{currentQ?.marks || 1} Mark{currentQ?.marks > 1 ? 's' : ''}</span>
          </div>

          <div className="card-body">
            <h2 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.6, marginBottom: 32, color: 'var(--text)' }}>
              {currentQ?.text}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 36 }}>
              {['A', 'B', 'C', 'D'].map(opt => {
                const text = currentQ?.[`option_${opt.toLowerCase()}`];
                const isSelected = answers[currentQ?.id] === opt;
                return (
                  <label
                    key={opt}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px',
                      borderRadius: 12, cursor: 'pointer', transition: 'all 0.15s',
                      border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                      background: isSelected ? 'var(--primary-light)' : 'transparent',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <input type="radio" name="answer" style={{ display: 'none' }} checked={isSelected} onChange={() => handleOptionSelect(currentQ.id, opt)} />
                    <div style={{
                      width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                      background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${isSelected ? 'transparent' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: 13, color: isSelected ? 'white' : 'var(--text-muted)',
                      transition: 'all 0.15s', fontFamily: 'Space Grotesk'
                    }}>
                      {opt}
                    </div>
                    <span style={{ fontWeight: isSelected ? 600 : 400, fontSize: 15, color: isSelected ? 'var(--text)' : 'var(--text-muted)', lineHeight: 1.5, flex: 1 }}>
                      {text}
                    </span>
                    {isSelected && <CheckCircle size={18} color="var(--primary)" style={{ flexShrink: 0 }} />}
                  </label>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 20, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" disabled={currentIdx === 0} onClick={() => setCurrentIdx(p => p - 1)}>
                <ChevronLeft size={16} /> Previous
              </button>
              {currentIdx === totalQ - 1 ? (
                <button className="btn btn-primary" style={{ background: 'linear-gradient(135deg, var(--success), #4ade80)', boxShadow: '0 4px 16px -4px rgba(34,197,94,0.4)' }} onClick={() => handleSubmit(false)}>
                  Submit Final Answers <Send size={16} />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={() => setCurrentIdx(p => p + 1)}>
                  Next <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamPlayer;
