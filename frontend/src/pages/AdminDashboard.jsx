import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Users, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));
  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get('/issues/stats');
        setStats(statsRes.data.data);
        
        if (user.role === 'sevasetu_admin' || user.role === 'ward_admin') {
          const usersRes = await api.get('/auth/pending');
          setPendingUsers(usersRes.data.data);
        }

        if (user.role === 'sevasetu_admin') {
          const adminRes = await api.get('/auth/admin-stats');
          setAdminStats(adminRes.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  const handleApproval = async (id, status) => {
    try {
      await api.put(`/auth/approve/${id}`, { status });
      // Refresh pending users
      const usersRes = await api.get('/auth/pending');
      setPendingUsers(usersRes.data.data);
    } catch (err) {
      console.error(err);
      alert('Action failed');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!stats) return <div style={{ color: 'var(--danger)', padding: '2rem' }}>Error loading dashboard stats. Please refresh or try again later.</div>;

  const pieData = [
    { name: 'Pending', value: stats.pending || 0 },
    { name: 'In Progress', value: stats.inProgress || 0 },
    { name: 'Resolved', value: stats.resolved || 0 },
  ];

  const COLORS = ['#f59e0b', '#38bdf8', '#10b981'];

  return (
    <div className="dashboard-container animate-fade-in-up">
      <h2 className="mb-8">{user.role === 'sevasetu_admin' ? 'SevaSetu Governance Portal' : `Ward ${user.ward_no} Operational Dashboard`}</h2>
      
      {/* Ward Admin View - Show Statistics */}
      {user.role === 'ward_admin' && stats && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}>
                <AlertCircle size={28} />
              </div>
              <div>
                <p>Total Issues</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0 }}>{stats.total}</h3>
              </div>
            </div>
            
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '12px', color: '#fcd34d' }}>
                <Users size={28} />
              </div>
              <div>
                <p>Pending</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0, color: '#fcd34d' }}>{stats.pending}</h3>
              </div>
            </div>
            
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: '#6ee7b7' }}>
                <CheckCircle size={28} />
              </div>
              <div>
                <p>Resolved</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0, color: '#6ee7b7' }}>{stats.resolved}</h3>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
              <h3 style={{ marginBottom: '2rem', textAlign: 'center' }}>Ward Issue Status</h3>
              {stats.total === 0 ? (
                <p style={{ textAlign: 'center' }}>No issues reported yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'white' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <AlertCircle size={48} style={{ marginBottom: '1.5rem', opacity: 0.8 }} />
              <h3>Issue Management</h3>
              <p style={{ margin: '1rem 0 2rem', opacity: 0.7 }}>You have {stats.pending} pending issues requiring attention in Ward {user.ward_no}.</p>
              <Link to="/issues" className="btn" style={{ width: '200px' }}>Manage All Issues</Link>
            </div>
          </div>

          {/* Ward Admin Registration Approvals */}
          <div className="glass-panel" style={{ padding: '2rem', marginTop: '3rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Users size={24} /> Citizen Registration Requests ({pendingUsers.length})
            </h3>
            {pendingUsers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No pending citizen registrations in Ward {user.ward_no}.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                      <th style={{ padding: '1rem' }}>Name</th>
                      <th style={{ padding: '1rem' }}>Phone</th>
                      <th style={{ padding: '1rem' }}>Address</th>
                      <th style={{ padding: '1rem' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingUsers.map(u => (
                      <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '1rem' }}>{u.name}</td>
                        <td style={{ padding: '1rem' }}>{u.phone}</td>
                        <td style={{ padding: '1rem' }}>{u.address}, Plot {u.plot_no}</td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleApproval(u._id, 'Approved')} style={{ background: 'var(--success)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Approve</button>
                            <button onClick={() => handleApproval(u._id, 'Rejected')} style={{ background: 'var(--danger)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Reject</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* SevaSetu Admin View - Account Approvals & NGO Management */}
      {user.role === 'sevasetu_admin' && adminStats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Global Stats Overview */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', color: 'var(--primary)' }}>
                <Users size={32} />
              </div>
              <div>
                <p>Total Citizens</p>
                <h3 style={{ fontSize: '2rem', margin: 0 }}>{adminStats.totalUsers}</h3>
              </div>
            </div>
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: 'var(--secondary)' }}>
                <CheckCircle size={32} />
              </div>
              <div>
                <p>Active Wards</p>
                <h3 style={{ fontSize: '2rem', margin: 0 }}>{adminStats.totalWards}</h3>
              </div>
            </div>
            <div className="glass-card flex items-center gap-4">
              <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: 'var(--success)' }}>
                <AlertCircle size={32} />
              </div>
              <div>
                <p>Registered NGOs</p>
                <h3 style={{ fontSize: '2rem', margin: 0 }}>{adminStats.totalNGOs}</h3>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
            <h3 style={{ marginBottom: '2rem' }}>Population Distribution by Ward</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adminStats.usersPerWard} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <XAxis dataKey="ward" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--primary-light)' }}
                />
                <Bar dataKey="users" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Users size={24} /> NGO & Ward Admin Registration Requests ({pendingUsers.length})
            </h3>
            {pendingUsers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No pending registration requests.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                      <th style={{ padding: '1rem' }}>Name</th>
                      <th style={{ padding: '1rem' }}>Requested Role</th>
                      <th style={{ padding: '1rem' }}>Ward / Phone</th>
                      <th style={{ padding: '1rem' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingUsers.map(u => (
                      <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '1rem' }}>{u.name}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ 
                            fontSize: '0.8rem', 
                            background: u.role === 'ward_admin' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.1)', 
                            color: u.role === 'ward_admin' ? '#38bdf8' : 'white',
                            padding: '0.2rem 0.5rem', 
                            borderRadius: '4px',
                            fontWeight: 'bold'
                          }}>
                            {u.role === 'ward_admin' ? 'WARD ADMIN' : 'NGO'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          {u.postal_code} <br/>
                          <small style={{ opacity: 0.7 }}>{u.phone}</small>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                              onClick={() => handleApproval(u._id, 'Approved')}
                              style={{ background: 'var(--success)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleApproval(u._id, 'Rejected')}
                              style={{ background: 'var(--danger)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>NGO Management</h3>
            <p style={{ opacity: 0.7, marginBottom: '2rem' }}>Register and manage NGOs allowed to operate on the platform.</p>
            <Link to="/ngos" className="btn" style={{ background: 'var(--primary)', width: '200px' }}>Manage NGOs</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
