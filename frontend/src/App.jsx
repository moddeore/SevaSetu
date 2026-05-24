import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReportIssue from './pages/ReportIssue';
import ViewIssues from './pages/ViewIssues';
import DonateFood from './pages/DonateFood';
import NGOList from './pages/NGOList';
import NGODonations from './pages/NGODonations';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/report-issue" element={<ReportIssue />} />
            <Route path="/issues" element={<ViewIssues />} />
            <Route path="/donate" element={<DonateFood />} />
            <Route path="/ngos" element={<NGOList />} />
            <Route path="/ngo-donations" element={<NGODonations />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;
