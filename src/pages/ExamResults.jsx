import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Award, Target, AlertTriangle, CheckCircle, XCircle, Home, BarChart3, BookOpen } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import LoadingSpinner from '../components/LoadingSpinner';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ExamResults = () => {
  const { attemptId } = useParams();

  const { data: results, isLoading, error } = useQuery({
    queryKey: ['exam-results', attemptId],
    queryFn: async () => {
      const res = await api.get(`/student/attempts/${attemptId}/results`);
      return res.data;
    }
  });

  if (isLoading) return <LoadingSpinner message="Analyzing your performance..." />;
  if (error || !results) return (
    <div className="empty-state">
      <AlertTriangle size={40} style={{ color: 'var(--danger)' }} />
      <p style={{ color: 'var(--danger)' }}>Failed to load results. Please try again.</p>
      <Link to="/" className="btn btn-outline btn-sm">Back to Dashboard</Link>
    </div>
  );

  const weakAreas = results.analysis?.filter(a => a.accuracy < 50) || [];
  const strongAreas = results.analysis?.filter(a => a.accuracy >= 80) || [];
  const passed = results.percentage >= 50;

  const chartData = {
    labels: results.analysis?.map(a => a.subject) || [],
    datasets: [{
      label: 'Accuracy (%)',
      data: results.analysis?.map(a => a.accuracy) || [],
      backgroundColor: results.analysis?.map(a =>
        a.accuracy >= 80 ? 'rgba(34,197,94,0.7)' :
        a.accuracy >= 50 ? 'rgba(99,102,241,0.7)' :
        'rgba(244,63,94,0.7)'
      ),
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(13,13,20,0.95)',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#94a3b8',
        bodyColor: '#f1f5f9',
        bodyFont: { weight: '700', size: 14 },
        padding: 12,
        cornerRadius: 10,
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } }, max: 100 }
    }
  };

  return (
    <div className="animate-fade">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Performance Report</h1>
          <p className="page-subtitle">Detailed breakdown of your exam results</p>
        </div>
        <Link to="/" className="btn btn-outline" style={{ gap: 8 }}>
          <Home size={15} /> Back to Dashboard
        </Link>
      </div>

      {/* Score Hero */}
      <div style={{
        borderRadius: 20, padding: '32px 40px', marginBottom: 28,
        background: passed
          ? 'linear-gradient(135deg, #064e3b, #065f46, #047857)'
          : 'linear-gradient(135deg, #4c0519, #881337, #9f1239)',
        border: `1px solid ${passed ? 'rgba(34,197,94,0.3)' : 'rgba(244,63,94,0.3)'}`,
        display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.06 }}>
          <Award size={160} color="white" />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: 'white', fontFamily: 'Space Grotesk', letterSpacing: '-0.04em', lineHeight: 1 }}>
            {results.percentage}%
          </div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Overall Score</div>
        </div>
        <div style={{ width: 1, height: 60, background: 'rgba(255,255,255,0.2)', position: 'relative', zIndex: 1 }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: 'white', fontFamily: 'Space Grotesk' }}>{results.score}</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>Correct out of {results.total_questions}</div>
        </div>
        <div style={{ position: 'absolute', right: 40, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
          <div style={{
            padding: '12px 28px', borderRadius: 40,
            background: passed ? 'rgba(74,222,128,0.2)' : 'rgba(251,113,133,0.2)',
            border: `1px solid ${passed ? 'rgba(74,222,128,0.4)' : 'rgba(251,113,133,0.4)'}`,
            fontSize: 18, fontWeight: 900, color: passed ? '#4ade80' : '#fb7185',
            fontFamily: 'Space Grotesk', letterSpacing: '0.05em'
          }}>
            {passed ? '✓ PASSED' : '✗ FAILED'}
          </div>
        </div>
      </div>

      {/* Analysis Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 28 }}>
        {/* Chart */}
        {results.analysis?.length > 0 && (
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div className="card-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><BarChart3 size={15} color="var(--primary)" /> Subject-wise Accuracy</span>
            </div>
            <div className="card-body" style={{ height: 220 }}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        )}

        {/* Weak Areas */}
        <div className="card">
          <div className="card-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AlertTriangle size={15} color="var(--warning)" /> Needs Improvement</span>
          </div>
          <div className="card-body">
            {weakAreas.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {weakAreas.map(a => (
                  <div key={a.subject}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{a.subject}</span>
                      <span style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 700 }}>{a.accuracy}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${a.accuracy}%`, background: 'linear-gradient(90deg, var(--danger), #fb7185)' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '24px' }}>
                <CheckCircle size={28} style={{ color: 'var(--success)' }} />
                <p style={{ fontSize: 12 }}>No weak areas!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question Review Table */}
      <div className="card">
        <div className="card-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><BookOpen size={15} color="var(--primary)" /> Question Review</span>
          <span className="badge badge-outline">{results.answers?.length} questions</span>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ width: 40 }}>#</th>
              <th>Question</th>
              <th>Topic</th>
              <th>Your Answer</th>
              <th>Correct Answer</th>
              <th style={{ textAlign: 'center' }}>Result</th>
            </tr>
          </thead>
          <tbody>
            {(results.answers || []).map((ans, idx) => (
              <tr key={idx}>
                <td style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: 13 }}>{idx + 1}</td>
                <td style={{ maxWidth: 300 }}>
                  <div style={{ fontWeight: 500, fontSize: 13.5, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {ans.question_text}
                  </div>
                </td>
                <td><span className="badge badge-outline">{ans.topic || 'General'}</span></td>
                <td>
                  {ans.selected ? (
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: ans.is_correct ? 'var(--success)' : 'var(--danger)' }}>Option {ans.selected}</div>
                      {ans.selected_text && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{ans.selected_text}</div>}
                    </div>
                  ) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Not answered</span>}
                </td>
                <td>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--success)' }}>Option {ans.correct}</div>
                  {ans.correct_text && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{ans.correct_text}</div>}
                </td>
                <td style={{ textAlign: 'center' }}>
                  {ans.is_correct
                    ? <CheckCircle size={20} color="var(--success)" />
                    : <XCircle size={20} color="var(--danger)" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExamResults;
