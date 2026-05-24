import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const DonateFood = () => {
  const [ngos, setNgos] = useState([]);
  const [formData, setFormData] = useState({
    ngo_id: '',
    food_type: '',
    quantity: '',
    expiry_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch NGOs near the user's postal code
    const fetchNGOs = async () => {
      try {
        const res = await api.get(`/ngos?postal_code=${user.postal_code}`);
        setNgos(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchNGOs();
  }, [user.postal_code]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    
    try {
      await api.post('/donations', formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit donation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center animate-fade-in-up" style={{ padding: '2rem 0' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Donate Food</h2>
        <p style={{ marginBottom: '2rem' }}>Support Zero Hunger (SDG 2). Donate excess food to verified NGOs in your area.</p>
        
        {error && <div style={{ background: 'var(--danger)', color: 'white', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ background: 'var(--success)', color: 'white', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' }}>Donation scheduled successfully! Redirecting...</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select NGO (in postal code {user.postal_code})</label>
            <select 
              value={formData.ngo_id} 
              onChange={(e) => setFormData({...formData, ngo_id: e.target.value})}
              required
            >
              <option value="">-- Select an NGO --</option>
              {ngos.map(ngo => (
                <option key={ngo._id} value={ngo._id}>{ngo.name} ({ngo.contact})</option>
              ))}
            </select>
            {ngos.length === 0 && <p style={{ color: 'var(--warning)', fontSize: '0.85rem', marginTop: '0.5rem' }}>No NGOs found in your postal code. An admin needs to add them.</p>}
          </div>
          
          <div className="form-group">
            <label>Food Type / Description</label>
            <input 
              type="text" 
              value={formData.food_type} 
              onChange={(e) => setFormData({...formData, food_type: e.target.value})} 
              placeholder="E.g. Rice, Lentils, Packaged Meals"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Quantity (in kg or approx meals)</label>
            <input 
              type="number" 
              value={formData.quantity} 
              onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
              placeholder="E.g. 5"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Expiry Date / Best Before</label>
            <input 
              type="date" 
              value={formData.expiry_date} 
              onChange={(e) => setFormData({...formData, expiry_date: e.target.value})} 
              required
            />
          </div>
          
          <button type="submit" disabled={loading || success || ngos.length === 0} style={{ background: 'var(--success)', width: '100%' }}>
            {loading ? 'Submitting...' : 'Schedule Donation'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DonateFood;
