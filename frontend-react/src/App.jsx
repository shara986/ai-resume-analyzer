import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Analyze from './pages/Analyze';
import Result from './pages/Result';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import InterviewPrep from './pages/InterviewPrep';
import Comparison from './pages/Comparison';
import Login from './pages/Login';
import Signup from './pages/Signup';

import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';

// Enhanced Auth Guard for RBAC
const AuthRoute = ({ children, requiredRole }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const role = localStorage.getItem('role');

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'candidate' ? '/dashboard' : '/admin'} />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/analyze" element={<AuthRoute requiredRole="candidate"><Layout><Analyze /></Layout></AuthRoute>} />
        <Route path="/result" element={<AuthRoute requiredRole="candidate"><Layout><Result /></Layout></AuthRoute>} />
        <Route path="/dashboard" element={<AuthRoute requiredRole="candidate"><Layout><CandidateDashboard /></Layout></AuthRoute>} />
        <Route path="/admin" element={<AuthRoute requiredRole="recruiter"><Layout><RecruiterDashboard /></Layout></AuthRoute>} />

        <Route path="/interview-prep" element={<AuthRoute><Layout><InterviewPrep /></Layout></AuthRoute>} />
        <Route path="/comparison" element={<AuthRoute requiredRole="recruiter"><Layout><Comparison /></Layout></AuthRoute>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/contact" element={<Layout><Contact /></Layout>} />

        {/* Redirect for the old dashboard path if needed */}
        <Route path="/old-dashboard" element={<AuthRoute><Layout><Dashboard /></Layout></AuthRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
