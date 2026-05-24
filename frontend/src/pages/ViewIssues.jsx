import { useEffect, useState } from 'react';
import api from '../services/api';

const ViewIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/issues');
      setIssues(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/issues/${id}`, { status: newStatus });
      fetchIssues(); // Refresh list
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading issues...</div>;

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending': return <span className="status-badge status-pending">Pending</span>;
      case 'In Progress': return <span className="status-badge status-progress">In Progress</span>;
      case 'Resolved': return <span className="status-badge status-resolved">Resolved</span>;
      default: return <span className="status-badge">{status}</span>;
    }
  };

  const getTimeToResolution = (createdAt, resolvedAt) => {
    const diffTime = Math.abs(new Date(resolvedAt) - new Date(createdAt));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (diffDays === 0 && diffHours === 0) return 'less than an hour';
    if (diffDays === 0) return `${diffHours} hours`;
    return `${diffDays} days, ${diffHours} hours`;
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <h2>{user.role === 'sevasetu_admin' ? 'Manage All Issues' : user.role === 'ward_admin' ? `Manage Ward ${user.ward_no} Issues` : `Issues in Ward ${user.ward_no}`}</h2>
      </div>

      {issues.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p>No issues reported yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {issues.map(issue => (
            <div key={issue._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  {getStatusBadge(issue.status)}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {new Date(issue.created_at).toLocaleDateString()}
                  </span>
                  {user.role === 'sevasetu_admin' && (
                    <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                      Ward {issue.ward_no}
                    </span>
                  )}
                </div>
                <p style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1rem' }}>{issue.description}</p>
                <p style={{ fontSize: '0.9rem' }}>Reported by: {issue.user_id?.name || 'Unknown'} ({issue.user_id?.phone || 'N/A'})</p>
                {(user.role === 'sevasetu_admin' || user.role === 'ward_admin') && issue.user_id?.address && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Address: {issue.user_id.address}</p>
                )}
                {issue.resolved_at && (
                  <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', color: 'var(--success)' }}>
                    Resolved on: {new Date(issue.resolved_at).toLocaleDateString()} <br/>
                    <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>(Resolution Time: {getTimeToResolution(issue.created_at, issue.resolved_at)})</span>
                  </p>
                )}
              </div>
              
              {(user.role === 'sevasetu_admin' || user.role === 'ward_admin') && issue.status !== 'Resolved' && (
                <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                  {issue.status === 'Pending' && (
                    <button 
                      onClick={() => handleStatusUpdate(issue._id, 'In Progress')}
                      style={{ background: '#38bdf8', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                    >
                      Mark In Progress
                    </button>
                  )}
                  <button 
                    onClick={() => handleStatusUpdate(issue._id, 'Resolved')}
                    style={{ background: 'var(--success)', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewIssues;
