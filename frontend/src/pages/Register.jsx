import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', phone: '', password: '', 
    ward_no: '', address: '', plot_no: '', postal_code: '', role: 'user'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/register', formData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 5000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center animate-fade-in-up" style={{ minHeight: '80vh', padding: '2rem 0' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create an Account</h2>
        
        {error && <div style={{ background: 'var(--danger)', color: 'white', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        {success && (
          <div style={{ background: 'var(--success)', color: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Registration Successful!</h3>
            <p>Your account is now **Pending Approval** from the SevaSetu Admin. You will be able to log in once your request is accepted.</p>
            <p style={{ fontSize: '0.8rem', marginTop: '1rem' }}>Redirecting to login in 5 seconds...</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>{formData.role === 'ngo' ? 'NGO Name' : 'Full Name'}</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label>{formData.role === 'ngo' ? 'Contact Number' : 'Phone Number'}</label>
              <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label>Ward No</label>
              <input type="number" value={formData.ward_no} onChange={(e) => setFormData({...formData, ward_no: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label>Postal Code</label>
              <input type="text" value={formData.postal_code} onChange={(e) => setFormData({...formData, postal_code: e.target.value})} required />
            </div>
          </div>
          
          <div className="form-group">
            <label>Plot/House No</label>
            <input type="text" value={formData.plot_no} onChange={(e) => setFormData({...formData, plot_no: e.target.value})} required />
          </div>
          
          <div className="form-group">
            <label>Complete Address</label>
            <textarea rows="2" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} required></textarea>
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
          </div>
          
          <div className="form-group">
            <label>Register As</label>
            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
              <option value="user">Citizen (Issue Reporter)</option>
              <option value="ward_admin">Ward Administrator</option>
              <option value="ngo">NGO (Food Bank/Charity)</option>
            </select>
          </div>
          
          <button type="submit" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
