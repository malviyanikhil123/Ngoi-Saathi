import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Box, 
  Button, 
  Container, 
  TextField, 
  Typography, 
  Paper, 
  Grid, 
  Divider, 
  CircularProgress, 
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  alpha,
  Card,
  CardContent,
  Avatar,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Login as LoginIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
    // Clear status message when user types
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleRememberMeChange = (event) => {
    setRememberMe(event.target.checked);
  };

  // Check if input matches registration number pattern or email pattern
  const isValidIdentifier = (identifier) => {
    // Check if it's a registration number (NGO-YYYY-XXXXX format)
    const regNumberPattern = /^NGO-\d{4}-\d{5}$/;
    
    // Check if it's a valid email
    const emailPattern = /\S+@\S+\.\S+/;
    
    return regNumberPattern.test(identifier) || emailPattern.test(identifier);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email or Registration Number is required';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setStatusMessage(null);
    
    try {
      console.log(`Attempting login with identifier: ${formData.email}`);
      console.log(`API URL: ${import.meta.env.VITE_API_URL}/ngo-auth/login`);
      
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/ngo-auth/login`, formData);
      
      console.log('Login response:', response.data);
      
      // Store token and NGO info in localStorage
      localStorage.setItem('ngoToken', response.data.token);
      localStorage.setItem('ngoInfo', JSON.stringify({
        id: response.data._id,
        name: response.data.name,
        email: response.data.email,
        registrationNumber: response.data.registrationNumber,
      }));
      
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      
      // Detailed error logging
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
        
        // Handle specific error cases
        if (error.response.status === 401) {
          const errorMessage = error.response.data.message;
          setStatusMessage({
            type: 'error',
            message: errorMessage || 'Invalid email/registration number or password.'
          });
        } else if (error.response.status === 403) {
          // NGO is pending approval or rejected
          const status = error.response.data.status;
          const errorMessage = error.response.data.message;
          
          if (status === 'pending') {
            setStatusMessage({
              type: 'warning',
              message: errorMessage || 'Your account is pending admin approval. You will receive an email once approved.'
            });
          } else if (status === 'rejected') {
            setStatusMessage({
              type: 'error',
              message: errorMessage || 'Your registration has been rejected. Please contact support for more information.'
            });
          } else {
            toast.error(error.response.data.message || `Error ${error.response.status}: Login failed. Please try again.`);
          }
        } else {
          toast.error(error.response.data.message || `Error ${error.response.status}: Login failed. Please try again.`);
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        toast.error('No response from server. Please check your connection.');
      } else {
        // Something happened in setting up the request
        console.error('Error message:', error.message);
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.2)} 0%, ${alpha(theme.palette.secondary.light, 0.2)} 100%)`,
        py: 4,
      }}
    >
      <Container maxWidth="md">
        <Card
          elevation={6}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          }}
        >
          <Grid container>
            {/* Left side - Login Form */}
            <Grid item xs={12} md={6}>
              <CardContent sx={{ p: 4, height: '100%' }}>
                <Box
                  component="form"
                  onSubmit={handleSubmit}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                  }}
                >
                  <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: theme.palette.primary.main,
                        mb: 2,
                      }}
                    >
                      <LoginIcon fontSize="large" />
                    </Avatar>
                  </Box>
                  
                  <Typography variant="h4" component="h1" align="center" fontWeight="bold" gutterBottom>
                    Welcome Back
                  </Typography>
                  <Typography variant="body1" align="center" color="textSecondary" sx={{ mb: 2 }}>
                    Sign in to access your NGO dashboard
                  </Typography>
                  <Typography variant="body2" align="center" color="info.main" sx={{ mb: 3, fontStyle: 'italic' }}>
                    You can sign in using either your email address or your NGO registration number
                  </Typography>
                  
                  {statusMessage && (
                    <Alert 
                      severity={statusMessage.type} 
                      sx={{ mb: 3, borderRadius: 2 }}
                    >
                      {statusMessage.message}
                    </Alert>
                  )}
                  
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    id="email"
                    label="Email Address or Registration Number"
                    name="email"
                    autoComplete="email"
                    autoFocus
                    value={formData.email}
                    onChange={handleChange}
                    error={Boolean(errors.email)}
                    helperText={errors.email || "Enter your email or NGO registration number (NGO-YYYY-XXXXX)"}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 2 }}
                  />
                  
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    error={Boolean(errors.password)}
                    helperText={errors.password}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={toggleShowPassword}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 1 }}
                  />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <FormControlLabel
                      control={
                        <Checkbox 
                          checked={rememberMe} 
                          onChange={handleRememberMeChange} 
                          color="primary" 
                        />
                      }
                      label="Remember me"
                    />
                    <Link to="/forgot-password" style={{ textDecoration: 'none' }}>
                      <Typography variant="body2" color="primary">
                        Forgot password?
                      </Typography>
                    </Link>
                  </Box>
                  
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={loading}
                    sx={{ 
                      mt: 2, 
                      mb: 3, 
                      py: 1.5,
                      position: 'relative',
                      overflow: 'hidden',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: `linear-gradient(90deg, transparent, ${alpha('#fff', 0.2)}, transparent)`,
                        transition: 'all 0.5s',
                      },
                      '&:hover::after': {
                        left: '100%',
                      },
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                  </Button>
                  
                  <Box sx={{ mt: 'auto', textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      Don't have an account?{' '}
                      <Link to="/register" style={{ textDecoration: 'none', color: theme.palette.primary.main, fontWeight: 600 }}>
                        Register here
                      </Link>
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Grid>
            
            {/* Right side - Image and Info */}
            <Grid 
              item 
              xs={12} 
              md={6} 
              sx={{ 
                display: { xs: 'none', md: 'block' },
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',

                  height: '100%',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  p: 4,
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h3" component="h2" fontWeight="bold" gutterBottom>
                  NGO SAATHI
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Empowering NGOs to Create Impact
                </Typography>
                <Divider sx={{ width: '60%', my: 3, borderColor: 'rgba(255,255,255,0.3)' }} />
                <Typography variant="body1" paragraph>
                  Manage donations, volunteers, and events all in one place.
                </Typography>
                <Typography variant="body1">
                  Your platform for social change.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
};

export default Login; 
