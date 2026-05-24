import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container flex justify-between items-center">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white', textDecoration: 'none', fontSize: '1.5rem', fontWeight: '700' }}>
          <img src="/logo.png" alt="SevaSetu Logo" style={{ height: '36px', width: 'auto', borderRadius: '8px' }} />
          <div>Seva<span style={{ color: 'var(--primary)' }}>Setu</span></div>
        </Link>
        <div className="nav-links">
          {token ? (
            <>
              {user?.role === 'sevasetu_admin' ? (
                <>
                  <Link to="/admin" className="nav-link">Governance Dashboard</Link>
                  <Link to="/ngos" className="nav-link">Manage NGOs</Link>
                </>
              ) : user?.role === 'ward_admin' ? (
                <>
                  <Link to="/admin" className="nav-link">Ward Dashboard</Link>
                  <Link to="/issues" className="nav-link">Issues Queue</Link>
                </>
              ) : user?.role === 'ngo' ? (
                <>
                  <Link to="/" className="nav-link">Dashboard</Link>
                  <Link to="/ngo-donations" className="nav-link">Donation Requests</Link>
                </>
              ) : (
                <>
                  <Link to="/" className="nav-link">Dashboard</Link>
                  <Link to="/report-issue" className="nav-link">Report Issue</Link>
                  <Link to="/donate" className="nav-link">Donate Food</Link>
                  <Link to="/ngos" className="nav-link">NGOs</Link>
                </>
              )}
              <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
