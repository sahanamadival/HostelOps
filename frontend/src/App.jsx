import React, { useState, useEffect } from 'react';
import { LogOut, PlusCircle, ClipboardList, Filter, Send, CheckCircle, Clock, LayoutDashboard, User, ShieldCheck } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

const API_URL = '/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [complaints, setComplaints] = useState([]);
  const [view, setView] = useState('login'); // login, signup, dashboard, submit
  const [formData, setFormData] = useState({ email: '', password: '', name: '', role: 'STUDENT' });
  const [complaintForm, setComplaintForm] = useState({ title: '', description: '', category: 'Maintenance', priority: 'Medium' });
  const [filters, setFilters] = useState({ status: '', category: '' });

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
        setView('dashboard');
        fetchComplaints();
      } catch (e) {
        handleLogout();
      }
    }
  }, [token]);

  const fetchComplaints = async () => {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_URL}/complaints?${query}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    if (res.ok) setComplaints(data);
  };

  useEffect(() => {
    if (user) fetchComplaints();
  }, [filters, user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = view === 'login' ? 'login' : 'register';
    const res = await fetch(`${API_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    if (res.ok) {
      if (view === 'login') {
        localStorage.setItem('token', data.token);
        setToken(data.token);
      } else {
        alert('Registration successful! Please login.');
        setView('login');
      }
    } else {
      alert(data.error || 'Authentication Failed');
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(complaintForm)
    });
    if (res.ok) {
      setView('dashboard');
      fetchComplaints();
      setComplaintForm({ title: '', description: '', category: 'Maintenance', priority: 'Medium' });
    }
  };

  const updateStatus = async (id, status) => {
    const prevComplaints = [...complaints];
    setComplaints(complaints.map(c => c.id === id ? { ...c, status } : c));
    const res = await fetch(`${API_URL}/complaints/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (!res.ok) {
      setComplaints(prevComplaints);
      alert('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setView('login');
  };

  if (!user && (view === 'login' || view === 'signup')) {
    return (
      <div className="auth-wrapper">
        <div className="auth-sidebar">
          <ShieldCheck size={80} style={{ marginBottom: '2rem', zIndex: 10, opacity: 0.9 }} />
          <h1 style={{ zIndex: 10, marginBottom: '1rem', color: 'white', fontSize: '3rem' }}>HostelOps</h1>
          <p style={{ zIndex: 10, fontSize: '1.25rem', opacity: 0.9, textAlign: 'center', maxWidth: '400px' }}>
            The smartest way to manage, track, and resolve campus life issues.
          </p>
        </div>

        <div className="auth-form-container">
          <div className="auth-form">
            <h2 style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>
              {view === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>
              {view === 'login' ? 'Enter your details to access your dashboard.' : 'Sign up to start logging complaints.'}
            </p>

            <form onSubmit={handleAuth} className="flex flex-col gap-1">
              {view === 'signup' && (
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    placeholder="e.g. John Doe"
                    required
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@university.edu"
                  required
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  required
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label>Account Type</label>
                <select
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="STUDENT">Student</option>
                  {view === 'login' && <option value="ADMIN">Administrator</option>}
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>
                {view === 'login' ? 'Sign In to Dashboard' : 'Register Account'}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                {view === 'login' ? "Don't have an account? " : "Already have an account? "}
                <span
                  style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600', transition: 'color 0.2s' }}
                  onClick={() => setView(view === 'login' ? 'signup' : 'login')}
                  onMouseOver={(e) => e.target.style.color = 'var(--primary-hover)'}
                  onMouseOut={(e) => e.target.style.color = 'var(--primary)'}
                >
                  {view === 'login' ? 'Register here' : 'Login instead'}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Premium Glassmorphic Navbar */}
      <nav className="navbar">
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' }} className="flex justify-between items-center">
          <div className="brand">
            <ShieldCheck size={28} color="var(--primary)" />
            HostelOps
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" style={{ background: 'var(--bg-main)', padding: '6px 16px', borderRadius: '50px', border: '1px solid var(--border)' }}>
              <User size={16} className="text-muted" />
              <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user?.name}</span>
              <span className="text-muted" style={{ fontSize: '0.8rem', marginLeft: '4px' }}>({user?.role})</span>
            </div>

            <button
              onClick={handleLogout}
              style={{ background: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}
              onMouseOver={(e) => e.target.style.color = 'var(--danger)'}
              onMouseOut={(e) => e.target.style.color = 'var(--text-muted)'}
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="container">
        {view === 'dashboard' ? (
          <>
            <div className="flex justify-between items-center" style={{ marginBottom: '2.5rem' }}>
              <h1 className="flex items-center gap-1">
                <LayoutDashboard size={32} color="var(--primary)" />
                {user?.role === 'ADMIN' ? 'Control Panel' : 'My Student Dashboard'}
              </h1>
              {user?.role === 'STUDENT' && (
                <button onClick={() => setView('submit')} className="btn-primary">
                  <PlusCircle size={20} /> New Complaint
                </button>
              )}
            </div>

            <div className="filter-bar text-muted">
              <Filter size={20} />
              <span style={{ fontWeight: '500', marginRight: 'auto' }}>Filter Complaints:</span>

              <select style={{ width: '220px', background: 'var(--bg-main)' }} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                <option value="">All Categories</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Electricity">Electricity</option>
                <option value="Water">Water</option>
                <option value="Food">Food</option>
                <option value="Other">Other</option>
              </select>
              <select style={{ width: '220px', background: 'var(--bg-main)' }} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <div className="flex flex-col gap-3">
              {complaints.map(c => (
                <div key={c.id} className="complaint-card">
                  <div className="flex justify-between" style={{ alignItems: 'flex-start' }}>
                    <div style={{ flex: '1', paddingRight: '2rem' }}>
                      <h3 style={{ marginBottom: '0.75rem', fontSize: '1.4rem' }}>{c.title}</h3>
                      <p className="text-muted" style={{ marginBottom: '1.5rem', lineHeight: '1.6' }}>{c.description}</p>

                      <div className="flex items-center flex-wrap" style={{ gap: '1rem' }}>
                        <span className={`badge badge-${c.status.toLowerCase()}`}>
                          {c.status === 'OPEN' && <Clock size={14} />}
                          {c.status === 'IN_PROGRESS' && <Clock size={14} />}
                          {c.status === 'RESOLVED' && <CheckCircle size={14} />}
                          {c.status.replace('_', ' ')}
                        </span>

                        <span style={{ color: 'var(--border)' }}>|</span>
                        <span style={{ fontWeight: '600', color: 'var(--secondary)' }}>{c.category}</span>
                        <span style={{ color: 'var(--border)' }}>|</span>

                        <span className={`priority-${c.priority.toLowerCase()}`}>
                          {c.priority} Priority
                        </span>
                      </div>
                    </div>

                    {user?.role === 'ADMIN' && c.status !== 'RESOLVED' && (
                      <div className="flex flex-col gap-1" style={{ minWidth: '160px' }}>
                        {c.status === 'OPEN' && (
                          <button
                            onClick={() => updateStatus(c.id, 'IN_PROGRESS')}
                            className="btn-outline"
                            style={{ fontSize: '0.85rem' }}
                          >
                            Mark In Progress
                          </button>
                        )}
                        <button
                          onClick={() => updateStatus(c.id, 'RESOLVED')}
                          className="btn-primary"
                          style={{ fontSize: '0.85rem', background: 'var(--success)', boxShadow: 'none' }}
                        >
                          Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>

                  {user?.role === 'ADMIN' && (
                    <div style={{
                      marginTop: '1.5rem',
                      paddingTop: '1rem',
                      borderTop: '1px dashed var(--border)',
                      fontSize: '0.9rem'
                    }}>
                      <span className="text-muted">Reported by: </span>
                      <span style={{ fontWeight: '600' }}>{c.student.name}</span>
                      <span className="text-muted" style={{ marginLeft: '4px' }}>({c.student.email})</span>
                      <span className="text-muted" style={{ float: 'right' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              ))}

              {complaints.length === 0 && (
                <div className="empty-state">
                  <ClipboardList size={56} color="var(--border)" style={{ margin: '0 auto 1rem auto' }} />
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>No Complaints Found</h3>
                  <p className="text-muted">Everything seems to be running smoothly.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            <button
              onClick={() => setView('dashboard')}
              style={{ background: 'none', color: 'var(--text-muted)', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            >
              ← Back to Dashboard
            </button>
            <div className="card">
              <h2 style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Log a Complaint</h2>
              <p className="text-muted" style={{ marginBottom: '2rem' }}>Please fill out the form below detailing the issue.</p>

              <form onSubmit={handleSubmitComplaint} className="flex flex-col gap-3">
                <div className="form-group">
                  <label>Subject Title</label>
                  <input
                    required
                    placeholder="Briefly summarize the issue (e.g. Broken AC in Room 102)"
                    value={complaintForm.title}
                    onChange={e => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  />
                </div>

                <div className="flex gap-2">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Category</label>
                    <select value={complaintForm.category} onChange={e => setComplaintForm({ ...complaintForm, category: e.target.value })}>
                      <option value="Maintenance">Maintenance & Repairs</option>
                      <option value="Electricity">Electricity & Power</option>
                      <option value="Water">Plumbing & Water</option>
                      <option value="Food">Mess & Food</option>
                      <option value="Other">Other Issues</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Urgency Level</label>
                    <select value={complaintForm.priority} onChange={e => setComplaintForm({ ...complaintForm, priority: e.target.value })}>
                      <option value="Low">Low - Whenever possible</option>
                      <option value="Medium">Medium - Standard issue</option>
                      <option value="High">High - Requires immediate attention</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Detailed Description</label>
                  <textarea
                    required
                    rows="6"
                    placeholder="Please provide all necessary details regarding the problem to help us serve you better..."
                    value={complaintForm.description}
                    onChange={e => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  ></textarea>
                </div>

                <button type="submit" className="btn-primary" style={{ padding: '16px', fontSize: '1.1rem', marginTop: '1rem' }}>
                  <Send size={20} /> Submit Complaint Ticket
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
