import { useState } from 'react';
import { Shield, Clock, Lock, Server, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    sessionTimeout: 60,
    maxAttempts: 2,
    enableAntiCheating: true,
    tabSwitchThreshold: 3,
    enforceFullscreen: true,
    dataEncryption: true,
    maintenanceMode: false
  });

  const handleSave = () => {
    toast.success('System policies updated successfully');
  };

  return (
    <div className="animate-fade">
      <div className="mb-4">
        <h1 style={{ fontSize: '28px', fontWeight: '900' }}>System Configuration</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage global security policies, exam rules, and system behavior.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Security & Anti-Cheating */}
        <div className="card">
          <div className="card-header d-flex align-center gap-2">
            <Shield size={18} className="text-primary" />
            Security & Anti-Cheating
          </div>
          <div className="card-body">
            <div className="form-group mb-4">
              <div className="d-flex justify-between align-center mb-2">
                <label style={{ fontSize: '14px', fontWeight: '600' }}>Enable Malpractice Detection</label>
                <input type="checkbox" checked={settings.enableAntiCheating} onChange={e => setSettings({...settings, enableAntiCheating: e.target.checked})} />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Flag students who switch tabs or leave the exam window.</p>
            </div>

            <div className="form-group mb-4">
              <label style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Tab Switch Threshold</label>
              <input type="number" className="form-control" value={settings.tabSwitchThreshold} onChange={e => setSettings({...settings, tabSwitchThreshold: e.target.value})} />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Number of switches allowed before auto-submission.</p>
            </div>

            <div className="form-group">
              <div className="d-flex justify-between align-center mb-2">
                <label style={{ fontSize: '14px', fontWeight: '600' }}>Enforce Fullscreen Mode</label>
                <input type="checkbox" checked={settings.enforceFullscreen} onChange={e => setSettings({...settings, enforceFullscreen: e.target.checked})} />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Force exam to run in exclusive fullscreen mode.</p>
            </div>
          </div>
        </div>

        {/* System Policies */}
        <div className="card">
          <div className="card-header d-flex align-center gap-2">
            <Clock size={18} className="text-secondary" />
            System Policies
          </div>
          <div className="card-body">
            <div className="form-group mb-4">
              <label style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', display: 'block' }}>User Session Timeout (Minutes)</label>
              <input type="number" className="form-control" value={settings.sessionTimeout} onChange={e => setSettings({...settings, sessionTimeout: e.target.value})} />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Idle time before automatic logout.</p>
            </div>

            <div className="form-group mb-4">
              <label style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', display: 'block' }}>Default Attempt Limit</label>
              <input type="number" className="form-control" value={settings.maxAttempts} onChange={e => setSettings({...settings, maxAttempts: e.target.value})} />
            </div>

            <div className="form-group">
              <div className="d-flex justify-between align-center mb-2">
                <label style={{ fontSize: '14px', fontWeight: '600' }}>Maintenance Mode</label>
                <input type="checkbox" checked={settings.maintenanceMode} onChange={e => setSettings({...settings, maintenanceMode: e.target.checked})} />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Only administrators will be able to access the system.</p>
            </div>
          </div>
        </div>

        {/* Infrastructure & Data */}
        <div className="card">
          <div className="card-header d-flex align-center gap-2">
            <Server size={18} className="text-success" />
            Infrastructure & Access
          </div>
          <div className="card-body">
            <div className="d-flex align-center justify-between p-3 mb-3" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '12px' }}>
              <div className="d-flex align-center gap-2">
                <Lock size={16} className="text-success" />
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Data Encryption (AES-256)</span>
              </div>
              <span className="badge badge-success">ACTIVE</span>
            </div>

            <div className="d-flex align-center justify-between p-3 mb-4" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '12px' }}>
              <div className="d-flex align-center gap-2">
                <RefreshCw size={16} className="text-primary" />
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Automated DB Backup</span>
              </div>
              <span className="badge badge-primary">DAILY</span>
            </div>

            <div style={{ padding: '16px', background: 'rgba(245,166,35,0.1)', borderRadius: '12px', border: '1px solid rgba(245,166,35,0.2)' }}>
              <div className="d-flex align-center gap-2 mb-2" style={{ color: 'var(--secondary)', fontWeight: '700', fontSize: '14px' }}>
                <AlertTriangle size={16} /> Danger Zone
              </div>
              <button className="btn btn-outline-danger w-100 btn-sm">Purge Activity Logs</button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 d-flex justify-end">
        <button className="btn btn-primary d-flex align-center gap-2" style={{ padding: '12px 32px' }} onClick={handleSave}>
          <Save size={18} /> Save Global Configuration
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;
