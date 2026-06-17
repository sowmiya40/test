import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, BarChart, Terminal } from 'lucide-react';
import './Home.css';

const Home = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="home-landing">
      <div className="first-fold">
        {/* Top Navigation */}
        <nav className="home-navbar">
        <div className="home-brand">
          <div className="home-logo">
            <div className="logo-icon-text">
              <span className="logo-m">E</span>
              <span className="logo-s">
                <span className="s-line top"></span>
                <span className="s-line mid"></span>
                <span className="s-line bot"></span>
              </span>
            </div>
          </div>
        </div>
        <div className="home-nav-links">
          <Link to="/" className="nav-item active">HOME</Link>
          <Link to="/login?role=admin" className="nav-item">ADMIN</Link>
          <Link to="/login?role=staff" className="nav-item">STAFF</Link>
          <Link to="/login?role=student" className="nav-item">STUDENT</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="home-hero">
        <div className="hero-bg">
          <div className="hero-overlay"></div>
        </div>
        
        <div className="hero-content">
          <div className="hero-badge">
            TECHNICAL EXCELLENCE REDEFINED
          </div>
          <h1 className="hero-title">
            <span className="title-text">
              <span className="animate-word" style={{ animationDelay: '0.1s' }}>ENHANCED</span>&nbsp;
              <span className="animate-word" style={{ animationDelay: '0.3s' }}>ONLINE</span>
            </span><br />
            <span className="title-text">
              <span className="animate-word" style={{ animationDelay: '0.5s' }}>TECHNICAL</span>&nbsp;
              <span className="animate-word" style={{ animationDelay: '0.7s' }}>ASSESSMENT</span>
            </span>
          </h1>
        </div>
      </main>

      {/* Scroll Indicator */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
        <div className="scroll-container">
          <span className="scroll-text">SCROLL</span>
          <span className="scroll-arrow">↓</span>
        </div>
      </div>

      </div>

      {/* Platform Capabilities Section */}
      <section className="capabilities-section">
        <div className="capabilities-header">
          <h2>Platform Capabilities</h2>
          <p>Discover the robust features that power our assessment system.</p>
        </div>
        
        <div className="capabilities-grid">
          <div className="capability-card">
            <div className="card-glow"></div>
            <div className="card-content">
              <div className="capability-icon-wrapper">
                <Terminal size={32} strokeWidth={2} />
              </div>
              <h3>Technical Assessments</h3>
              <p>Evaluate coding proficiency and technical knowledge with dynamic MCQs, interactive environments, and automated grading.</p>
            </div>
          </div>
          
          <div className="capability-card">
            <div className="card-glow"></div>
            <div className="card-content">
              <div className="capability-icon-wrapper">
                <ShieldCheck size={32} strokeWidth={2} />
              </div>
              <h3>Secure & Proctored</h3>
              <p>Maintain complete assessment integrity with AI-assisted browser security and continuous monitoring capabilities.</p>
            </div>
          </div>
          
          <div className="capability-card">
            <div className="card-glow"></div>
            <div className="card-content">
              <div className="capability-icon-wrapper">
                <BarChart size={32} strokeWidth={2} />
              </div>
              <h3>Comprehensive Analytics</h3>
              <p>Gain actionable insights into candidate performance with real-time dashboards and granular technical reports.</p>
            </div>
          </div>
        </div>
        </section>
        {/* Why Choose Us Section */}
        <section className="why-choose-section">
          <div className="why-choose-header">
            <h2>Why Choose Us</h2>
            <p>Our platform delivers unmatched reliability, scalability, and insight for modern technical assessment needs.</p>
          </div>
          <div className="why-choose-grid">
            <div className="why-card">
              <div className="why-icon-wrapper"><ShieldCheck size={32} strokeWidth={2} /></div>
              <h3>Robust Security</h3>
              <p>End‑to‑end encryption and AI‑powered proctoring protect exam integrity.</p>
            </div>
            <div className="why-card">
              <div className="why-icon-wrapper"><BarChart size={32} strokeWidth={2} /></div>
              <h3>Deep Analytics</h3>
              <p>Real‑time dashboards turn raw scores into actionable talent insights.</p>
            </div>
            <div className="why-card">
              <div className="why-icon-wrapper"><Terminal size={32} strokeWidth={2} /></div>
              <h3>Customizable Assessments</h3>
              <p>Create dynamic, code‑based MCQs, practical labs, and timed challenges.</p>
            </div>
          </div>
        </section>
        {/* Footer Section */}
        <footer className="site-footer">
          <div className="footer-cta-container">
            <h2 className="footer-cta-text">Start your journey</h2>
            <Link to="/login?role=student" className="footer-cta-button">
              Explore Now
            </Link>
          </div>

          <div className="footer-divider"></div>

          <div className="footer-bottom">
            <span>© 2026 Enhanced Online Technical Assessment.</span>
            <span className="footer-bottom-dot">•</span>
            <span>All rights reserved.</span>
          </div>
        </footer>
    </div>
  );
};

export default Home;
