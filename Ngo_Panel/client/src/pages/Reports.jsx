import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Paper, 
  CircularProgress,
  Divider,
  Button,
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Tabs,
  Tab,
  Breadcrumbs,
  Link,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  IconButton
} from '@mui/material';
import {
  Home as HomeIcon,
  Assessment as AssessmentIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  DateRange as DateRangeIcon,
  Campaign as CampaignIcon,
  People as PeopleIcon,
  MonetizationOn as MonetizationOnIcon,
  Event as EventIcon,
  ArrowUpward as ArrowUpwardIcon
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useTheme, alpha } from '@mui/material/styles';

const Reports = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('impact');
  const [timeFrame, setTimeFrame] = useState('month');
  const [reportData, setReportData] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('ngoToken');
        if (!token) {
          navigate('/');
          return;
        }

        // Fetch report data based on type and timeframe
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/ngo-dashboard/reports?type=${reportType}&timeFrame=${timeFrame}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setReportData(response.data);
      } catch (error) {
        console.error('Error fetching report data:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('ngoToken');
          localStorage.removeItem('ngoInfo');
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [reportType, timeFrame, navigate]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleReportTypeChange = (event) => {
    setReportType(event.target.value);
  };

  const handleTimeFrameChange = (event) => {
    setTimeFrame(event.target.value);
  };

  const handleDownloadReport = () => {
    toast.success('Report download started');
    // Implement actual download functionality
  };

  const handleShareReport = () => {
    toast.success('Share dialog opened');
    // Implement actual share functionality
  };

  const handlePrintReport = () => {
    window.print();
  };

  // Sample data for demonstration
  const sampleDonationData = [
    { month: 'Jan', amount: 45000 },
    { month: 'Feb', amount: 52000 },
    { month: 'Mar', amount: 48000 },
    { month: 'Apr', amount: 61000 },
    { month: 'May', amount: 55000 },
    { month: 'Jun', amount: 67000 },
  ];

  const sampleVolunteerData = [
    { month: 'Jan', hours: 120 },
    { month: 'Feb', hours: 150 },
    { month: 'Mar', hours: 180 },
    { month: 'Apr', hours: 210 },
    { month: 'May', hours: 190 },
    { month: 'Jun', hours: 230 },
  ];

  const sampleBeneficiaryData = [
    { category: 'Education', count: 250 },
    { category: 'Healthcare', count: 180 },
    { category: 'Food', count: 320 },
    { category: 'Shelter', count: 150 },
    { category: 'Employment', count: 90 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Breadcrumbs 
            aria-label="breadcrumb"
            sx={{
              '& .MuiBreadcrumbs-separator': {
                mx: 1.5,
                color: alpha(theme.palette.text.primary, 0.4),
              }
            }}
          >
            <Link 
              underline="hover" 
              color="inherit" 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                fontWeight: 500,
                '&:hover': {
                  color: theme.palette.primary.main,
                }
              }}
              onClick={() => navigate('/dashboard')}
              style={{ cursor: 'pointer' }}
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Dashboard
            </Link>
            <Typography 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                fontWeight: 600,
                color: theme.palette.text.primary,
              }}
            >
              <AssessmentIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Impact Reports
            </Typography>
          </Breadcrumbs>
          <Typography 
            variant="h4" 
            component="h1" 
            fontWeight="bold"
            sx={{
              mt: 1,
              position: 'relative',
              display: 'inline-block',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.secondary.main} 80%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: -10,
                left: -15,
                width: 30,
                height: 30,
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)} 0%, ${alpha(theme.palette.primary.main, 0)} 80%)`,
                borderRadius: '50%',
                zIndex: -1,
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '40%',
                height: 3,
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, transparent)`,
                borderRadius: '2px',
              }
            }}
          >
            NGO Impact Reports
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton 
            onClick={handleDownloadReport} 
            title="Download Report"
            sx={{
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: '10px',
              padding: '10px',
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.2),
              }
            }}
          >
            <DownloadIcon />
          </IconButton>
          <IconButton 
            onClick={handleShareReport} 
            title="Share Report"
            sx={{
              backgroundColor: alpha(theme.palette.info.main, 0.1),
              borderRadius: '10px',
              padding: '10px',
              '&:hover': {
                backgroundColor: alpha(theme.palette.info.main, 0.2),
              }
            }}
          >
            <ShareIcon />
          </IconButton>
          <IconButton 
            onClick={handlePrintReport} 
            title="Print Report"
            sx={{
              backgroundColor: alpha(theme.palette.success.main, 0.1),
              borderRadius: '10px',
              padding: '10px',
              '&:hover': {
                backgroundColor: alpha(theme.palette.success.main, 0.2),
              }
            }}
          >
            <PrintIcon />
          </IconButton>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Report Controls */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3, 
            mb: 3,
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            background: `linear-gradient(to right, ${alpha(theme.palette.background.paper, 0.9)}, ${theme.palette.background.paper})`,
          }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel id="report-type-label">Report Type</InputLabel>
                  <Select
                    labelId="report-type-label"
                    id="report-type"
                    value={reportType}
                    label="Report Type"
                    onChange={handleReportTypeChange}
                    sx={{
                      borderRadius: '10px',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(theme.palette.primary.main, 0.2),
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(theme.palette.primary.main, 0.5),
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      }
                    }}
                  >
                    <MenuItem value="impact">Impact Overview</MenuItem>
                    <MenuItem value="donations">Donation Analytics</MenuItem>
                    <MenuItem value="volunteers">Volunteer Analytics</MenuItem>
                    <MenuItem value="events">Event Performance</MenuItem>
                    <MenuItem value="beneficiaries">Beneficiary Reach</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel id="time-frame-label">Time Frame</InputLabel>
                  <Select
                    labelId="time-frame-label"
                    id="time-frame"
                    value={timeFrame}
                    label="Time Frame"
                    onChange={handleTimeFrameChange}
                    sx={{
                      borderRadius: '10px',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(theme.palette.primary.main, 0.2),
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(theme.palette.primary.main, 0.5),
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      }
                    }}
                  >
                    <MenuItem value="week">Last Week</MenuItem>
                    <MenuItem value="month">Last Month</MenuItem>
                    <MenuItem value="quarter">Last Quarter</MenuItem>
                    <MenuItem value="year">Last Year</MenuItem>
                    <MenuItem value="custom">Custom Range</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <Button 
                  variant="contained" 
                  fullWidth
                  startIcon={<AssessmentIcon />}
                  sx={{
                    borderRadius: '10px',
                    height: '56px',
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
                    }
                  }}
                >
                  Generate Report
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Report Content */}
        <Grid item xs={12}>
          <Paper sx={{ p: 0 }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
            >
              <Tab icon={<AssessmentIcon />} label="Overview" />
              <Tab icon={<MonetizationOnIcon />} label="Donations" />
              <Tab icon={<PeopleIcon />} label="Volunteers" />
              <Tab icon={<CampaignIcon />} label="Campaigns" />
            </Tabs>
            <Divider />
            
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                {/* Overview Tab */}
                {tabValue === 0 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Typography variant="h5" gutterBottom>
                        Impact Summary
                      </Typography>
                      <Typography variant="body1" paragraph>
                        This report provides an overview of your NGO's impact across various dimensions including donations, volunteer engagement, beneficiary reach, and campaign effectiveness.
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Donation Trends" />
                        <CardContent sx={{ height: 300 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={sampleDonationData}
                              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                              <Legend />
                              <Line type="monotone" dataKey="amount" stroke="#0088FE" activeDot={{ r: 8 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Beneficiary Distribution" />
                        <CardContent sx={{ height: 300 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={sampleBeneficiaryData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="count"
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              >
                                {sampleBeneficiaryData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip formatter={(value) => [`${value} beneficiaries`, 'Count']} />
                            </PieChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Card>
                        <CardHeader title="Key Impact Metrics" />
                        <CardContent>
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">₹320,000</Typography>
                                <Typography variant="body1">Total Donations</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">1,080</Typography>
                                <Typography variant="body1">Volunteer Hours</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">990</Typography>
                                <Typography variant="body1">Beneficiaries</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">12</Typography>
                                <Typography variant="body1">Active Campaigns</Typography>
                              </Paper>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}
                
                {/* Donations Tab */}
                {tabValue === 1 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Typography variant="h5" gutterBottom>
                        Donation Analysis
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Card>
                        <CardHeader title="Monthly Donation Trends" />
                        <CardContent sx={{ height: 400 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={sampleDonationData}
                              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                              <Legend />
                              <Bar dataKey="amount" fill="#0088FE" name="Donation Amount" />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Donation Sources" />
                        <CardContent>
                          <List>
                            <ListItem>
                              <ListItemIcon>
                                <MonetizationOnIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Individual Donors" 
                                secondary="₹180,000 (56%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <MonetizationOnIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Corporate Sponsors" 
                                secondary="₹95,000 (30%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <MonetizationOnIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Grants" 
                                secondary="₹35,000 (11%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <MonetizationOnIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Other Sources" 
                                secondary="₹10,000 (3%)" 
                              />
                            </ListItem>
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Top Campaigns by Donations" />
                        <CardContent>
                          <List>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Education for All" 
                                secondary="₹85,000 (26.5%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Clean Water Initiative" 
                                secondary="₹65,000 (20.3%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Healthcare Access" 
                                secondary="₹55,000 (17.2%)" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Women Empowerment" 
                                secondary="₹45,000 (14.1%)" 
                              />
                            </ListItem>
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}
                
                {/* Volunteers Tab */}
                {tabValue === 2 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Typography variant="h5" gutterBottom>
                        Volunteer Engagement
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Card>
                        <CardHeader title="Volunteer Hours Contributed" />
                        <CardContent sx={{ height: 400 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={sampleVolunteerData}
                              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip formatter={(value) => [`${value} hours`, 'Hours']} />
                              <Legend />
                              <Line type="monotone" dataKey="hours" stroke="#00C49F" activeDot={{ r: 8 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Volunteer Demographics" />
                        <CardContent>
                          <List>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Age Group" 
                                secondary="18-25: 40%, 26-35: 30%, 36-50: 20%, 50+: 10%" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Gender Distribution" 
                                secondary="Female: 55%, Male: 43%, Other: 2%" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Occupation" 
                                secondary="Students: 35%, Professionals: 45%, Retired: 10%, Others: 10%" 
                              />
                            </ListItem>
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardHeader title="Volunteer Retention" />
                        <CardContent>
                          <List>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="New Volunteers" 
                                secondary="25 joined in the last month" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Retention Rate" 
                                secondary="78% of volunteers remain active after 6 months" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <PeopleIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Average Engagement" 
                                secondary="12 hours per volunteer per month" 
                              />
                            </ListItem>
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}
                
                {/* Campaigns Tab */}
                {tabValue === 3 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Typography variant="h5" gutterBottom>
                        Campaign Performance
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Card>
                        <CardHeader title="Campaign Success Rates" />
                        <CardContent>
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">12</Typography>
                                <Typography variant="body1">Active Campaigns</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">8</Typography>
                                <Typography variant="body1">Completed Campaigns</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">75%</Typography>
                                <Typography variant="body1">Target Achievement</Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h4" color="primary">990</Typography>
                                <Typography variant="body1">Beneficiaries Reached</Typography>
                              </Paper>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Card>
                        <CardHeader title="Campaign Impact Metrics" />
                        <CardContent>
                          <List>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Education for All" 
                                secondary="250 children provided with educational materials and support" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Clean Water Initiative" 
                                secondary="5 villages (approx. 320 people) now have access to clean drinking water" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Healthcare Access" 
                                secondary="180 individuals received free health check-ups and medicines" 
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon>
                                <CampaignIcon />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Women Empowerment" 
                                secondary="120 women trained in vocational skills, 45 started small businesses" 
                              />
                            </ListItem>
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Report Summary Cards */}
        <Grid item xs={12}>
          <Box sx={{ mb: 4 }}>
            <Typography 
              variant="h5" 
              component="h2" 
              fontWeight="bold" 
              sx={{ 
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.secondary.main} 80%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -4,
                  left: 0,
                  width: '30%',
                  height: 2,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main}, transparent)`,
                  borderRadius: '2px',
                }
              }}
            >
              Key Performance Indicators
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                        mr: 2
                      }}
                    >
                      <MonetizationOnIcon />
                    </Box>
                    <Typography variant="h6" fontWeight="bold">Total Donations</Typography>
                  </Box>
                  <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>₹2.4M</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                      <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />
                      12.5%
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>vs last {timeFrame}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        backgroundColor: alpha(theme.palette.success.main, 0.1),
                        color: theme.palette.success.main,
                        mr: 2
                      }}
                    >
                      <PeopleIcon />
                    </Box>
                    <Typography variant="h6" fontWeight="bold">Volunteers</Typography>
                  </Box>
                  <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>128</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                      <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />
                      8.2%
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>vs last {timeFrame}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        backgroundColor: alpha(theme.palette.info.main, 0.1),
                        color: theme.palette.info.main,
                        mr: 2
                      }}
                    >
                      <EventIcon />
                    </Box>
                    <Typography variant="h6" fontWeight="bold">Events</Typography>
                  </Box>
                  <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>24</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                      <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />
                      15.0%
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>vs last {timeFrame}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        backgroundColor: alpha(theme.palette.warning.main, 0.1),
                        color: theme.palette.warning.main,
                        mr: 2
                      }}
                    >
                      <CampaignIcon />
                    </Box>
                    <Typography variant="h6" fontWeight="bold">Beneficiaries</Typography>
                  </Box>
                  <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>1,250</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                      <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />
                      18.7%
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>vs last {timeFrame}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Charts Section */}
        <Grid item xs={12}>
          <Box sx={{ mb: 4 }}>
            <Typography 
              variant="h5" 
              component="h2" 
              fontWeight="bold" 
              sx={{ 
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.secondary.main} 80%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -4,
                  left: 0,
                  width: '30%',
                  height: 2,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main}, transparent)`,
                  borderRadius: '2px',
                }
              }}
            >
              Detailed Analytics
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ 
                height: '100%',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardHeader 
                  title={
                    <Typography variant="h6" fontWeight="bold">
                      Donation Trends
                    </Typography>
                  }
                  subheader="Monthly donation amounts"
                  sx={{ 
                    pb: 0,
                    '& .MuiCardHeader-subheader': {
                      color: alpha(theme.palette.text.secondary, 0.8),
                    }
                  }}
                />
                <CardContent sx={{ height: 350, pt: 1 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={sampleDonationData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                      <defs>
                        <linearGradient id="colorDonation" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="month" 
                        tick={{ fill: theme.palette.text.secondary }}
                        axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.3) }}
                      />
                      <YAxis 
                        tick={{ fill: theme.palette.text.secondary }}
                        axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.3) }}
                        tickFormatter={(value) => `₹${value/1000}k`}
                      />
                      <Tooltip 
                        formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']}
                        contentStyle={{
                          borderRadius: '8px',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                          border: 'none',
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="amount" 
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        dot={{ r: 6, strokeWidth: 2 }}
                        activeDot={{ r: 8, strokeWidth: 0, fill: theme.palette.primary.main }}
                        fillOpacity={1}
                        fill="url(#colorDonation)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ 
                height: '100%',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardHeader 
                  title={
                    <Typography variant="h6" fontWeight="bold">
                      Beneficiary Distribution
                    </Typography>
                  }
                  subheader="By category"
                  sx={{ 
                    pb: 0,
                    '& .MuiCardHeader-subheader': {
                      color: alpha(theme.palette.text.secondary, 0.8),
                    }
                  }}
                />
                <CardContent sx={{ height: 350, pt: 1 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sampleBeneficiaryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={120}
                        innerRadius={60}
                        fill="#8884d8"
                        dataKey="count"
                        paddingAngle={2}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {sampleBeneficiaryData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[index % COLORS.length]} 
                            stroke={theme.palette.background.paper}
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value} beneficiaries`, 'Count']}
                        contentStyle={{
                          borderRadius: '8px',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                          border: 'none',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12}>
              <Card sx={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)',
                }
              }}>
                <CardHeader 
                  title={
                    <Typography variant="h6" fontWeight="bold">
                      Volunteer Hours
                    </Typography>
                  }
                  subheader="Monthly volunteer contribution"
                  sx={{ 
                    pb: 0,
                    '& .MuiCardHeader-subheader': {
                      color: alpha(theme.palette.text.secondary, 0.8),
                    }
                  }}
                />
                <CardContent sx={{ height: 350, pt: 1 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={sampleVolunteerData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                      <XAxis 
                        dataKey="month" 
                        tick={{ fill: theme.palette.text.secondary }}
                        axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.3) }}
                      />
                      <YAxis 
                        tick={{ fill: theme.palette.text.secondary }}
                        axisLine={{ stroke: alpha(theme.palette.text.secondary, 0.3) }}
                      />
                      <Tooltip 
                        formatter={(value) => [`${value} hours`, 'Volunteer Time']}
                        contentStyle={{
                          borderRadius: '8px',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                          border: 'none',
                        }}
                      />
                      <Legend />
                      <defs>
                        <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0.2}/>
                        </linearGradient>
                      </defs>
                      <Bar 
                        dataKey="hours" 
                        fill="url(#colorHours)" 
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Reports; 