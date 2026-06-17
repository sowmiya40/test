import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { User, Mail, Lock, Eye, EyeOff, BookOpen, Calendar } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm_password: '', role: 'student', department: '', year: '' });
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isDeptCustom, setIsDeptCustom] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Ensure passwords match before sending request
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    try {
      await api.post('/auth/register', form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#071836',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px',
      fontFamily: '"Inter", sans-serif'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', color: 'white', marginTop: '2vh', marginBottom: '32px', animation: 'fade-in 0.5s ease-out' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-0.02em' }}>Student Registration</h1>
      </div>

      {/* Main Card */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        animation: 'fade-in 0.6s ease-out'
      }}>
        
        <div style={{ padding: '32px 28px' }}>
          <h2 style={{ textAlign: 'center', fontSize: '22px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
            Create your account
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && (
              <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', fontSize: '13px', fontWeight: '500', textAlign: 'center', border: '1px solid #fecaca' }}>
                {error}
              </div>
            )}

            {/* Name Input */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex' }}>
                <User size={18} />
              </span>
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                required
                style={{
                  width: '100%', padding: '14px 14px 14px 44px', borderRadius: '10px',
                  border: '1px solid #cbd5e1', fontSize: '15px', color: '#1e293b',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            {/* Email Input */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex' }}>
                <Mail size={18} />
              </span>
              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                required
                style={{
                  width: '100%', padding: '14px 14px 14px 44px', borderRadius: '10px',
                  border: '1px solid #cbd5e1', fontSize: '15px', color: '#1e293b',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            {/* Password Input */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex' }}>
                <Lock size={18} />
              </span>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                required
                style={{
                  width: '100%', padding: '14px 44px 14px 44px', borderRadius: '10px',
                  border: '1px solid #cbd5e1', fontSize: '15px', color: '#1e293b',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: 0 }}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Confirm Password Input */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex' }}>
                <Lock size={18} />
              </span>
              <input
                type={showConfirmPw ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={form.confirm_password}
                onChange={(e) => set('confirm_password', e.target.value)}
                required
                style={{
                  width: '100%', padding: '14px 44px 14px 44px', borderRadius: '10px',
                  border: '1px solid #cbd5e1', fontSize: '15px', color: '#1e293b',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw(!showConfirmPw)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: 0 }}
              >
                {showConfirmPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {/* Department Input */}
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex', pointerEvents: 'none' }}>
                  <BookOpen size={18} />
                </span>
                
                {isDeptCustom ? (
                  <input
                    type="text"
                    placeholder="Type your department"
                    required
                    value={form.department}
                    onChange={(e) => set('department', e.target.value)}
                    style={{
                      width: '100%', padding: '14px 14px 14px 44px', borderRadius: '10px',
                      border: '1px solid #cbd5e1', fontSize: '15px', color: '#1e293b',
                      outline: 'none', transition: 'border-color 0.2s', backgroundColor: 'white'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                    autoFocus
                  />
                ) : (
                  <select
                    required
                    value={['CSE','IT','ECE','EEE','MECH','CIVIL','MCA'].includes(form.department) ? form.department : form.department ? 'Other' : ''}
                    onChange={(e) => {
                      if (e.target.value === 'Other') {
                        setIsDeptCustom(true);
                        set('department', '');
                      } else {
                        set('department', e.target.value);
                      }
                    }}
                    style={{
                      width: '100%', padding: '14px 14px 14px 44px', borderRadius: '10px',
                      border: '1px solid #cbd5e1', fontSize: '15px', color: form.department ? '#1e293b' : '#94a3b8',
                      outline: 'none', transition: 'border-color 0.2s', appearance: 'none', backgroundColor: 'white',
                      position: 'relative', zIndex: 10
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                  >
                    <option value="" disabled>Department</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                    <option value="MCA">MCA</option>
                    <option value="Other">Other (Type manually)</option>
                  </select>
                )}
                {isDeptCustom && (
                  <button 
                    type="button" 
                    onClick={() => { setIsDeptCustom(false); set('department', ''); }}
                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'white', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer', padding: '0 4px', zIndex: 11 }}
                  >
                    Cancel
                  </button>
                )}
              </div>

              {/* Year Input */}
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', display: 'flex', pointerEvents: 'none' }}>
                  <Calendar size={18} />
                </span>
                <select
                  required
                  value={form.year}
                  onChange={(e) => set('year', e.target.value)}
                  style={{
                    width: '100%', padding: '14px 14px 14px 44px', borderRadius: '10px',
                    border: '1px solid #cbd5e1', fontSize: '15px', color: form.year ? '#1e293b' : '#94a3b8',
                    outline: 'none', transition: 'border-color 0.2s', appearance: 'none', backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                >
                  <option value="" disabled>Year</option>
                  <option value="1st">1st Year</option>
                  <option value="2nd">2nd Year</option>
                  <option value="3rd">3rd Year</option>
                  <option value="4th">4th Year</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '14px', borderRadius: '10px',
                backgroundColor: '#2563eb', color: 'white', border: 'none',
                fontSize: '15px', fontWeight: '700', letterSpacing: '0.02em',
                cursor: loading ? 'not-allowed' : 'pointer', transition: 'background-color 0.2s',
                opacity: loading ? 0.7 : 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '8px'
              }}
              onMouseEnter={(e) => { if (!loading) e.target.style.backgroundColor = '#1d4ed8'; }}
              onMouseLeave={(e) => { if (!loading) e.target.style.backgroundColor = '#2563eb'; }}
            >
              {loading ? <span style={{ width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : 'CREATE ACCOUNT'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#2563eb', fontWeight: '700', textDecoration: 'none' }}>
                Sign In
              </Link>
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Register;
