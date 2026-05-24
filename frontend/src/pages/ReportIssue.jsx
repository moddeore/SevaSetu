import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ReportIssue = () => {
  const [description, setDescription] = useState('');
  const [wardNo, setWardNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    
    try {
      await api.post('/issues', {
        description,
        ward_no: wardNo || user.ward_no
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/issues');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to report issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center animate-fade-in-up" style={{ padding: '2rem 0' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Report a Civic Issue</h2>
        <p style={{ marginBottom: '2rem' }}>Detail the problem you are facing in your locality. This will be publicly tracked for transparency.</p>
        
        {error && <div style={{ background: 'var(--danger)', color: 'white', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ background: 'var(--success)', color: 'white', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' }}>Issue reported successfully! Redirecting...</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Issue Description</label>
            <textarea 
              rows="5" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="E.g. Broken street light near main road..."
              required
            ></textarea>
          </div>
          
          <div className="form-group">
            <label>Ward No (Leave blank to use your registered ward {user.ward_no})</label>
            <input 
              type="number" 
              value={wardNo} 
              onChange={(e) => setWardNo(e.target.value)} 
              placeholder={`Default: ${user.ward_no}`}
            />
          </div>
          
          <button type="submit" disabled={loading || success}>
            {loading ? 'Submitting...' : 'Submit Issue'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIssue;
