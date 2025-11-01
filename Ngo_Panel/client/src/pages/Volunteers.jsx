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
  Button,
  Card,
  CardContent,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  Avatar,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccessTime as AccessTimeIcon,
  Event as EventIcon
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';

const Volunteers = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [volunteers, setVolunteers] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalVolunteers, setTotalVolunteers] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [sortField, setSortField] = useState('joinedDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    if (!token) {
      navigate('/');
      return;
    }

    const fetchVolunteers = async () => {
      try {
        setLoading(true);
        
        // Determine status based on tab value
        const status = tabValue === 0 ? 'all' : 
                      tabValue === 1 ? 'Active' : 
                      tabValue === 2 ? 'Pending' : 'Inactive';
        
        // Fetch volunteers from API
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo/volunteers${status !== 'all' ? `/status/${status}` : ''}`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
            page: page + 1, // API might be 1-indexed
            limit: rowsPerPage,
            search: searchQuery,
            sortBy: sortField,
            sortDirection
          }
        });
        
        setVolunteers(response.data);
        setTotalVolunteers(response.data.length); // Adjust if your API returns total count separately
      } catch (error) {
        console.error('Error fetching volunteers:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('ngoToken');
          localStorage.removeItem('ngoInfo');
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchVolunteers();
  }, [navigate, page, rowsPerPage, searchQuery, tabValue, sortField, sortDirection]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setPage(0);
  };

  const handleAddHours = (volunteerId) => {
    navigate(`/volunteers/${volunteerId}/hours`);
  };

  const handleAssignEvent = (volunteerId) => {
    navigate(`/volunteers/${volunteerId}/assign`);
  };

  const handleDeleteVolunteer = async (volunteerId) => {
    if (window.confirm('Are you sure you want to delete this volunteer?')) {
      try {
        const token = localStorage.getItem('ngoToken');
        await axios.delete(`${import.meta.env.VITE_API_URL}/ngo/volunteers/${volunteerId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        // Remove volunteer from state
        setVolunteers(volunteers.filter(volunteer => volunteer._id !== volunteerId));
        toast.success('Volunteer deleted successfully');
      } catch (error) {
        console.error('Error deleting volunteer:', error);
        toast.error('Failed to delete volunteer. Please try again.');
      }
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Inactive':
        return 'default';
      case 'Rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading && volunteers.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography 
          variant="h4" 
          component="h1"
          fontWeight="bold"
          sx={{
            position: 'relative',
            display: 'inline-block',
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.secondary.main} 80%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1,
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
          Volunteer Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={() => navigate('/volunteers/new')}
          sx={{
            borderRadius: '10px',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          Add Volunteer
        </Button>
      </Box>

      <Card sx={{ 
        mb: 4,
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        transition: 'transform 0.3s, box-shadow 0.3s',
        '&:hover': {
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.12)',
        }
      }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search by name, email, or skills"
                value={searchQuery}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: '10px',
                    '& fieldset': {
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                    },
                    '&:hover fieldset': {
                      borderColor: alpha(theme.palette.primary.main, 0.5),
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <IconButton 
                  sx={{
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    borderRadius: '10px',
                    padding: '8px',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.2),
                    }
                  }}
                >
                  <FilterListIcon />
                </IconButton>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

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
          Volunteer Records
        </Typography>
        
        <Paper sx={{ 
          mb: 4,
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                fontWeight: 600,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              },
              '& .Mui-selected': {
                color: `${theme.palette.primary.main} !important`,
              },
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              }
            }}
          >
            <Tab label="All Volunteers" />
            <Tab label="Active" />
            <Tab label="Pending" />
            <Tab label="Inactive" />
          </Tabs>
        </Paper>
      </Box>

      <TableContainer component={Paper} sx={{ 
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden',
      }}>
        <Table>
          <TableHead>
            <TableRow sx={{ 
              backgroundColor: alpha(theme.palette.primary.main, 0.05),
              '& th': { 
                fontWeight: 'bold',
                color: theme.palette.text.primary,
              }
            }}>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('name')}>
                  Volunteer
                  {sortField === 'name' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('skills')}>
                  Skills
                  {sortField === 'skills' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('hours')}>
                  Hours
                  {sortField === 'hours' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('joinDate')}>
                  Join Date
                  {sortField === 'joinDate' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('status')}>
                  Status
                  {sortField === 'status' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} />
                </TableCell>
              </TableRow>
            ) : volunteers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body1" sx={{ py: 3 }}>No volunteers found</Typography>
                </TableCell>
              </TableRow>
            ) : (
              volunteers.map((volunteer) => (
                <TableRow 
                  key={volunteer._id}
                  sx={{ 
                    '&:hover': { 
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                      transition: 'background-color 0.2s ease',
                    },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar 
                        src={volunteer.avatar} 
                        alt={volunteer.name}
                        sx={{ 
                          mr: 2,
                          bgcolor: volunteer.avatar ? 'transparent' : alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                        }}
                      >
                        {volunteer.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">{volunteer.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{volunteer.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {volunteer.skills?.map((skill, index) => (
                        <Chip 
                          key={index} 
                          label={skill} 
                          size="small" 
                          sx={{ 
                            borderRadius: '6px',
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                            fontWeight: 'medium',
                          }}
                        />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {volunteer.volunteerHours?.total || 0} hrs
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(volunteer.joinedDate)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={volunteer.status} 
                      size="small"
                      sx={{
                        backgroundColor: alpha(getStatusColor(volunteer.status), 0.1),
                        color: getStatusColor(volunteer.status),
                        fontWeight: 'medium',
                        borderRadius: '6px',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Add Hours">
                        <IconButton 
                          size="small" 
                          onClick={() => handleAddHours(volunteer._id)}
                          sx={{ 
                            backgroundColor: alpha(theme.palette.info.main, 0.1),
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.info.main, 0.2),
                            }
                          }}
                        >
                          <AccessTimeIcon fontSize="small" color="info" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Assign to Event">
                        <IconButton 
                          size="small" 
                          onClick={() => handleAssignEvent(volunteer._id)}
                          sx={{ 
                            backgroundColor: alpha(theme.palette.success.main, 0.1),
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.success.main, 0.2),
                            }
                          }}
                        >
                          <EventIcon fontSize="small" color="success" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton 
                          size="small" 
                          onClick={() => navigate(`/volunteers/${volunteer._id}/edit`)}
                          sx={{ 
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.2),
                            }
                          }}
                        >
                          <EditIcon fontSize="small" color="primary" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small" 
                          onClick={() => handleDeleteVolunteer(volunteer._id)}
                          sx={{ 
                            backgroundColor: alpha(theme.palette.error.main, 0.1),
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.error.main, 0.2),
                            }
                          }}
                        >
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalVolunteers}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Container>
  );
};

export default Volunteers; 