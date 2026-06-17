import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Users, Briefcase, Shield } from 'lucide-react';

const Login = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const isFixedRole = Boolean(roleParam);
  const initialTab = roleParam ? roleParam.charAt(0).toUpperCase() + roleParam.slice(1).toLowerCase() : 'Student';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'Student', icon: Users, label: 'STUDENT' },
    { id: 'Staff', icon: Briefcase, label: 'STAFF' },
    { id: 'Admin', icon: Shield, label: 'ADMIN' },
  ];

  const tabContent = {
    Student: {
      bgImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
      title: <>Assess.<br />Learn. Grow.</>,
      desc: 'Join the platform designed to elevate your technical skills. Validate your knowledge, track your progress, and build your future with our comprehensive tools.',
      accent: '#2563eb', // Blue
      accentHover: '#1d4ed8',
      lightBg: '#eff6ff'
    },
    Staff: {
      bgImage: 'https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?q=80&w=1974&auto=format&fit=crop',
      title: <>Empower<br />Your Students.</>,
      desc: 'Create dynamic assessments, track student performance, and gain actionable insights. Manage the technical growth of your cohorts effortlessly.',
      accent: '#059669', // Emerald
      accentHover: '#047857',
      lightBg: '#ecfdf5'
    },
    Admin: {
      bgImage: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=2027&auto=format&fit=crop',
      title: <>Secure.<br />Scalable. Smart.</>,
      desc: 'Oversee the entire platform with robust administrative tools. Manage users, monitor system health, and ensure a seamless learning experience.',
      accent: '#7c3aed', // Violet
      accentHover: '#6d28d9',
      lightBg: '#f5f3ff'
    }
  };

  const currentContent = tabContent[activeTab] || tabContent.Student;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'row',
      fontFamily: '"Inter", sans-serif'
    }}>
      {/* Left Side: Image and Welcome Text */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px',
        position: 'relative',
        background: `url(${currentContent.bgImage}) center/cover no-repeat`,
        color: 'white',
        transition: 'background 0.5s ease-in-out'
      }}>
        {/* Dark/Blue Overlay for better text readability */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, rgba(15,23,42,0.85) 0%, rgba(30,58,138,0.7) 100%)' }}></div>
        
        <div key={activeTab} style={{ position: 'relative', zIndex: 1, maxWidth: '500px', margin: '0 auto', animation: 'fade-in 0.8s ease-out' }}>
          <h1 style={{ fontSize: '48px', fontWeight: '900', marginBottom: '24px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {currentContent.title}
          </h1>
          <p style={{ fontSize: '18px', color: '#e2e8f0', fontWeight: '400', lineHeight: 1.6 }}>
            {currentContent.desc}
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        backgroundColor: '#ffffff',
        position: 'relative'
      }}>
        {/* Subtle background glow based on accent color */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: `radial-gradient(circle, ${currentContent.lightBg} 0%, rgba(255,255,255,0) 70%)`,
          zIndex: 0,
          pointerEvents: 'none',
          transition: 'background 0.5s ease-in-out'
        }}></div>

        <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', color: '#0f172a', marginBottom: '32px', animation: 'fade-in 0.5s ease-out' }}>
            <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px', letterSpacing: '-0.02em' }}>Welcome Back</h1>
            <p style={{ fontSize: '15px', color: '#64748b', fontWeight: '500' }}>Sign in to your {activeTab.toLowerCase()} account</p>
          </div>

          {/* Main Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '24px',
            width: '100%',
            boxShadow: `0 0 10px #00f3ff, 0 0 20px #00f3ff, 0 0 40px #0088ff`,
            border: `2px solid #00f3ff`,
            overflow: 'hidden',
            animation: 'fade-in 0.6s ease-out',
            transition: 'all 0.5s ease-in-out'
          }}>
            {/* Tabs */}
            {!isFixedRole && (
              <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  const tabAccent = tabContent[tab.id].accent;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => { setActiveTab(tab.id); setError(''); }}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '16px 8px',
                        background: isActive ? 'white' : 'transparent',
                        border: 'none',
                        borderBottom: isActive ? `3px solid ${tabAccent}` : '3px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <Icon size={18} color={isActive ? tabAccent : '#94a3b8'} style={{ marginBottom: '8px', transition: 'color 0.3s' }} />
                      <span style={{
                        fontSize: '12.5px',
                        fontWeight: isActive ? '700' : '600',
                        color: isActive ? tabAccent : '#64748b',
                        letterSpacing: '0.05em',
                        transition: 'color 0.3s'
                      }}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Form Body */}
            <div style={{ padding: '40px 32px' }}>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {error && (
                  <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '12px', fontSize: '13px', fontWeight: '500', textAlign: 'center', border: '1px solid #fecaca' }}>
                    {error}
                  </div>
                )}

                {/* Email Input */}
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', display: 'flex' }}>
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%', padding: '16px 16px 16px 48px', borderRadius: '12px',
                      border: '1.5px solid #e2e8f0', fontSize: '15px', color: '#1e293b',
                      outline: 'none', transition: 'all 0.3s ease', backgroundColor: '#f8fafc'
                    }}
                    onFocus={(e) => { e.target.style.borderColor = currentContent.accent; e.target.style.backgroundColor = 'white'; e.target.style.boxShadow = `0 0 0 4px ${currentContent.lightBg}`; e.target.previousElementSibling.style.color = currentContent.accent; }}
                    onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.backgroundColor = '#f8fafc'; e.target.style.boxShadow = 'none'; e.target.previousElementSibling.style.color = '#94a3b8'; }}
                  />
                </div>

                {/* Password Input */}
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', display: 'flex' }}>
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{
                      width: '100%', padding: '16px 48px 16px 48px', borderRadius: '12px',
                      border: '1.5px solid #e2e8f0', fontSize: '15px', color: '#1e293b',
                      outline: 'none', transition: 'all 0.3s ease', backgroundColor: '#f8fafc'
                    }}
                    onFocus={(e) => { e.target.style.borderColor = currentContent.accent; e.target.style.backgroundColor = 'white'; e.target.style.boxShadow = `0 0 0 4px ${currentContent.lightBg}`; e.target.previousElementSibling.style.color = currentContent.accent; }}
                    onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.backgroundColor = '#f8fafc'; e.target.style.boxShadow = 'none'; e.target.previousElementSibling.style.color = '#94a3b8'; }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: 0, transition: 'color 0.3s' }}
                    onMouseEnter={(e) => e.target.style.color = '#475569'}
                    onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Remember */}
                <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginTop: '2px', marginBottom: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13.5px', color: '#475569', fontWeight: '500' }}>
                    <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: currentContent.accent, cursor: 'pointer' }} />
                    Remember me
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%', padding: '16px', borderRadius: '12px',
                    backgroundColor: currentContent.accent, color: 'white', border: 'none',
                    fontSize: '16px', fontWeight: '700', letterSpacing: '0.02em',
                    cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s ease',
                    opacity: loading ? 0.7 : 1, display: 'flex', justifyContent: 'center', alignItems: 'center',
                    boxShadow: `0 4px 14px ${currentContent.lightBg}`
                  }}
                  onMouseEnter={(e) => { if (!loading) { e.target.style.backgroundColor = currentContent.accentHover; e.target.style.transform = 'translateY(-2px)'; } }}
                  onMouseLeave={(e) => { if (!loading) { e.target.style.backgroundColor = currentContent.accent; e.target.style.transform = 'translateY(0)'; } }}
                >
                  {loading ? <span style={{ width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : 'Sign In'}
                </button>
              </form>

              {/* Conditional Create Account */}
              {activeTab === 'Student' && (
                <div style={{ textAlign: 'center', marginTop: '32px' }}>
                  <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: currentContent.accent, fontWeight: '700', textDecoration: 'none', transition: 'color 0.3s' }}
                          onMouseEnter={(e) => e.target.style.color = currentContent.accentHover}
                          onMouseLeave={(e) => e.target.style.color = currentContent.accent}
                    >
                      Sign up now
                    </Link>
                  </span>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
