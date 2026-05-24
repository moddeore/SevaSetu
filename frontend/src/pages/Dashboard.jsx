import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, Gift, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../services/api';

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [stats, setStats] = useState({ issues: 0, donations: 0 });
  const [performance, setPerformance] = useState({ averageDays: 0, data: [] });
  const [wardStats, setWardStats] = useState({ pending: 0, inProgress: 0, resolved: 0, total: 0 });
  
  // NGO-specific states
  const [ngoStats, setNgoStats] = useState({ total: 0, pending: 0, accepted: 0, completed: 0 });
  const [ngoGraphData, setNgoGraphData] = useState({ statusData: [], typeData: [] });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user.role === 'ngo') {
          const res = await api.get('/donations');
          const donations = res.data.data;
          
          const pending = donations.filter(d => d.status === 'Pending').length;
          const accepted = donations.filter(d => d.status === 'Accepted').length;
          const completed = donations.filter(d => d.status === 'Completed').length;
          const rejected = donations.filter(d => d.status === 'Rejected').length;
          
          setNgoStats({
            total: donations.length,
            pending,
            accepted,
            completed
          });
          
          const statusData = [
            { name: 'Pending', value: pending, color: '#f59e0b' },
            { name: 'Accepted', value: accepted, color: '#38bdf8' },
            { name: 'Completed', value: completed, color: '#10b981' },
            { name: 'Rejected', value: rejected, color: '#ef4444' }
          ].filter(item => item.value > 0);
          
          const typeCounts = {};
          donations.forEach(d => {
            const type = d.food_type || 'Other';
            typeCounts[type] = (typeCounts[type] || 0) + 1;
          });
          const typeData = Object.keys(typeCounts).map(type => ({
            name: type.length > 12 ? type.substring(0, 12) + '...' : type,
            count: typeCounts[type]
          })).slice(0, 6);

          setNgoGraphData({ statusData, typeData });
        } else {
          const [issuesRes, donationsRes, perfRes] = await Promise.all([
            api.get('/issues'),
            api.get('/donations'),
            api.get('/issues/ward-performance')
          ]);
          
          // Count user's issues
          const userIssues = issuesRes.data.data.filter(i => (i.user_id && i.user_id._id === user.id) || i.user_id === user.id).length;
          
          // Count user's donations
          const userDonations = donationsRes.data.data.filter(d => (d.user_id && d.user_id._id === user.id) || d.user_id === user.id).length;
          
          setStats({
            issues: userIssues,
            donations: userDonations
          });
          
          // Count all issues in the ward by status
          const wardIssues = issuesRes.data.data;
          const pending = wardIssues.filter(i => i.status === 'Pending').length;
          const inProgress = wardIssues.filter(i => i.status === 'In Progress').length;
          const resolved = wardIssues.filter(i => i.status === 'Resolved').length;

          setWardStats({
            pending,
            inProgress,
            resolved,
            total: wardIssues.length
          });

          if (perfRes && perfRes.data) {
            setPerformance({
              averageDays: perfRes.data.averageDays,
              data: perfRes.data.data
            });
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, [user.id, user.role]);

  if (user.role === 'ngo') {
    return (
      <div className="animate-fade-in-up">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2>Welcome, {user.name} (NGO)</h2>
            <p>Postal Code {user.postal_code} • Community Partner</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <div className="glass-card flex items-center gap-6">
            <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', color: 'var(--primary)' }}>
              <Activity size={32} />
            </div>
            <div>
              <h3>Total Requests</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginTop: '0.5rem' }}>{ngoStats.total}</p>
            </div>
          </div>
          
          <div className="glass-card flex items-center gap-6">
            <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '12px', color: '#fcd34d' }}>
              <Clock size={32} />
            </div>
            <div>
              <h3>Pending</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fcd34d', marginTop: '0.5rem' }}>{ngoStats.pending}</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-6">
            <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: '#38bdf8' }}>
              <Activity size={32} />
            </div>
            <div>
              <h3>Active Pickups</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#38bdf8', marginTop: '0.5rem' }}>{ngoStats.accepted}</p>
            </div>
          </div>
          
          <div className="glass-card flex items-center gap-6">
            <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: '#6ee7b7' }}>
              <Gift size={32} />
            </div>
            <div>
              <h3>Completed</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6ee7b7', marginTop: '0.5rem' }}>{ngoStats.completed}</p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {ngoStats.total > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
            {/* Status Pie Chart */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Request Status Breakdown</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                Distribution of pending, accepted, and completed food requests.
              </p>
              <div style={{ height: '300px', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ngoGraphData.statusData}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {ngoGraphData.statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'white' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Food Types Bar Chart */}
            {ngoGraphData.typeData.length > 0 && (
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '0.5rem' }}>Food Type Distribution</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                  Analysis of the types of food requests received.
                </p>
                <div style={{ height: '300px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ngoGraphData.typeData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip 
                        contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        itemStyle={{ color: 'var(--primary-light)' }}
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      />
                      <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '1rem' }}>Manage Food Requests</h3>
          <p style={{ opacity: 0.7, marginBottom: '2rem' }}>Review pending donor notifications, accept requests, or coordinate active collections.</p>
          <Link to="/ngo-donations" className="btn" style={{ width: '250px' }}>Go to Donation Requests</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Ward {user.ward_no} • Postal Code {user.postal_code}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-card flex items-center gap-6">
          <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', color: 'var(--primary)' }}>
            <Activity size={32} />
          </div>
          <div>
            <h3>Your Reported Issues</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginTop: '0.5rem' }}>{stats.issues}</p>
          </div>
        </div>
        
        <div className="glass-card flex items-center gap-6">
          <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: 'var(--success)' }}>
            <Gift size={32} />
          </div>
          <div>
            <h3>Your Food Donations</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginTop: '0.5rem' }}>{stats.donations}</p>
          </div>
        </div>
        
        <div className="glass-card flex items-center gap-6">
          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: 'var(--secondary)' }}>
            <Clock size={32} />
          </div>
          <div>
            <h3>Avg Resolution Time</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginTop: '0.5rem' }}>
              {performance.averageDays > 0 ? `${performance.averageDays} Days` : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {performance.data && performance.data.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          {/* Performance Graph */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Ward-Wide Admin Performance</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Tracking resolution times for all resolved issues across <strong>Ward {user.ward_no}</strong>.
            </p>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performance.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" label={{ value: 'Days', angle: -90, position: 'insideLeft', fill: '#94a3b8', dy: 20 }} />
                  <Tooltip 
                    contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--primary-light)' }}
                    formatter={(value) => [`${value} Days`, 'Time Taken']}
                    labelFormatter={(label, payload) => payload[0] ? payload[0].payload.desc : label}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="timeTaken" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ward Issue Status Breakdown */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Ward Issue Status</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Real-time snapshot of unresolved vs resolved complaints in <strong>Ward {user.ward_no}</strong>.
            </p>
            <div style={{ height: '300px', width: '100%', display: 'flex', justifyContent: 'center' }}>
              {wardStats.total === 0 ? (
                <p style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>No issues reported in this ward yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Pending', value: wardStats.pending },
                        { name: 'In Progress', value: wardStats.inProgress },
                        { name: 'Resolved', value: wardStats.resolved }
                      ]}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#f59e0b" />
                      <Cell fill="#38bdf8" />
                      <Cell fill="#10b981" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'white' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        {user.role === 'user' && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={24} color="var(--warning)" /> Report an Issue</h3>
            <p style={{ margin: '1rem 0 2rem' }}>Help improve your ward by reporting public issues directly to authorities. Track resolution status in real-time.</p>
            <Link to="/report-issue" className="btn" style={{ width: '100%' }}>Report Issue</Link>
          </div>
        )}
        
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Gift size={24} color="var(--success)" /> Donate Food</h3>
          <p style={{ margin: '1rem 0 2rem' }}>Contribute to Zero Hunger (SDG 2). Find nearby NGOs and schedule surplus food donations easily.</p>
          <Link to="/donate" className="btn" style={{ width: '100%', background: 'var(--success)' }}>Donate Now</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
