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
  CardMedia,
  CardActions,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  Divider,
  Stack,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Modal,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  People as PeopleIcon,
  CalendarToday as CalendarTodayIcon,
  LocationOn as LocationOnIcon,
  AccessTime as AccessTimeIcon,
  EventAvailable as EventAvailableIcon,
  EventBusy as EventBusyIcon,
  EventNote as EventNoteIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';

// Import EventCard component
import EventCard from '../components/EventCard';

const Events = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [filterOptions, setFilterOptions] = useState({
    category: 'all',
    status: 'all',
    date: 'all',
  });
  const [activeFilters, setActiveFilters] = useState(0);
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    category: 'Awareness',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    location: {
      type: 'Physical',
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        postalCode: ''
      },
      virtualLink: ''
    },
    images: {
      coverImage: '',
      gallery: []
    },
    capacity: 0,
    status: 'Draft'
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    if (!token) {
      navigate('/');
      return;
    }

    const fetchEvents = async () => {
      try {
        setLoading(true);
        
        const token = localStorage.getItem('ngoToken');
        const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
        const registrationNumber = ngoInfo.registrationNumber;
        
        if (!registrationNumber) {
          console.error('NGO registration number not found in local storage');
          toast.error('NGO information missing. Please log in again.');
          navigate('/');
          return;
        }
        
        // Define headers conditionally based on token
        let headers = {};
        if (token) {
          headers = { Authorization: `Bearer ${token}` };
        }
        
        let allEvents = [];
        
        // Determine endpoint based on tab value
        let endpoint;
        switch (tabValue) {
          case 0: // All
            endpoint = '/ngo-dashboard/events';
            break;
          case 1: // Upcoming
            endpoint = '/ngo-dashboard/events/upcoming';
            break;
          case 2: // Ongoing
            endpoint = '/ngo-dashboard/events/ongoing';
            break;
          case 3: // Past
            endpoint = '/ngo-dashboard/events/past';
            break;
          default:
            endpoint = '/ngo-dashboard/events';
        }
        
        // Try protected route first
        try {
          console.log(`Fetching from protected route: ${endpoint}`);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`, {
            headers
          });
          
          if (response.data) {
            // Check if response.data is an array or has an events property
            if (Array.isArray(response.data)) {
              console.log(`Found ${response.data.length} events from protected route (array)`);
              allEvents = [...allEvents, ...response.data];
            } else if (response.data.events && Array.isArray(response.data.events)) {
              console.log(`Found ${response.data.events.length} events from protected route (events property)`);
              allEvents = [...allEvents, ...response.data.events];
            } else {
              console.log('Protected route response format:', response.data);
            }
          }
        } catch (protectedRouteError) {
          console.error('Protected route events fetch failed:', protectedRouteError);
        }
        
        // If no events found, try direct MongoDB access
        if (allEvents.length === 0) {
          try {
            let mongoDbEndpoint;
            switch (tabValue) {
              case 0: // All
                mongoDbEndpoint = '/api/mongodb/events';
                break;
              case 1: // Upcoming
                mongoDbEndpoint = '/api/mongodb/events/upcoming';
                break;
              default:
                mongoDbEndpoint = '/api/mongodb/events';
            }
            
            console.log(`Fetching from MongoDB direct access: ${mongoDbEndpoint}`);
            const mongoDbResponse = await axios.get(`${import.meta.env.VITE_API_URL}${mongoDbEndpoint}`);
            
            if (mongoDbResponse.data) {
              // Check if mongoDbResponse.data is an array or has an events property
              if (Array.isArray(mongoDbResponse.data)) {
                console.log(`Found ${mongoDbResponse.data.length} events from MongoDB direct access (array)`);
                allEvents = [...allEvents, ...mongoDbResponse.data];
              } else if (mongoDbResponse.data.events && Array.isArray(mongoDbResponse.data.events)) {
                console.log(`Found ${mongoDbResponse.data.events.length} events from MongoDB direct access (events property)`);
                allEvents = [...allEvents, ...mongoDbResponse.data.events];
              } else {
                console.log('MongoDB response format:', mongoDbResponse.data);
              }
            }
          } catch (mongoDbError) {
            console.error('MongoDB direct events fetch failed:', mongoDbError);
          }
        }
        
        // Filter events by NGO registration number first
        console.log(`Filtering events for NGO registration number: ${registrationNumber}`);
        let filteredEvents = allEvents.filter(event => event.registrationNumber === registrationNumber);
        console.log(`Found ${filteredEvents.length} events for this NGO after filtering by registration number`);
        
        // Final safety check in case we still have an object with events property
        if (filteredEvents && !Array.isArray(filteredEvents) && filteredEvents.events && Array.isArray(filteredEvents.events)) {
          console.log('Response still contains events property, extracting events array');
          filteredEvents = filteredEvents.events.filter(event => event.registrationNumber === registrationNumber);
        } else if (!Array.isArray(filteredEvents)) {
          console.error('Expected events array but received:', filteredEvents);
          filteredEvents = []; // Default to empty array if data is not in expected format
        }
        
        // Filter by category if specified
        if (filterOptions.category !== 'all') {
          filteredEvents = filteredEvents.filter(event => 
            event.category === filterOptions.category
          );
        }
        
        // Filter by status if set
        if (filterOptions.status !== 'all') {
          filteredEvents = filteredEvents.filter(event => 
            event.status === filterOptions.status
          );
        }
        
        // Filter by date range if set
        if (filterOptions.date === 'today') {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          
          filteredEvents = filteredEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return eventDate >= today && eventDate < tomorrow;
          });
        } else if (filterOptions.date === 'week') {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const nextWeek = new Date(today);
          nextWeek.setDate(nextWeek.getDate() + 7);
          
          filteredEvents = filteredEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return eventDate >= today && eventDate < nextWeek;
          });
        } else if (filterOptions.date === 'month') {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const nextMonth = new Date(today);
          nextMonth.setMonth(nextMonth.getMonth() + 1);
          
          filteredEvents = filteredEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return eventDate >= today && eventDate < nextMonth;
          });
        }
        
        // Apply search query if it exists
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filteredEvents = filteredEvents.filter(event => 
            event.title.toLowerCase().includes(query) || 
            event.description.toLowerCase().includes(query) || 
            event.category.toLowerCase().includes(query) ||
            (event.location?.address?.city && event.location.address.city.toLowerCase().includes(query)) ||
            (event.location?.address?.country && event.location.address.country.toLowerCase().includes(query)) ||
            (event.shortDescription && event.shortDescription.toLowerCase().includes(query))
          );
        }
        
        console.log(`Total events after filtering: ${filteredEvents.length}`);
        setEvents(filteredEvents);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching events:', error);
        setEvents([]);
        setLoading(false);
        toast.error('Failed to fetch events');
      }
    };

    fetchEvents();
  }, [navigate, tabValue, searchQuery, filterOptions]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleMenuOpen = (event, eventId) => {
    setAnchorEl(event.currentTarget);
    setSelectedEventId(eventId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedEventId(null);
  };

  const handleEditEvent = () => {
    navigate(`/events/${selectedEventId}`);
    handleMenuClose();
  };

  const handleDeleteEvent = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const token = localStorage.getItem('ngoToken');
        const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
        const registrationNumber = ngoInfo.registrationNumber;
        
        if (!registrationNumber) {
          toast.error('NGO information missing. Please log in again.');
          navigate('/');
          return;
        }
        
        // Find the event to verify it belongs to this NGO
        const eventToDelete = events.find(event => event._id === selectedEventId);
        
        if (!eventToDelete) {
          toast.error('Event not found.');
          handleMenuClose();
          return;
        }
        
        if (eventToDelete.registrationNumber !== registrationNumber) {
          toast.error('You do not have permission to delete this event.');
          handleMenuClose();
          return;
        }
        
        await axios.delete(`${import.meta.env.VITE_API_URL}/ngo-dashboard/events/${selectedEventId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        // Remove event from state
        setEvents(events.filter(event => event._id !== selectedEventId));
        toast.success('Event deleted successfully');
      } catch (error) {
        console.error('Error deleting event:', error);
        toast.error('Failed to delete event. Please try again.');
      }
    }
    handleMenuClose();
  };

  const handleViewVolunteers = () => {
    navigate(`/events/${selectedEventId}/volunteers`);
    handleMenuClose();
  };

  const handleViewRegistrations = () => {
    navigate(`/events/${selectedEventId}/registrations`);
    handleMenuClose();
  };

  const handleUpdateStatus = async (status) => {
    try {
      const token = localStorage.getItem('ngoToken');
      const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
      const registrationNumber = ngoInfo.registrationNumber;
      
      if (!registrationNumber) {
        toast.error('NGO information missing. Please log in again.');
        navigate('/');
        return;
      }
      
      // Find the event to verify it belongs to this NGO
      const eventToUpdate = events.find(event => event._id === selectedEventId);
      
      if (!eventToUpdate) {
        toast.error('Event not found.');
        handleMenuClose();
        return;
      }
      
      if (eventToUpdate.registrationNumber !== registrationNumber) {
        toast.error('You do not have permission to update this event.');
        handleMenuClose();
        return;
      }
      
      await axios.patch(`${import.meta.env.VITE_API_URL}/ngo-dashboard/events/${selectedEventId}/status`, 
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Update event status in local state
      setEvents(events.map(event => 
        event._id === selectedEventId 
          ? { ...event, status }
          : event
      ));
      
      toast.success(`Event status updated to ${status}`);
    } catch (error) {
      console.error('Error updating event status:', error);
      toast.error('Failed to update event status. Please try again.');
    }
    
    handleMenuClose();
  };

  // Modal handlers
  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEventData({
      title: '',
      description: '',
      shortDescription: '',
      category: 'Awareness',
      startDate: '',
      endDate: '',
      startTime: '',
      endTime: '',
      location: {
        type: 'Physical',
        address: {
          street: '',
          city: '',
          state: '',
          country: '',
          postalCode: ''
        },
        virtualLink: ''
      },
      images: {
        coverImage: '',
        gallery: []
      },
      capacity: 0,
      status: 'Draft'
    });
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const parts = name.split('.');
      if (parts.length === 2) {
        // Handle nested object with one level (e.g., location.type)
        setEventData({
          ...eventData,
          [parts[0]]: {
            ...eventData[parts[0]],
            [parts[1]]: value
          }
        });
      } else if (parts.length === 3) {
        // Handle nested object with two levels (e.g., location.address.city)
        setEventData({
          ...eventData,
          [parts[0]]: {
            ...eventData[parts[0]],
            [parts[1]]: {
              ...eventData[parts[0]][parts[1]],
              [parts[2]]: value
            }
          }
        });
      }
    } else {
      // Handle top-level fields
      setEventData({
        ...eventData,
        [name]: value
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!eventData.title) newErrors.title = 'Title is required';
    if (!eventData.description) newErrors.description = 'Description is required';
    if (!eventData.shortDescription) newErrors.shortDescription = 'Short description is required';
    if (eventData.shortDescription.length > 200) newErrors.shortDescription = 'Short description must be less than 200 characters';
    if (!eventData.startDate) newErrors.startDate = 'Start date is required';
    if (!eventData.endDate) newErrors.endDate = 'End date is required';
    if (!eventData.startTime) newErrors.startTime = 'Start time is required';
    if (!eventData.endTime) newErrors.endTime = 'End time is required';
    if (!eventData.images.coverImage) newErrors['images.coverImage'] = 'Cover image URL is required';
    
    if (eventData.location.type === 'Physical' || eventData.location.type === 'Hybrid') {
      if (!eventData.location.address.city) newErrors['location.address.city'] = 'City is required for physical events';
      if (!eventData.location.address.country) newErrors['location.address.country'] = 'Country is required for physical events';
    }
    
    if (eventData.location.type === 'Virtual' || eventData.location.type === 'Hybrid') {
      if (!eventData.location.virtualLink) newErrors['location.virtualLink'] = 'Virtual link is required for virtual events';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('ngoToken');
      const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
      const registrationNumber = ngoInfo.registrationNumber;
      
      if (!registrationNumber) {
        toast.error('NGO information missing. Please log in again.');
        navigate('/');
        return;
      }
      
      // Add registration number to event data
      const eventDataWithNgoInfo = {
        ...eventData,
        registrationNumber
      };
      
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/ngo-dashboard/events`,
        eventDataWithNgoInfo,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      console.log('Event created:', response.data);
      toast.success('Event created successfully');
      
      // Reset form and close modal
      setEventData({
        title: '',
        description: '',
        shortDescription: '',
        category: 'Awareness',
        startDate: '',
        endDate: '',
        startTime: '',
        endTime: '',
        location: {
          type: 'Physical',
          address: {
            street: '',
            city: '',
            state: '',
            country: '',
            postalCode: ''
          },
          virtualLink: ''
        },
        images: {
          coverImage: '',
          gallery: []
        },
        capacity: 0,
        status: 'Draft'
      });
      setOpenModal(false);
      
      // Refresh events
      setTabValue(0); // Reset to "All" tab
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Format time
  const formatTime = (timeString) => {
    return timeString.substring(0, 5); // Assuming format is "HH:MM:SS"
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled':
        return 'primary';
      case 'Ongoing':
        return 'success';
      case 'Completed':
        return 'info';
      case 'Cancelled':
        return 'error';
      case 'Draft':
        return 'warning';
      default:
        return 'primary';
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Scheduled':
        return <EventAvailableIcon fontSize="small" />;
      case 'Ongoing':
        return <EventNoteIcon fontSize="small" />;
      case 'Completed':
        return <EventAvailableIcon fontSize="small" />;
      case 'Cancelled':
        return <EventBusyIcon fontSize="small" />;
      case 'Draft':
        return <EventNoteIcon fontSize="small" />;
      default:
        return <EventNoteIcon fontSize="small" />;
    }
  };

  // Filter menu handlers
  const handleFilterMenuOpen = (event) => {
    setFilterMenuAnchor(event.currentTarget);
  };

  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null);
  };

  const handleFilterChange = (type, value) => {
    const newFilterOptions = {
      ...filterOptions,
      [type]: value
    };
    
    // Count active filters (excluding 'all' values)
    let activeCount = 0;
    Object.entries(newFilterOptions).forEach(([key, val]) => {
      if (val !== 'all') activeCount++;
    });
    
    setActiveFilters(activeCount);
    setFilterOptions(newFilterOptions);
    handleFilterMenuClose();
  };

  const clearFilters = () => {
    setFilterOptions({
      category: 'all',
      status: 'all',
      date: 'all',
    });
    setActiveFilters(0);
    handleFilterMenuClose();
  };

  if (loading && events.length === 0) {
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
          Event Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleOpenModal}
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
          Create Event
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
            <Grid item xs={12} md={7}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search events by title, description, location, or category..."
                value={searchQuery}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton 
                        onClick={() => setSearchQuery('')}
                        size="small"
                        aria-label="clear search"
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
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
            <Grid item xs={12} md={5}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button
                  variant={activeFilters > 0 ? "contained" : "outlined"}
                  startIcon={<FilterListIcon />}
                  endIcon={activeFilters > 0 ? <Chip 
                    label={activeFilters} 
                    size="small" 
                    color="secondary"
                    sx={{ height: 20, minWidth: 20, ml: -0.5 }} 
                  /> : null}
                  onClick={handleFilterMenuOpen}
                  color={activeFilters > 0 ? "primary" : "inherit"}
                  sx={{
                    borderRadius: '10px',
                    bgcolor: activeFilters > 0 ? theme.palette.primary.main : 'transparent',
                    '&:hover': {
                      bgcolor: activeFilters > 0 ? theme.palette.primary.dark : alpha(theme.palette.primary.main, 0.1),
                    },
                    transition: 'all 0.2s'
                  }}
                >
                  Filters
                </Button>
              </Box>
            </Grid>
            {/* Filter chips to show which filters are active */}
            {activeFilters > 0 && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  {filterOptions.category !== 'all' && (
                    <Chip 
                      label={`Category: ${filterOptions.category}`} 
                      size="small" 
                      onDelete={() => handleFilterChange('category', 'all')}
                      color="primary"
                      variant="outlined"
                    />
                  )}
                  {filterOptions.status !== 'all' && (
                    <Chip 
                      label={`Status: ${filterOptions.status}`} 
                      size="small" 
                      onDelete={() => handleFilterChange('status', 'all')}
                      color="primary"
                      variant="outlined"
                    />
                  )}
                  {filterOptions.date !== 'all' && (
                    <Chip 
                      label={`Date: ${filterOptions.date === 'today' ? 'Today' : 
                                    filterOptions.date === 'week' ? 'This Week' : 
                                    'This Month'}`} 
                      size="small" 
                      onDelete={() => handleFilterChange('date', 'all')}
                      color="primary"
                      variant="outlined"
                    />
                  )}
                  {activeFilters > 1 && (
                    <Chip 
                      label="Clear All Filters" 
                      size="small" 
                      onDelete={clearFilters}
                      color="secondary"
                    />
                  )}
                </Box>
              </Grid>
            )}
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
          Event Calendar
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
            <Tab label="All Events" />
            <Tab label="Upcoming" />
            <Tab label="Ongoing" />
            <Tab label="Past" />
          </Tabs>
        </Paper>
      </Box>

      {events.length === 0 ? (
        <Paper sx={{ 
          p: 4, 
          textAlign: 'center',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          background: `linear-gradient(to bottom, ${alpha(theme.palette.background.paper, 0.8)}, ${theme.palette.background.paper})`,
        }}>
          <Typography variant="h6" color="textSecondary" sx={{ fontWeight: 'medium' }}>
            No events found
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {tabValue === 0 ? 'Create your first event to get started' : 
             tabValue === 1 ? 'No upcoming events scheduled' : 
             tabValue === 2 ? 'No ongoing events at the moment' : 'No past events'}
          </Typography>
          {tabValue === 0 && (
            <Button 
              variant="contained" 
              color="primary"
              sx={{
                mt: 3,
                borderRadius: '10px',
                boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
                }
              }}
              onClick={handleOpenModal}
              startIcon={<AddIcon />}
            >
              Create Event
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {events.map((event) => (
            <Grid item xs={12} md={6} lg={4} key={event._id}>
              <EventCard 
                key={event._id}
                event={event}
                onEdit={() => navigate(`/events/${event._id}/edit`)}
                onDelete={() => {
                  setSelectedEventId(event._id);
                  handleDeleteEvent();
                }}
                onViewVolunteers={() => navigate(`/events/${event._id}/volunteers`)}
                onViewRegistrations={() => navigate(`/events/${event._id}/registrations`)}
                onUpdateStatus={(status) => {
                  setSelectedEventId(event._id);
                  handleUpdateStatus(status);
                }}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Event Modal */}
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="create-event-modal"
      >
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '90%', sm: '80%', md: '70%' },
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
          maxHeight: '90vh',
          overflow: 'auto'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" component="h2">
              Create New Event
            </Typography>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          <Divider sx={{ mb: 3 }} />
          
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Basic Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Basic Information
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Event Title"
                  name="title"
                  value={eventData.title}
                  onChange={handleInputChange}
                  error={!!errors.title}
                  helperText={errors.title}
                  required
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Short Description"
                  name="shortDescription"
                  value={eventData.shortDescription}
                  onChange={handleInputChange}
                  error={!!errors.shortDescription}
                  helperText={errors.shortDescription || 'Maximum 200 characters'}
                  required
                  inputProps={{ maxLength: 200 }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Description"
                  name="description"
                  value={eventData.description}
                  onChange={handleInputChange}
                  multiline
                  rows={4}
                  error={!!errors.description}
                  helperText={errors.description}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={eventData.category}
                    onChange={handleInputChange}
                    label="Category"
                  >
                    <MenuItem value="Fundraiser">Fundraiser</MenuItem>
                    <MenuItem value="Awareness">Awareness</MenuItem>
                    <MenuItem value="Community Service">Community Service</MenuItem>
                    <MenuItem value="Workshop">Workshop</MenuItem>
                    <MenuItem value="Training">Training</MenuItem>
                    <MenuItem value="Conference">Conference</MenuItem>
                    <MenuItem value="Volunteer Drive">Volunteer Drive</MenuItem>
                    <MenuItem value="Others">Others</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Capacity"
                  name="capacity"
                  type="number"
                  value={eventData.capacity}
                  onChange={handleInputChange}
                  InputProps={{ inputProps: { min: 0 } }}
                />
              </Grid>
              
              {/* Date and Time */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Date and Time
                </Typography>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Start Date"
                  name="startDate"
                  type="date"
                  value={eventData.startDate}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.startDate}
                  helperText={errors.startDate}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="End Date"
                  name="endDate"
                  type="date"
                  value={eventData.endDate}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.endDate}
                  helperText={errors.endDate}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Start Time"
                  name="startTime"
                  type="time"
                  value={eventData.startTime}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.startTime}
                  helperText={errors.startTime}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="End Time"
                  name="endTime"
                  type="time"
                  value={eventData.endTime}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.endTime}
                  helperText={errors.endTime}
                  required
                />
              </Grid>
              
              {/* Location */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Location
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">Location Type</FormLabel>
                  <RadioGroup
                    row
                    name="location.type"
                    value={eventData.location.type}
                    onChange={handleInputChange}
                  >
                    <FormControlLabel value="Physical" control={<Radio />} label="Physical" />
                    <FormControlLabel value="Virtual" control={<Radio />} label="Virtual" />
                    <FormControlLabel value="Hybrid" control={<Radio />} label="Hybrid" />
                  </RadioGroup>
                </FormControl>
              </Grid>
              
              {(eventData.location.type === 'Physical' || eventData.location.type === 'Hybrid') && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Street Address"
                      name="location.address.street"
                      value={eventData.location.address.street}
                      onChange={handleInputChange}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="City"
                      name="location.address.city"
                      value={eventData.location.address.city}
                      onChange={handleInputChange}
                      error={!!errors['location.address.city']}
                      helperText={errors['location.address.city']}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="State/Province"
                      name="location.address.state"
                      value={eventData.location.address.state}
                      onChange={handleInputChange}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Country"
                      name="location.address.country"
                      value={eventData.location.address.country}
                      onChange={handleInputChange}
                      error={!!errors['location.address.country']}
                      helperText={errors['location.address.country']}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Postal Code"
                      name="location.address.postalCode"
                      value={eventData.location.address.postalCode}
                      onChange={handleInputChange}
                    />
                  </Grid>
                </>
              )}
              
              {(eventData.location.type === 'Virtual' || eventData.location.type === 'Hybrid') && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Virtual Meeting Link"
                    name="location.virtualLink"
                    value={eventData.location.virtualLink}
                    onChange={handleInputChange}
                    error={!!errors['location.virtualLink']}
                    helperText={errors['location.virtualLink']}
                    required
                  />
                </Grid>
              )}
              
              {/* Images */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Images
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Cover Image URL"
                  name="images.coverImage"
                  value={eventData.images.coverImage}
                  onChange={handleInputChange}
                  error={!!errors['images.coverImage']}
                  helperText={errors['images.coverImage']}
                  required
                />
              </Grid>
              
              {/* Status */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status"
                    value={eventData.status}
                    onChange={handleInputChange}
                    label="Status"
                  >
                    <MenuItem value="Draft">Draft</MenuItem>
                    <MenuItem value="Scheduled">Scheduled</MenuItem>
                  </Select>
                  <FormHelperText>You can change the status later</FormHelperText>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  <Button variant="outlined" onClick={handleCloseModal}>
                    Cancel
                  </Button>
                  <Button variant="contained" color="primary" type="submit">
                    Create Event
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={handleFilterMenuClose}
        PaperProps={{
          sx: {
            width: 250,
            maxHeight: 450,
            overflow: 'auto',
            mt: 1.5,
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
            borderRadius: '12px'
          }
        }}
      >
        <MenuItem disabled>
          <Typography variant="subtitle2" fontWeight="bold">
            Filter Events By
          </Typography>
        </MenuItem>
        <Divider />
        
        {/* Category Filter */}
        <MenuItem disabled>
          <Typography variant="body2" color="text.secondary">
            Event Category
          </Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'all'} 
          onClick={() => handleFilterChange('category', 'all')}
        >
          <Typography variant="body2">All Categories</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'Fundraiser'} 
          onClick={() => handleFilterChange('category', 'Fundraiser')}
        >
          <Typography variant="body2">Fundraiser</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'Awareness'} 
          onClick={() => handleFilterChange('category', 'Awareness')}
        >
          <Typography variant="body2">Awareness</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'Workshop'} 
          onClick={() => handleFilterChange('category', 'Workshop')}
        >
          <Typography variant="body2">Workshop</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'Community Service'} 
          onClick={() => handleFilterChange('category', 'Community Service')}
        >
          <Typography variant="body2">Community Service</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.category === 'Volunteer Drive'} 
          onClick={() => handleFilterChange('category', 'Volunteer Drive')}
        >
          <Typography variant="body2">Volunteer Drive</Typography>
        </MenuItem>
        
        <Divider />
        
        {/* Status Filter */}
        <MenuItem disabled>
          <Typography variant="body2" color="text.secondary">
            Event Status
          </Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'all'} 
          onClick={() => handleFilterChange('status', 'all')}
        >
          <Typography variant="body2">All Statuses</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'Draft'} 
          onClick={() => handleFilterChange('status', 'Draft')}
        >
          <Typography variant="body2">Draft</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'Scheduled'} 
          onClick={() => handleFilterChange('status', 'Scheduled')}
        >
          <Typography variant="body2">Scheduled</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'Ongoing'} 
          onClick={() => handleFilterChange('status', 'Ongoing')}
        >
          <Typography variant="body2">Ongoing</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'Completed'} 
          onClick={() => handleFilterChange('status', 'Completed')}
        >
          <Typography variant="body2">Completed</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.status === 'Cancelled'} 
          onClick={() => handleFilterChange('status', 'Cancelled')}
        >
          <Typography variant="body2">Cancelled</Typography>
        </MenuItem>
        
        <Divider />
        
        {/* Date Filter */}
        <MenuItem disabled>
          <Typography variant="body2" color="text.secondary">
            Date Range
          </Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.date === 'all'} 
          onClick={() => handleFilterChange('date', 'all')}
        >
          <Typography variant="body2">All Dates</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.date === 'today'} 
          onClick={() => handleFilterChange('date', 'today')}
        >
          <Typography variant="body2">Today</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.date === 'week'} 
          onClick={() => handleFilterChange('date', 'week')}
        >
          <Typography variant="body2">This Week</Typography>
        </MenuItem>
        <MenuItem 
          selected={filterOptions.date === 'month'} 
          onClick={() => handleFilterChange('date', 'month')}
        >
          <Typography variant="body2">This Month</Typography>
        </MenuItem>
        
        <Divider />
        
        {/* Clear All button */}
        <MenuItem onClick={clearFilters}>
          <Typography variant="body2" color="error">Clear All Filters</Typography>
        </MenuItem>
      </Menu>
    </Container>
  );
};

export default Events; 