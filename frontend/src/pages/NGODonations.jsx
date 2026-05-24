import { useEffect, useState } from 'react';
import api from '../services/api';

const NGODonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/donations');
      setDonations(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/donations/${id}/status`, { status });
      fetchDonations();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  if (loading) return <div>Loading Donation Requests...</div>;

  return (
    <div className="animate-fade-in-up">
      <h2 className="mb-8">Manage Donation Requests</h2>
      {donations.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p>No donation requests found for your NGO.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {donations.map(donation => (
            <div key={donation._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>{donation.food_type}</h3>
                <p><strong>Quantity:</strong> {donation.quantity}</p>
                <p><strong>Donor:</strong> {donation.user_id?.name} ({donation.user_id?.phone})</p>
                <p><strong>Expiry Date:</strong> {new Date(donation.expiry_date).toLocaleDateString()}</p>
                <p>
                  <strong>Status:</strong> 
                  <span style={{ 
                    marginLeft: '0.5rem', 
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    background: donation.status === 'Pending' ? 'rgba(245, 158, 11, 0.2)' : 
                                donation.status === 'Accepted' ? 'rgba(56, 189, 248, 0.2)' : 
                                donation.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: donation.status === 'Pending' ? '#fcd34d' : 
                           donation.status === 'Accepted' ? '#38bdf8' : 
                           donation.status === 'Completed' ? '#6ee7b7' : '#fca5a5',
                    fontWeight: 'bold'
                  }}>
                    {donation.status}
                  </span>
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '150px' }}>
                {donation.status === 'Pending' && (
                  <>
                    <button onClick={() => updateStatus(donation._id, 'Accepted')} style={{ background: '#38bdf8', padding: '0.5rem 1rem' }}>Accept Request</button>
                    <button onClick={() => updateStatus(donation._id, 'Rejected')} className="btn-danger" style={{ padding: '0.5rem 1rem' }}>Reject</button>
                  </>
                )}
                {donation.status === 'Accepted' && (
                  <button onClick={() => updateStatus(donation._id, 'Completed')} style={{ background: 'var(--success)', padding: '0.5rem 1rem' }}>Mark Completed</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NGODonations;
