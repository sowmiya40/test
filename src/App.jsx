import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Exam from './pages/Exam';
import Result from './pages/Result';
import QuestionBank from './pages/QuestionBank';
import Sidebar from './components/Sidebar';
import Performance from './pages/Performance';
import Leaderboard from './pages/Leaderboard';
import Assessments from './pages/Assessments';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import Users from './pages/Users';
import AdminAssessments from './pages/AdminAssessments';
import AdminLogs from './pages/AdminLogs';
import AdminSettings from './pages/AdminSettings';
import GlobalQuestions from './pages/GlobalQuestions';
import ExamPlayer from './pages/ExamPlayer';
import ExamResults from './pages/ExamResults';
import StaffDashboard from './pages/StaffDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Feedback from './pages/Feedback';
import FeedbackAdmin from './pages/FeedbackAdmin';
import { Toaster } from 'react-hot-toast';

import LoadingSpinner from './components/LoadingSpinner';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner message="Authenticating..." />;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const Layout = ({ children }) => (
  <div className="layout-wrapper">
    <Sidebar />
    <main className="main-content">
      {children}
    </main>
  </div>
);


const RoleBasedDashboard = () => {
  const { user } = useAuth();
  if (user.role === 'admin') return <Dashboard />;
  if (user.role === 'staff') return <StaffDashboard />;
  return <StudentDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" reverseOrder={false} />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<Home />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <RoleBasedDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/performance" element={
            <ProtectedRoute roles={['student']}>
              <Layout><Performance /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/leaderboard" element={
            <ProtectedRoute>
              <Layout><Leaderboard /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <Layout><Notifications /></Layout>
            </ProtectedRoute>
          } />



          <Route path="/result/:attemptId" element={
            <ProtectedRoute>
              <Layout><Result /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/assessments" element={
            <ProtectedRoute roles={['admin', 'staff']}>
              <Layout><Assessments /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute roles={['admin', 'staff']}>
              <Layout><Reports /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/questions" element={
            <ProtectedRoute roles={['admin', 'staff']}>
              <Layout><QuestionBank /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute roles={['admin']}>
              <Layout><Users /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/assessments" element={
            <ProtectedRoute roles={['admin']}>
              <Layout><AdminAssessments /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/logs" element={
            <ProtectedRoute roles={['admin', 'staff']}>
              <Layout><AdminLogs /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/settings" element={
            <ProtectedRoute roles={['admin']}>
              <Layout><AdminSettings /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/questions" element={
            <ProtectedRoute roles={['admin']}>
              <Layout><GlobalQuestions /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/exam/:attemptId" element={
            <ProtectedRoute roles={['student']}>
              <ExamPlayer />
            </ProtectedRoute>
          } />

          <Route path="/results/:attemptId" element={
            <ProtectedRoute roles={['student', 'admin', 'staff']}>
              <Layout><ExamResults /></Layout>
            </ProtectedRoute>
          } />

          {/* Feedback Routes */}
          <Route path="/feedback" element={
            <ProtectedRoute roles={['student']}>
              <Layout><Feedback /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/feedback" element={
            <ProtectedRoute roles={['admin', 'staff']}>
              <Layout><FeedbackAdmin /></Layout>
            </ProtectedRoute>
          } />

          {/* More routes will be added here */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
