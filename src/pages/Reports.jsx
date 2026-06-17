import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { 
  FileDown, 
  Users, 
  TrendingUp, 
  Award, 
  Clock, 
  Search, 
  BarChart3, 
  PieChart,
  Brain,
  Zap,
  Target,
  ArrowRight
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Reports = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [downloadingExcel, setDownloadingExcel] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const { data: reports, isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: async () => {
      const res = await api.get('/admin/users');
      const assessmentsRes = await api.get('/admin/assessments');
      return { users: res.data, assessments: assessmentsRes.data };
    }
  });

  const downloadExcel = async () => {
    setDownloadingExcel(true);
    const toastId = toast.loading('Generating Excel report...');
    try {
      const response = await api.get('/admin/reports/export/excel', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Assessment_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Excel report downloaded successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to generate Excel report.', { id: toastId });
      console.error(err);
    } finally {
      setDownloadingExcel(false);
    }
  };

  const downloadPDF = async (reportType) => {
    setDownloadingPdf(true);
    const toastId = toast.loading(`Generating ${reportType} PDF report...`);
    try {
      const response = await api.get(`/admin/reports/export/pdf?type=${reportType}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportType}_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF report downloaded successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to generate PDF report.', { id: toastId });
      console.error(err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const performanceData = {
    labels: ['Java', 'Database', 'Aptitude', 'Python', 'Networking'],
    datasets: [{
      label: 'Avg Score (%)',
      data: [82, 75, 88, 68, 80],
      backgroundColor: [
        'rgba(99, 102, 241, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(139, 92, 246, 0.8)'
      ],
      borderRadius: 8,
    }]
  };

  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Participations',
      data: [45, 52, 38, 65, 48, 20, 15],
      borderColor: 'var(--primary)',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
    }]
  };

  if (isLoading) return <div className="p-4">Generating system-wide performance matrix...</div>;

  return (
    <div className="animate-fade">
      {/* Header */}
      <div className="d-flex justify-between align-end mb-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '900' }}>Intelligence & Reports</h1>
          <p style={{ color: 'var(--text-muted)' }}>Deep-dive into student performance metrics and subject mastery.</p>
        </div>
        <div className="d-flex gap-2 align-center">
          <button className="btn btn-outline d-flex align-center gap-2" onClick={downloadExcel} disabled={downloadingExcel}>
            <FileDown size={18} /> {downloadingExcel ? 'Generating...' : 'Excel Report'}
          </button>
          <div style={{ position: 'relative' }}>
            <select
              className="form-control"
              style={{ appearance: 'none', paddingRight: '32px', cursor: 'pointer', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: '600' }}
              onChange={(e) => {
                if (e.target.value) {
                  downloadPDF(e.target.value);
                  e.target.value = "";
                }
              }}
              disabled={downloadingPdf}
            >
              <option value="" disabled selected>{downloadingPdf ? 'Generating...' : 'Download PDF Report'}</option>
              <option value="class" style={{ color: 'initial', background: 'white' }}>Class-wise Report</option>
              <option value="test" style={{ color: 'initial', background: 'white' }}>Test-wise Report</option>
              <option value="student" style={{ color: 'initial', background: 'white' }}>Student-wise Report</option>
            </select>
            <FileDown size={18} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'white' }} />
          </div>
        </div>
      </div>

      {/* High Level Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <MetricCard icon={<Zap />} label="Avg. Efficiency" value="84%" trend="+5%" color="var(--primary)" />
        <MetricCard icon={<Target />} label="Accuracy Rate" value="76%" trend="+2%" color="var(--success)" />
        <MetricCard icon={<Users />} label="Total Students" value={reports?.users?.length || 0} color="var(--secondary)" />
        <MetricCard icon={<Clock />} label="Completion" value="94.2%" color="var(--warning)" />
      </div>

      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div className="card">
          <div className="card-header">Subject-wise Mastery Analysis</div>
          <div className="card-body">
            <Bar data={performanceData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="card">
          <div className="card-header">Weak Areas Identification</div>
          <div className="card-body">
            <div className="d-flex flex-column gap-3">
              <WeakArea subject="Data Structures" score={42} color="var(--danger)" />
              <WeakArea subject="System Design" score={58} color="var(--warning)" />
              <WeakArea subject="Compiler Design" score={61} color="var(--warning)" />
              <WeakArea subject="Cloud Arch" score={65} color="var(--warning)" />
            </div>
            <div className="mt-4 pt-4 text-center" style={{ borderTop: '1px solid var(--card-border)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Based on last 30 days of assessments</p>
              <button className="btn btn-link btn-sm mt-2">View Detailed Weakness Map <ArrowRight size={14} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Student Directory */}
      <div className="card">
        <div className="card-header d-flex justify-between align-center">
          <span>Student Performance Matrix</span>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
            <input 
              type="text" 
              placeholder="Filter students..." 
              className="form-control" 
              style={{ paddingLeft: '40px' }} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="card-body p-0">
          <div style={{ overflowX: 'auto' }}>
            <table className="w-100" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--primary)' }}>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700' }}>Participant</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700' }}>Department</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700' }}>Subject Mastery</th>
                  <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '12px', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700' }}>Avg. Score</th>
                  <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '12px', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {reports?.users?.filter(u => u.role === 'student' && u.name.toLowerCase().includes(searchTerm.toLowerCase())).map(student => (
                  <tr key={student.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--card-border)' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div className="d-flex align-center gap-3">
                        <div style={{ width: '40px', height: '40px', background: 'var(--primary-light)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: 'var(--primary)' }}>
                          {student.name[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: '700' }}>{student.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: '500' }}>
                      {student.department || 'N/A'}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div className="d-flex gap-1 flex-wrap">
                        <span className="badge badge-outline" style={{ fontSize: '10px' }}>Java</span>
                        <span className="badge badge-outline" style={{ fontSize: '10px' }}>SQL</span>
                        <span className="badge badge-outline" style={{ fontSize: '10px' }}>React</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <div style={{ fontWeight: '800', fontSize: '16px' }}>82.4%</div>
                      <div style={{ width: '100px', height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '10px', margin: '4px auto 0', overflow: 'hidden' }}>
                        <div style={{ width: '82%', height: '100%', background: 'var(--primary)' }}></div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <span className="badge badge-success">TOP PERFORMER</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, trend, color }) => (
  <div className="card card-body d-flex align-center gap-3" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{ padding: '12px', background: `${color}15`, color: color, borderRadius: '12px' }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</div>
      <div className="d-flex align-center gap-2">
        <span style={{ fontSize: '24px', fontWeight: '900' }}>{value}</span>
        {trend && <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: '700' }}>{trend}</span>}
      </div>
    </div>
  </div>
);

const WeakArea = ({ subject, score, color }) => (
  <div>
    <div className="d-flex justify-between mb-1" style={{ fontSize: '13px', fontWeight: '600' }}>
      <span>{subject}</span>
      <span style={{ color: color }}>{score}%</span>
    </div>
    <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
      <div style={{ width: `${score}%`, height: '100%', background: color }}></div>
    </div>
  </div>
);

export default Reports;
