import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import {
  Calendar, ClipboardList, CheckCircle, Clock,
  ChevronRight, AlertCircle, Target, Activity,
  Zap, ArrowRight, Lock
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: async () => {
      const res = await api.get('/student/dashboard');
      return res.data;
    }
  });

  const handleStartExam = async (assessmentId, isLocked) => {
    if (isLocked) {
      toast.error('Assessment is locked — wait for the scheduled start time.', { icon: '🔒' });
      return;
    }
    try {
      const res = await api.post(`/student/assessments/${assessmentId}/take`);
      if (res.data?.id) navigate(`/exam/${res.data.id}`);
      else toast.error('Unable to start exam. Please try again.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start exam.');
    }
  };

  const pastAttempts = data?.past_attempts || [];
  const avgScore = pastAttempts.length > 0
    ? Math.round(pastAttempts.reduce((acc, c) => acc + (c.percentage || 0), 0) / pastAttempts.length)
    : 0;

  if (isLoading) return (
    <div className="empty-state animate-pulse">
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--primary)', borderTopColor: 'transparent' }} className="animate-spin" />
      <p>Loading your dashboard...</p>
    </div>
  );
  if (error) return (
    <div className="empty-state">
      <AlertCircle size={40} style={{ color: 'var(--danger)' }} />
      <p style={{ color: 'var(--danger)' }}>Failed to load. Check your connection.</p>
      <button className="btn btn-outline btn-sm" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <div className="animate-fade">
      {/* Header */}
      <div className="hero-banner mb-6">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: 6 }}>Student Console</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Track assessments and monitor your progress</p>
          </div>
          <div style={{ display: 'flex', gap: 24, background: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: '14px 24px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: 'white', fontFamily: 'Space Grotesk' }}>{pastAttempts.length}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Completed</div>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.2)' }} />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: avgScore >= 50 ? '#4ade80' : '#fb7185', fontFamily: 'Space Grotesk' }}>{avgScore}%</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Avg Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Assessments */}
      <div className="mb-6">
        <div className="page-header" style={{ marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={18} color="var(--primary)" /> Active Assessments
            </h2>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {data?.available_assessments?.length > 0 ? data.available_assessments.map(a => {
            const now = new Date();
            const start = new Date(a.start_time);
            const end = new Date(a.end_time);
            const isLocked = now < start;
            const isExpired = now > end;

            return (
              <div key={a.id} className="card card-hover" style={{ opacity: isExpired ? 0.55 : 1, display: 'flex', flexDirection: 'column' }}>
                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 12,
                      background: isLocked ? 'rgba(255,255,255,0.05)' : 'var(--primary-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isLocked ? 'var(--text-muted)' : 'var(--primary)'
                    }}>
                      {isLocked ? <Lock size={18} /> : <ClipboardList size={18} />}
                    </div>
                    <span className={`badge ${isLocked ? 'badge-secondary' : isExpired ? 'badge-danger' : 'badge-success'}`}>
                      {isLocked ? 'UPCOMING' : isExpired ? 'ENDED' : '● LIVE'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, lineHeight: 1.3 }}>{a.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, flex: 1, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {a.description || 'Comprehensive technical evaluation.'}
                  </p>

                  {/* Meta chips */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                    <span className="chip"><Clock size={11} /> {a.duration_mins}m</span>
                    <span className="chip"><Target size={11} /> {a.num_questions} Qs</span>
                    <span className="chip"><Calendar size={11} /> {start.toLocaleDateString()}</span>
                  </div>

                  <button
                    className={`btn w-100 ${isLocked ? 'btn-outline' : 'btn-primary'}`}
                    style={{ padding: '11px' }}
                    disabled={isExpired}
                    onClick={() => handleStartExam(a.id, isLocked)}
                  >
                    {isLocked ? 'Locked' : isExpired ? 'Ended' : <>Start Assessment <ChevronRight size={15} /></>}
                  </button>
                </div>
              </div>
            );
          }) : (
            <div className="empty-state card" style={{ gridColumn: '1/-1', padding: '48px 24px' }}>
              <AlertCircle size={40} style={{ opacity: 0.3 }} />
              <div style={{ fontWeight: 700, fontSize: 16 }}>No Assessments Available</div>
              <p style={{ fontSize: 13, maxWidth: 320 }}>No assessments have been scheduled for your profile yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Past Attempts */}
      <div>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={18} color="var(--text-muted)" /> Recent Performance
          </h2>
        </div>

        <div className="card">
          {data?.past_attempts?.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Date</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Review</th>
                </tr>
              </thead>
              <tbody>
                {data.past_attempts.map(attempt => (
                  <tr key={attempt.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{attempt.assessment_title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ID #{attempt.id}</div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(attempt.started_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontWeight: 800, fontSize: 15, color: attempt.percentage >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                          {attempt.percentage}%
                        </span>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className="progress-fill" style={{
                            width: `${attempt.percentage}%`,
                            background: attempt.percentage >= 50
                              ? 'linear-gradient(90deg, var(--success), #4ade80)'
                              : 'linear-gradient(90deg, var(--danger), #fb7185)'
                          }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${attempt.status === 'submitted' ? 'badge-success' : 'badge-warning'}`}>
                        {attempt.status === 'submitted' ? '✓ SUBMITTED' : attempt.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/results/${attempt.id}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex' }}>
                        View Report <ArrowRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state" style={{ padding: '48px 24px' }}>
              <CheckCircle size={36} style={{ opacity: 0.3 }} />
              <p style={{ fontSize: 14 }}>Start your first assessment to see results here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
