import { useEffect, useState } from 'react';
import api from '../services/api';

const NGOList = () => {
  const [ngos, setNgos] = useState([]);
  const [pendingNGOs, setPendingNGOs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // For Admin to add NGO
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNGO, setNewNGO] = useState({ name: '', postal_code: '', contact: '' });
  
  const user = JSON.parse(localStorage.getItem('user'));

  const [postalCode, setPostalCode] = useState(user.role !== 'sevasetu_admin' ? user.postal_code : '');

  useEffect(() => {
    fetchNGOs(postalCode);
  }, []);

  const fetchNGOs = async (pc) => {
    setLoading(true);
    try {
      const res = await api.get(`/ngos${pc ? `?postal_code=${pc}` : ''}`);
      setNgos(res.data.data);

      if (user.role === 'sevasetu_admin') {
        const pendingRes = await api.get('/auth/pending');
        setPendingNGOs(pendingRes.data.data.filter(u => u.role === 'ngo'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchNGOs(postalCode);
  };

  const handleAddNGO = async (e) => {
    e.preventDefault();
    try {
      await api.post('/ngos', newNGO);
      setShowAddForm(false);
      setNewNGO({ name: '', postal_code: '', contact: '' });
      fetchNGOs();
    } catch (err) {
      console.error(err);
      alert('Failed to add NGO');
    }
  };

  const handleDeleteNGO = async (id) => {
    if (window.confirm('Are you sure you want to delete this NGO?')) {
      try {
        await api.delete(`/ngos/${id}`);
        fetchNGOs(postalCode);
      } catch (err) {
        console.error(err);
        alert('Failed to delete NGO');
      }
    }
  };

  const handleApproval = async (id, status) => {
    try {
      await api.put(`/auth/approve/${id}`, { status });
      fetchNGOs(postalCode);
    } catch (err) {
      console.error(err);
      alert('Action failed');
    }
  };

  if (loading) return <div>Loading NGOs...</div>;

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <h2>Registered NGOs</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Filter by Postal Code" 
              value={postalCode} 
              onChange={(e) => setPostalCode(e.target.value)}
              style={{ width: '200px', padding: '0.5rem' }}
            />
            <button type="submit" style={{ padding: '0.5rem 1rem' }}>Filter</button>
          </form>
          {user.role === 'sevasetu_admin' && !showAddForm && (
            <button onClick={() => setShowAddForm(true)}>Add New NGO</button>
          )}
        </div>
      </div>

      {user.role === 'sevasetu_admin' && pendingNGOs.length > 0 && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--warning)' }}>Pending NGO Registrations ({pendingNGOs.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                  <th style={{ padding: '1rem' }}>NGO Name</th>
                  <th style={{ padding: '1rem' }}>Contact</th>
                  <th style={{ padding: '1rem' }}>Postal Code</th>
                  <th style={{ padding: '1rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingNGOs.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem' }}>{u.name}</td>
                    <td style={{ padding: '1rem' }}>{u.phone}</td>
                    <td style={{ padding: '1rem' }}>{u.postal_code}</td>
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
        </div>
      )}

      {showAddForm && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3>Add New NGO</h3>
          <form onSubmit={handleAddNGO} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'end', marginTop: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Name</label>
              <input type="text" value={newNGO.name} onChange={e => setNewNGO({...newNGO, name: e.target.value})} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Postal Code</label>
              <input type="text" value={newNGO.postal_code} onChange={e => setNewNGO({...newNGO, postal_code: e.target.value})} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Contact</label>
              <input type="text" value={newNGO.contact} onChange={e => setNewNGO({...newNGO, contact: e.target.value})} required />
            </div>
            <div>
              <button type="submit" style={{ background: 'var(--success)', marginRight: '0.5rem' }}>Save</button>
              <button type="button" className="btn-danger" onClick={() => setShowAddForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {ngos.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p>No NGOs registered yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {ngos.map(ngo => (
            <div key={ngo._id} className="glass-card" style={{ position: 'relative' }}>
              <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>{ngo.name}</h3>
              <p><strong>Postal Code:</strong> {ngo.postal_code}</p>
              <p><strong>Contact:</strong> {ngo.contact}</p>
              {user.role === 'sevasetu_admin' && (
                <button 
                  onClick={() => handleDeleteNGO(ngo._id)} 
                  className="btn-danger" 
                  style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NGOList;
