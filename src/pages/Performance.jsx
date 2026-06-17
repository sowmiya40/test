import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Area, AreaChart
} from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';
import { TrendingUp, Award, BookOpen, BarChart3, AlertCircle } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 16, fontWeight: 800, color: '#a5b4fc' }}>{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

const Performance = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['performance'],
    queryFn: async () => {
      const res = await api.get('/student/performance');
      return res.data;
    }
  });

  if (isLoading) return <LoadingSpinner message="Calculating your progress..." />;
  if (error) return (
    <div className="empty-state">
      <AlertCircle size={40} style={{ color: 'var(--danger)' }} />
      <p style={{ color: 'var(--danger)' }}>Failed to load performance data.</p>
    </div>
  );

  const chartData = (data?.history || []).map(at => ({
    date: at.submitted_at
      ? new Date(at.submitted_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      : new Date(at.started_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    score: at.percentage,
    name: at.assessment_title
  })).reverse();

  const passed = (data?.history || []).filter(a => a.percentage >= 50).length;
  const passRate = data?.exams_taken > 0 ? Math.round((passed / data.exams_taken) * 100) : 0;
  const best = data?.history?.length > 0 ? Math.max(...data.history.map(a => a.percentage)) : 0;

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Performance</h1>
          <p className="page-subtitle">Detailed analytics of your assessment history</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { icon: BarChart3, value: `${data?.avg_score || 0}%`, label: 'Average Score', color: '#a5b4fc', bg: 'var(--primary-light)' },
          { icon: BookOpen,  value: data?.exams_taken || 0, label: 'Exams Taken', color: '#4ade80', bg: 'var(--success-light)' },
          { icon: Award,     value: `${best}%`, label: 'Best Score', color: '#fbbf24', bg: 'var(--warning-light)' },
          { icon: TrendingUp,value: `${passRate}%`, label: 'Pass Rate', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 ? (
        <div className="card mb-5">
          <div className="card-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={15} color="var(--primary)" /> Score Trend
            </span>
            <span className="badge badge-primary">{chartData.length} attempts</span>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tick={{ fill: 'var(--text-muted)' }} />
                <YAxis stroke="var(--text-muted)" fontSize={11} unit="%" tick={{ fill: 'var(--text-muted)' }} domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 5, fill: '#6366f1', strokeWidth: 2, stroke: '#0a0a0f' }} activeDot={{ r: 7 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card mb-5">
          <div className="empty-state" style={{ padding: '64px 24px' }}>
            <TrendingUp size={40} style={{ opacity: 0.25 }} />
            <div style={{ fontWeight: 700 }}>No Data Yet</div>
            <p style={{ fontSize: 13, maxWidth: 280 }}>Complete your first assessment to see your score trend here.</p>
          </div>
        </div>
      )}

      {/* History Table */}
      {(data?.history || []).length > 0 && (
        <div className="card">
          <div className="card-header">
            <span>Assessment History</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Date</th>
                <th>Score</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {data.history.map(a => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600 }}>{a.assessment_title}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {new Date(a.submitted_at || a.started_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontWeight: 800, color: a.percentage >= 50 ? 'var(--success)' : 'var(--danger)' }}>{a.percentage}%</span>
                      <div className="progress-bar" style={{ width: 70 }}>
                        <div className="progress-fill" style={{
                          width: `${a.percentage}%`,
                          background: a.percentage >= 50
                            ? 'linear-gradient(90deg, var(--success), #4ade80)'
                            : 'linear-gradient(90deg, var(--danger), #fb7185)'
                        }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${a.percentage >= 50 ? 'badge-success' : 'badge-danger'}`}>
                      {a.percentage >= 50 ? 'PASSED' : 'FAILED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Performance;
