import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Trophy, Medal, Award, Crown, TrendingUp } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const rankMeta = [
  { icon: Crown,  color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.1)',   border: 'rgba(56, 189, 248, 0.4)',   label: '1st Place' }, /* Neon Blue */
  { icon: Medal,  color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.1)', border: 'rgba(148, 163, 184, 0.3)', label: '2nd Place' }, /* Silver Blue */
  { icon: Award,  color: '#818cf8', bg: 'rgba(129, 140, 248, 0.1)',  border: 'rgba(129, 140, 248, 0.3)',  label: '3rd Place' }, /* Soft Indigo */
];

const Leaderboard = () => {
  const { data: board = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const res = await api.get('/reports/leaderboard');
      return res.data;
    }
  });

  if (isLoading) return <LoadingSpinner message="Loading rankings..." />;

  const top3 = board.slice(0, 3);
  const rest = board.slice(3);

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trophy size={26} color="#38bdf8" /> Leaderboard
          </h1>
          <p className="page-subtitle">Top performers across all assessments</p>
        </div>
        <span className="badge" style={{ fontSize: 13, padding: '7px 14px', background: 'var(--primary)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}>{board.length} ranked</span>
      </div>

      {board.length === 0 ? (
        <div className="empty-state card" style={{ padding: '64px 24px' }}>
          <Trophy size={48} style={{ opacity: 0.2 }} />
          <div style={{ fontWeight: 700 }}>No rankings yet</div>
          <p style={{ fontSize: 13 }}>Students need to complete assessments to appear here.</p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length >= 2 && (
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32, flexWrap: 'wrap' }}>
              {/* 2nd */}
              {top3[1] && (
                <div className="card" style={{
                  padding: '24px 20px', textAlign: 'center', minWidth: 180,
                  border: `1px solid ${rankMeta[1].border}`, background: rankMeta[1].bg,
                  alignSelf: 'flex-end', flex: '1 1 180px', maxWidth: 220
                }}>
                  <Medal size={32} color={rankMeta[1].color} style={{ margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4 }}>{top3[1].name}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: rankMeta[1].color, fontFamily: 'Space Grotesk' }}>{top3[1].avg_score}%</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>{top3[1].exams_taken} exams</div>
                  <div style={{ fontSize: 11, color: rankMeta[1].color, fontWeight: 700, marginTop: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{rankMeta[1].label}</div>
                </div>
              )}
              {/* 1st */}
              {top3[0] && (
                <div className="card" style={{
                  padding: '32px 24px', textAlign: 'center', minWidth: 200,
                  border: `1px solid ${rankMeta[0].border}`, background: rankMeta[0].bg,
                  flex: '1 1 200px', maxWidth: 260, position: 'relative', overflow: 'hidden'
                }}>
                  <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.06 }}>
                    <Crown size={100} color="#38bdf8" />
                  </div>
                  <Crown size={40} color={rankMeta[0].color} style={{ margin: '0 auto 14px', position: 'relative', zIndex: 1 }} />
                  <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6, position: 'relative', zIndex: 1 }}>{top3[0].name}</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: rankMeta[0].color, fontFamily: 'Space Grotesk', position: 'relative', zIndex: 1 }}>{top3[0].avg_score}%</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, position: 'relative', zIndex: 1 }}>{top3[0].exams_taken} exams</div>
                  <div style={{ fontSize: 11, color: rankMeta[0].color, fontWeight: 700, marginTop: 10, textTransform: 'uppercase', letterSpacing: '0.06em', position: 'relative', zIndex: 1 }}>{rankMeta[0].label}</div>
                </div>
              )}
              {/* 3rd */}
              {top3[2] && (
                <div className="card" style={{
                  padding: '24px 20px', textAlign: 'center', minWidth: 180,
                  border: `1px solid ${rankMeta[2].border}`, background: rankMeta[2].bg,
                  alignSelf: 'flex-end', flex: '1 1 180px', maxWidth: 220
                }}>
                  <Award size={32} color={rankMeta[2].color} style={{ margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4 }}>{top3[2].name}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: rankMeta[2].color, fontFamily: 'Space Grotesk' }}>{top3[2].avg_score}%</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>{top3[2].exams_taken} exams</div>
                  <div style={{ fontSize: 11, color: rankMeta[2].color, fontWeight: 700, marginTop: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{rankMeta[2].label}</div>
                </div>
              )}
            </div>
          )}

          {/* Full Rankings Table */}
          <div className="card">
            <div className="card-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><TrendingUp size={15} color="var(--primary)" /> Full Rankings</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>Rank</th>
                  <th>Student</th>
                  <th>Average Score</th>
                  <th>Exams Taken</th>
                </tr>
              </thead>
              <tbody>
                {board.map((student, index) => {
                  const meta = rankMeta[index];
                  return (
                    <tr key={student.id}>
                      <td>
                        {meta ? (
                          <meta.icon size={18} color={meta.color} />
                        ) : (
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 14 }}>#{index + 1}</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: 9,
                            background: meta ? meta.bg : 'var(--primary-light)',
                            border: `1px solid ${meta ? meta.border : 'rgba(99,102,241,0.2)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 14, color: meta ? meta.color : '#a5b4fc',
                            fontFamily: 'Space Grotesk'
                          }}>
                            {student.name?.[0]?.toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{student.name}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontWeight: 800, fontSize: 16, color: meta ? meta.color : 'var(--text)', fontFamily: 'Space Grotesk' }}>
                            {student.avg_score}%
                          </span>
                          <div className="progress-bar" style={{ width: 80 }}>
                            <div className="progress-fill" style={{
                              width: `${student.avg_score}%`,
                              background: meta
                                ? `linear-gradient(90deg, ${meta.color}, ${meta.color}aa)`
                                : 'linear-gradient(90deg, var(--primary), var(--secondary))'
                            }} />
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{student.exams_taken} exams</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
