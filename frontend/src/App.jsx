import React, { useState, useEffect } from 'react';
import { LogOut, PlusCircle, ClipboardList, Filter, Send, CheckCircle, Clock } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

const API_URL = 'http://localhost:5000/api';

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
      alert(data.error);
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
    const res = await fetch(`${API_URL}/complaints/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) fetchComplaints();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setView('login');
  };

  if (!user && (view === 'login' || view === 'signup')) {
    return (
      <div className="container flex items-center justify-center" style={{ minHeight: '100vh' }}>
        <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
          <h1 style={{ marginBottom: '1.5rem', textAlign: 'center', color: 'var(--primary)' }}>HostelOps</h1>
          <form onSubmit={handleAuth} className="flex flex-col gap-1">
            {view === 'signup' && (
              <input
                placeholder="Full Name"
                required
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              required
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              required
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
            <div style={{ marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)' }}>Role:</label>
              <select
                value={formData.role}
                onChange={e => setFormData({ ...formData, role: e.target.value })}
                style={{ marginTop: '0.25rem' }}
              >
                <option value="STUDENT">Student</option>
                {view === 'login' && <option value="ADMIN">Admin</option>}
              </select>
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>
              {view === 'login' ? 'Login' : 'Sign Up'}
            </button>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem' }}>
              {view === 'login' ? "Don't have an account? " : "Already have an account? "}
              <span
                style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                onClick={() => setView(view === 'login' ? 'signup' : 'login')}
              >
                {view === 'login' ? 'Register' : 'Login'}
              </span>
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Navbar */}
      <nav style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '1rem 0' }}>
        <div className="container flex justify-between items-center" style={{ padding: '0 2rem' }}>
          <h2 style={{ color: 'var(--primary)', fontWeight: '800' }}>HostelOps</h2>
          <div className="flex items-center gap-1">
            <span style={{ fontWeight: '600', marginRight: '1rem' }}>{user?.name} ({user?.role})</span>
            <button onClick={handleLogout} className="flex items-center gap-1" style={{ color: 'var(--danger)', background: 'none' }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container">
        {view === 'dashboard' ? (
          <>
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
              <h1>{user?.role === 'ADMIN' ? 'All Complaints' : 'My Complaints'}</h1>
              {user?.role === 'STUDENT' && (
                <button onClick={() => setView('submit')} className="btn-primary flex items-center gap-1">
                  <PlusCircle size={20} /> New Complaint
                </button>
              )}
            </div>

            <div className="card flex gap-1 items-center" style={{ marginBottom: '2rem', padding: '1rem' }}>
              <Filter size={20} color="var(--text-muted)" />
              <select style={{ width: '200px' }} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                <option value="">All Categories</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Electricity">Electricity</option>
                <option value="Water">Water</option>
                <option value="Food">Food</option>
                <option value="Other">Other</option>
              </select>
              <select style={{ width: '200px' }} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              {complaints.map(c => (
                <div key={c.id} className="card" style={{ padding: '1.5rem' }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 style={{ marginBottom: '0.5rem' }}>{c.title}</h3>
                      <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{c.description}</p>
                      <div className="flex gap-1 items-center" style={{ fontSize: '0.875rem' }}>
                        <span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span>
                        <span style={{ color: 'var(--text-muted)' }}>•</span>
                        <span style={{ fontWeight: '600' }}>{c.category}</span>
                        <span style={{ color: 'var(--text-muted)' }}>•</span>
                        <span className={`priority-${c.priority.toLowerCase()}`}>{c.priority} Priority</span>
                      </div>
                    </div>
                    {user?.role === 'ADMIN' && c.status !== 'RESOLVED' && (
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => updateStatus(c.id, c.status === 'OPEN' ? 'IN_PROGRESS' : 'RESOLVED')}
                          className="btn-primary"
                          style={{ padding: '8px 16px', fontSize: '0.875rem' }}
                        >
                          {c.status === 'OPEN' ? 'Mark In Progress' : 'Mark Resolved'}
                        </button>
                      </div>
                    )}
                  </div>
                  {user?.role === 'ADMIN' && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      Student: {c.student.name} ({c.student.email})
                    </div>
                  )}
                </div>
              ))}
              {complaints.length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                  <ClipboardList size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                  <p>No complaints found.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <button onClick={() => setView('dashboard')} style={{ marginBottom: '1rem', background: 'none', color: 'var(--primary)' }}>
              ← Back to Dashboard
            </button>
            <div className="card">
              <h2 style={{ marginBottom: '1.5rem' }}>Submit New Complaint</h2>
              <form onSubmit={handleSubmitComplaint} className="flex flex-col gap-1">
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Subject</label>
                  <input
                    required
                    placeholder="Brief title of the issue"
                    value={complaintForm.title}
                    onChange={e => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Category</label>
                  <select value={complaintForm.category} onChange={e => setComplaintForm({ ...complaintForm, category: e.target.value })}>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Water">Water</option>
                    <option value="Food">Food</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Priority</label>
                  <select value={complaintForm.priority} onChange={e => setComplaintForm({ ...complaintForm, priority: e.target.value })}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Description</label>
                  <textarea
                    required
                    rows="5"
                    placeholder="Provide details about the problem..."
                    value={complaintForm.description}
                    onChange={e => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  ></textarea>
                </div>
                <button type="submit" className="btn-primary flex items-center justify-center gap-1" style={{ marginTop: '1rem' }}>
                  <Send size={18} /> Submit Complaint
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
