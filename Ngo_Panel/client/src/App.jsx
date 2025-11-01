import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useState, useEffect } from 'react';

// Pages
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Donations from './pages/Donations';
import Volunteers from './pages/Volunteers';
import Events from './pages/Events';
import Reports from './pages/Reports';
import Resources from './pages/Resources';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

// Components
import Navbar from './components/Navbar';

// Create a theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#3a86ff',
      light: '#5e9bff',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#7c3aed',
      contrastText: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
      disabled: '#94a3b8',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 700,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(0, 0, 0, 0.05)',
    '0px 4px 6px rgba(0, 0, 0, 0.05)',
    '0px 6px 8px rgba(0, 0, 0, 0.05)',
    '0px 8px 12px rgba(0, 0, 0, 0.05)',
    '0px 10px 14px rgba(0, 0, 0, 0.05)',
    '0px 12px 16px rgba(0, 0, 0, 0.05)',
    '0px 14px 18px rgba(0, 0, 0, 0.05)',
    '0px 16px 20px rgba(0, 0, 0, 0.05)',
    '0px 18px 22px rgba(0, 0, 0, 0.05)',
    '0px 20px 24px rgba(0, 0, 0, 0.05)',
    '0px 22px 26px rgba(0, 0, 0, 0.05)',
    '0px 24px 28px rgba(0, 0, 0, 0.05)',
    '0px 26px 30px rgba(0, 0, 0, 0.05)',
    '0px 28px 32px rgba(0, 0, 0, 0.05)',
    '0px 30px 34px rgba(0, 0, 0, 0.05)',
    '0px 32px 36px rgba(0, 0, 0, 0.05)',
    '0px 34px 38px rgba(0, 0, 0, 0.05)',
    '0px 36px 40px rgba(0, 0, 0, 0.05)',
    '0px 38px 42px rgba(0, 0, 0, 0.05)',
    '0px 40px 44px rgba(0, 0, 0, 0.05)',
    '0px 42px 46px rgba(0, 0, 0, 0.05)',
    '0px 44px 48px rgba(0, 0, 0, 0.05)',
    '0px 46px 50px rgba(0, 0, 0, 0.05)',
    '0px 48px 52px rgba(0, 0, 0, 0.05)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 16px',
          boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.05)',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0px 6px 8px rgba(0, 0, 0, 0.1)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0px 6px 8px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)',
          overflow: 'hidden',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            boxShadow: '0px 8px 30px rgba(0, 0, 0, 0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          textTransform: 'none',
        },
      },
    },
  },
});

// Protected Route Component for NGOs
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('ngoToken');
  const location = useLocation();
  
  if (!token) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  
  return (
    <>
      <Navbar />
      {children}
    </>
  );
};

// Protected Route Component for Admins
const AdminProtectedRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');
  const location = useLocation();
  
  if (!adminToken) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }
  
  return children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Toaster position="top-center" />
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          } />
          
          {/* Dashboard */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          {/* Profile */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          
          {/* Donation Routes */}
          <Route path="/donations" element={
            <ProtectedRoute>
              <Donations />
            </ProtectedRoute>
          } />
          <Route path="/donations/new" element={
            <ProtectedRoute>
              <Donations mode="create" />
            </ProtectedRoute>
          } />
          <Route path="/donations/:id" element={
            <ProtectedRoute>
              <Donations mode="view" />
            </ProtectedRoute>
          } />
          
          {/* Volunteer Routes */}
          <Route path="/volunteers" element={
            <ProtectedRoute>
              <Volunteers />
            </ProtectedRoute>
          } />
          <Route path="/volunteers/new" element={
            <ProtectedRoute>
              <Volunteers mode="create" />
            </ProtectedRoute>
          } />
          <Route path="/volunteers/:id" element={
            <ProtectedRoute>
              <Volunteers mode="view" />
            </ProtectedRoute>
          } />
          <Route path="/volunteers/:id/hours" element={
            <ProtectedRoute>
              <Volunteers mode="hours" />
            </ProtectedRoute>
          } />
          <Route path="/volunteers/:id/assign" element={
            <ProtectedRoute>
              <Volunteers mode="assign" />
            </ProtectedRoute>
          } />
          
          {/* Event Routes */}
          <Route path="/events" element={
            <ProtectedRoute>
              <Events />
            </ProtectedRoute>
          } />
          <Route path="/events/new" element={
            <ProtectedRoute>
              <Events mode="create" />
            </ProtectedRoute>
          } />
          <Route path="/events/:id" element={
            <ProtectedRoute>
              <Events mode="view" />
            </ProtectedRoute>
          } />
          <Route path="/events/:id/edit" element={
            <ProtectedRoute>
              <Events mode="edit" />
            </ProtectedRoute>
          } />
          <Route path="/events/:id/volunteers" element={
            <ProtectedRoute>
              <Events mode="volunteers" />
            </ProtectedRoute>
          } />
          <Route path="/events/:id/registrations" element={
            <ProtectedRoute>
              <Events mode="registrations" />
            </ProtectedRoute>
          } />
          
          {/* Reports Route */}
          <Route path="/reports" element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          } />
          
          {/* Resources Route */}
          <Route path="/resources" element={
            <ProtectedRoute>
              <Resources />
            </ProtectedRoute>
          } />
          
          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
