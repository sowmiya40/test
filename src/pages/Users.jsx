import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import {
  UserPlus, Search, Shield, Trash2, Edit,
  FileUp, ToggleLeft, ToggleRight, X, Users as UsersIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const Modal = ({ title, onClose, children }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 1000,
    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
  }}>
    <div className="card animate-fade" style={{ width: '100%', maxWidth: 480, boxShadow: '0 32px 64px -16px rgba(0,0,0,0.6)' }}>
      <div className="card-header">
        <span style={{ fontWeight: 700, fontSize: 16 }}>{title}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 4, borderRadius: 6 }}>
          <X size={18} />
        </button>
      </div>
      <div className="card-body">{children}</div>
    </div>
  </div>
);

const roleBadge = (role) => {
  if (role === 'admin') return 'badge-danger';
  if (role === 'staff') return 'badge-warning';
  return 'badge-primary';
};

const Users = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modalMode, setModalMode] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', is_active: true, department: '' });
  const [deleteUser, setDeleteUser] = useState(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => { const res = await api.get('/admin/users'); return res.data; }
  });

  const addMutation = useMutation({
    mutationFn: (d) => api.post('/admin/users', d),
    onSuccess: () => { queryClient.invalidateQueries(['users']); setModalMode(null); toast.success('User created successfully'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Error creating user')
  });

  const updateMutation = useMutation({
    mutationFn: (d) => api.put(`/admin/users/${selectedUser.id}`, d),
    onSuccess: () => { queryClient.invalidateQueries(['users']); setModalMode(null); toast.success('User updated'); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['users']); toast.success('User removed'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Error deleting user')
  });

  const toggleMutation = useMutation({
    mutationFn: (u) => api.put(`/admin/users/${u.id}`, { is_active: !u.is_active }),
    onSuccess: () => queryClient.invalidateQueries(['users'])
  });

  const bulkMutation = useMutation({
    mutationFn: (file) => { const fd = new FormData(); fd.append('file', file); return api.post('/admin/users/bulk-upload', fd); },
    onSuccess: (r) => { queryClient.invalidateQueries(['users']); toast.success(r.data.message); },
    onError: (e) => toast.error(e.response?.data?.message || 'Upload failed')
  });

  const openAdd = () => { setForm({ name: '', email: '', password: '', role: 'student', is_active: true, department: '' }); setModalMode('add'); };
  const openEdit = (u) => { setSelectedUser(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, is_active: u.is_active, department: u.department || '' }); setModalMode('edit'); };

  const filtered = users.filter(u => {
    const matchSearch = (u.name || '').toLowerCase().includes(search.toLowerCase()) || (u.email || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = { all: users.length, admin: users.filter(u => u.role === 'admin').length, staff: users.filter(u => u.role === 'staff').length, student: users.filter(u => u.role === 'student').length };

  if (isLoading) return <LoadingSpinner message="Loading user directory..." />;

  return (
    <div className="animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage roles, access, and account status</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => fileInputRef.current.click()}>
            <FileUp size={15} /> Bulk Import
          </button>
          <input type="file" ref={fileInputRef} hidden accept=".csv,.xlsx" onChange={e => e.target.files[0] && bulkMutation.mutate(e.target.files[0])} />
          <button className="btn btn-primary" onClick={openAdd}>
            <UserPlus size={15} /> Add User
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[['all', 'All Users'], ['admin', 'Admins'], ['staff', 'Staff'], ['student', 'Students']].map(([val, lbl]) => (
          <button
            key={val}
            onClick={() => setRoleFilter(val)}
            style={{
              padding: '7px 16px', borderRadius: 8, border: `1px solid ${roleFilter === val ? 'var(--primary)' : 'var(--border)'}`,
              background: roleFilter === val ? 'var(--primary-light)' : 'transparent',
              color: roleFilter === val ? '#a5b4fc' : 'var(--text-muted)',
              fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            {lbl}
            <span style={{ background: roleFilter === val ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.08)', borderRadius: 4, padding: '1px 6px', fontSize: 11, fontWeight: 700 }}>{counts[val]}</span>
          </button>
        ))}

      </div>
{deleteUser && (
  <Modal title="Confirm Delete" onClose={() => setDeleteUser(null)}>
    <p>Are you sure you want to permanently delete <strong>{deleteUser.name}</strong>?</p>
    <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
      <button className="btn btn-outline flex-1" onClick={() => setDeleteUser(null)}>Cancel</button>
      <button className="btn btn-danger flex-1" onClick={() => { deleteMutation.mutate(deleteUser.id); setDeleteUser(null); }}>Delete</button>
    </div>
  </Modal>
)}
      <div className="card">
        {/* Search Bar */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ position: 'relative', maxWidth: 380 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text" placeholder="Search users by name or email..."
              className="form-control" style={{ paddingLeft: 36, fontSize: 13 }}
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: 10,
                      background: u.role === 'admin' ? 'rgba(244,63,94,0.12)' : u.role === 'staff' ? 'rgba(245,158,11,0.12)' : 'var(--primary-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 15, fontFamily: 'Space Grotesk',
                      color: u.role === 'admin' ? '#fb7185' : u.role === 'staff' ? '#fbbf24' : '#a5b4fc'
                    }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {u.email} {u.department && u.role === 'student' ? `• ${u.department}` : ''}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`badge ${roleBadge(u.role)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Shield size={9} /> {u.role}
                  </span>
                </td>
                <td>
                  <button onClick={() => toggleMutation.mutate(u)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
                    {u.is_active ? (
                      <><ToggleRight size={22} color="var(--success)" /><span style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>Active</span></>
                    ) : (
                      <><ToggleLeft size={22} color="var(--text-muted)" /><span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Inactive</span></>
                    )}
                  </button>
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(u)} title="Edit"><Edit size={14} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteUser(u)} title="Delete"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5}><div className="empty-state" style={{ padding: '48px 24px' }}><UsersIcon size={36} style={{ opacity: 0.2 }} /><p style={{ fontSize: 13 }}>No users found.</p></div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalMode && (
        <Modal title={modalMode === 'add' ? 'Create New User' : 'Edit User'} onClose={() => setModalMode(null)}>
          <form onSubmit={e => { e.preventDefault(); modalMode === 'add' ? addMutation.mutate(form) : updateMutation.mutate(form); }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-control" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@example.com" />
            </div>
            <div className="form-group">
              <label>{modalMode === 'add' ? 'Password' : 'New Password (leave blank to keep current)'}</label>
              <input type="password" className="form-control" required={modalMode === 'add'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>Role</label>
                <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="student">Student</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.value === 'true' })}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
            {form.role === 'student' && (
              <div className="form-group">
                <label>Department</label>
                <select className="form-control" required value={form.department || ''} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="" disabled>Select Department</option>
                  <option value="CSE">Computer Science and Engineering (CSE)</option>
                  <option value="IT">Information Technology (IT)</option>
                  <option value="ECE">Electronics and Communication (ECE)</option>
                  <option value="EEE">Electrical and Electronics (EEE)</option>
                  <option value="MECH">Mechanical Engineering (MECH)</option>
                  <option value="CIVIL">Civil Engineering (CIVIL)</option>
                </select>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="button" className="btn btn-outline flex-1" onClick={() => setModalMode(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary flex-1" disabled={addMutation.isPending || updateMutation.isPending}>
                {modalMode === 'add' ? (addMutation.isPending ? 'Creating...' : 'Create User') : (updateMutation.isPending ? 'Saving...' : 'Save Changes')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Users;
