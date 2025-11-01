import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { 
  Container, 
  Box, 
  Grid, 
  Typography, 
  Card, 
  CardContent, 
  Chip, 
  Divider, 
  Avatar, 
  Button, 
  CircularProgress,
  Link,
  Paper, 
  List, 
  ListItem,
  ListItemText,
  ListItemIcon,
  CardMedia,
  Modal,
  IconButton,
  Tab,
  Tabs
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LanguageIcon from "@mui/icons-material/Language";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import EventIcon from "@mui/icons-material/Event";
import CategoryIcon from "@mui/icons-material/Category";
import FlagIcon from "@mui/icons-material/Flag";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import CloseIcon from "@mui/icons-material/Close";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import toast, { Toaster } from "react-hot-toast";
import WarningIcon from "@mui/icons-material/Warning";
import RefreshIcon from "@mui/icons-material/Refresh";

function NGOProfilePage() {
  const { registrationNumber } = useParams();
  const [ngoDetails, setNGODetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [resources, setResources] = useState([]);
  const [events, setEvents] = useState([]);
  const [resourcesLoading, setResourcesLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  // Image gallery state
  const [openGallery, setOpenGallery] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [eventsSource, setEventsSource] = useState('');
  const [resourcesSource, setResourcesSource] = useState('');

    const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773";

  const [debugMode, setDebugMode] = useState(false);
  const [allEvents, setAllEvents] = useState([]);
  const [allEventsLoading, setAllEventsLoading] = useState(false);

  // Helper function to ensure image URLs are absolute
  const getFullImageUrl = (url) => {
    if (!url) return null;
    
    // If it's a base64 image, return as is
    if (url.startsWith('data:image/')) return url;
    
    // If already an absolute URL, return as is
    if (url.startsWith('http')) return url;
    
    // If starts with slash, append to base URL
    if (url.startsWith('/')) {
      return `${API_BASE_URL}${url}`;
    }
    
    // Otherwise, add slash and append
    return `${API_BASE_URL}/${url}`;
  };

        const fetchNGODetails = async () => {
            try {
      setLoading(true);
      // Try the direct API endpoint first
      let response;
      try {
        response = await axios.get(`${API_BASE_URL}/ngo/${registrationNumber}`);
      } catch (firstError) {
        // If the first attempt fails, try the alternative endpoint format
        response = await axios.get(`${API_BASE_URL}/api/ngo/${registrationNumber}`);
      }
      
      setNGODetails(response.data);
      setLastRefreshed(new Date());
            } catch (error) {
      setError("Failed to load NGO details. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch events from database
  const fetchEvents = async () => {
    try {
      setEventsLoading(true);
      console.log(`Fetching events for NGO: ${registrationNumber}`);
      
      // Use the correct API endpoint from our Public_API_Controller
      try {
        const url = `${API_BASE_URL}/api/public/ngo/${registrationNumber}/events`;
        console.log(`Trying events endpoint: ${url}`);
        const response = await axios.get(url);
        
        if (response.data && response.data.success) {
          setEvents(response.data.events);
          setEventsSource('api-public');
          console.log(`Successfully fetched ${response.data.events.length} events for NGO ${registrationNumber}`);
        } else {
          // Fallback to legacy endpoints
          console.log('API returned success:false, trying legacy endpoints');
          throw new Error('API returned success:false');
        }
      } catch (error) {
        console.error('Primary API call failed:', error);
        
        // Try all other endpoints if direct query failed
        try {
          // Try the debug endpoint in development mode
          if (isDevelopment()) {
            const url = `${API_BASE_URL}/api/public/all-events`;
            console.log(`Trying debug endpoint for all events: ${url}`);
            const response = await axios.get(url);
            
            if (response.data && response.data.success && response.data.events) {
              // Filter events for this NGO
              const filteredEvents = response.data.events.filter(
                event => event.registrationNumber === registrationNumber
              );
              
              if (filteredEvents.length > 0) {
                console.log(`Found ${filteredEvents.length} events for NGO ${registrationNumber} from all events`);
                setEvents(filteredEvents);
                setEventsSource('debug-filtered');
                setEventsLoading(false);
                return;
              } else {
                console.log(`No events found for NGO ${registrationNumber} in all events`);
              }
            }
          }
          
          // Try legacy endpoints
          const url = `${API_BASE_URL}/api/public/ngo-events/${registrationNumber}`;
          console.log(`Trying legacy endpoint: ${url}`);
          const response = await axios.get(url);
          
          if (Array.isArray(response.data)) {
            console.log(`Found ${response.data.length} events from legacy endpoint`);
            setEvents(response.data);
            setEventsSource('legacy');
          } else {
            throw new Error('Legacy endpoint did not return an array');
          }
        } catch (secondError) {
          console.error('All API calls failed:', secondError);
          
          // If all API calls fail, use the events from NGO details if available
          if (ngoDetails && ngoDetails.events && ngoDetails.events.length > 0) {
            console.log('Using events from ngoDetails:', ngoDetails.events);
            setEvents(ngoDetails.events);
            setEventsSource('local');
          } else {
            // No events available
            console.log('No events available');
            setEvents([]);
            setEventsSource('none');
          }
        }
      }
    } catch (error) {
      console.error('Fatal error in fetchEvents:', error);
      // Final fallback: empty array
      setEvents([]);
      setEventsSource('error');
    } finally {
      setEventsLoading(false);
    }
  };

  // Fetch resources from database
  const fetchResources = async () => {
    try {
      setResourcesLoading(true);
      console.log(`Fetching resources for NGO: ${registrationNumber}`);
      
      // Use the correct API endpoint from our Public_API_Controller
      try {
        const url = `${API_BASE_URL}/api/public/ngo/${registrationNumber}/resources`;
        console.log(`Trying resources endpoint: ${url}`);
        const response = await axios.get(url);
        
        if (response.data && response.data.success) {
          setResources(response.data.resources);
          setResourcesSource('api-public');
          console.log(`Successfully fetched ${response.data.resources.length} resources for NGO ${registrationNumber}`);
        } else {
          // Fallback to legacy endpoints
          console.log('API returned success:false, trying legacy endpoints');
          throw new Error('API returned success:false');
        }
      } catch (error) {
        console.error('Primary API call failed:', error);
        
        // Try all other endpoints if direct query failed
        try {
          // Try the debug endpoint in development mode
          if (isDevelopment()) {
            const url = `${API_BASE_URL}/api/public/all-resources`;
            console.log(`Trying debug endpoint for all resources: ${url}`);
            const response = await axios.get(url);
            
            if (response.data && response.data.success && response.data.resources) {
              // Filter resources for this NGO
              const filteredResources = response.data.resources.filter(
                resource => resource.registrationNumber === registrationNumber
              );
              
              if (filteredResources.length > 0) {
                console.log(`Found ${filteredResources.length} resources for NGO ${registrationNumber} from all resources`);
                setResources(filteredResources);
                setResourcesSource('debug-filtered');
                setResourcesLoading(false);
                return;
              } else {
                console.log(`No resources found for NGO ${registrationNumber} in all resources`);
              }
            }
          }
          
          // Try legacy endpoints
          const url = `${API_BASE_URL}/api/public/ngo-resources/${registrationNumber}`;
          console.log(`Trying legacy endpoint: ${url}`);
          const response = await axios.get(url);
          
          if (Array.isArray(response.data)) {
            console.log(`Found ${response.data.length} resources from legacy endpoint`);
            setResources(response.data);
            setResourcesSource('legacy');
          } else {
            throw new Error('Legacy endpoint did not return an array');
          }
        } catch (secondError) {
          console.error('All API calls failed:', secondError);
          
          // If all API calls fail, check if resources exist in ngoDetails
          if (ngoDetails && ngoDetails.resources && ngoDetails.resources.length > 0) {
            console.log('Using resources from ngoDetails:', ngoDetails.resources);
            setResources(ngoDetails.resources);
            setResourcesSource('local');
          } else {
            // No resources available
            console.log('No resources available');
            setResources([]);
            setResourcesSource('none');
          }
        }
      }
    } catch (error) {
      console.error('Fatal error in fetchResources:', error);
      // Final fallback: empty array
      setResources([]);
      setResourcesSource('error');
    } finally {
      setResourcesLoading(false);
    }
  };

  // Function to determine if we're in development mode
  const isDevelopment = () => {
    return import.meta.env.MODE === 'development' || import.meta.env.DEV === true;
  };

  // Refresh all data
  const handleRefresh = () => {
    fetchNGODetails();
    fetchEvents();
    fetchResources();
    toast.success('Refreshing data from database');
  };

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Refresh data when component mounts and when refreshed manually
  useEffect(() => {
    fetchNGODetails();
  }, [registrationNumber, API_BASE_URL]);

  // Fetch events and resources after NGO details are loaded
  useEffect(() => {
    if (ngoDetails) {
      fetchEvents();
      fetchResources();
    }
  }, [ngoDetails]);
  
  // Gallery controls
  const handleOpenGallery = (index) => {
    setCurrentImageIndex(index);
    setOpenGallery(true);
  };
  
  const handleCloseGallery = () => {
    setOpenGallery(false);
  };
  
  const handleNext = () => {
    if (!ngoDetails?.images?.gallery) return;
    setCurrentImageIndex((prev) => 
      prev === ngoDetails.images.gallery.length - 1 ? 0 : prev + 1
    );
  };
  
  const handlePrevious = () => {
    if (!ngoDetails?.images?.gallery) return;
    setCurrentImageIndex((prev) => 
      prev === 0 ? ngoDetails.images.gallery.length - 1 : prev - 1
    );
  };

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Function to toggle debug mode
  const toggleDebugMode = () => {
    const newDebugMode = !debugMode;
    setDebugMode(newDebugMode);
    
    // If enabling debug mode, fetch all events from database
    if (newDebugMode) {
      fetchAllEvents();
    }
  };
  
  // Function to fetch all events for debug mode
  const fetchAllEvents = async () => {
    setAllEventsLoading(true);
    try {
      // Call the API to get all events
      const response = await axios.get(`${API_BASE_URL}/api/public/all-events`);
      
      if (response.data && response.data.success) {
        // New API format
        setAllEvents(response.data.events);
        console.log(`Debug mode: Found ${response.data.events.length} events in database`);
        
        // Check if any events are available for this NGO
        const ngoEvents = response.data.events.filter(
          event => event.registrationNumber === registrationNumber
        );
        
        if (ngoEvents.length > 0) {
          console.log(`Debug mode: Found ${ngoEvents.length} events for this NGO (${registrationNumber})`);
        } else {
          console.log(`Debug mode: No events found for this NGO (${registrationNumber})`);
        }
      } else if (response.data && Array.isArray(response.data.events)) {
        // Legacy debug format
        setAllEvents(response.data.events);
        console.log(`Debug mode: Found ${response.data.events.length} events in database (legacy format)`);
      } else if (response.data && Array.isArray(response.data)) {
        // Ultra legacy format (plain array)
        setAllEvents(response.data);
        console.log(`Debug mode: Found ${response.data.length} events in database (ultra legacy format)`);
      } else {
        setAllEvents([]);
        console.log('Debug mode: No events found in database or invalid response format');
      }
    } catch (error) {
      console.error('Error fetching all events for debug mode:', error);
      setAllEvents([]);
      toast.error('Failed to fetch all events in debug mode');
    } finally {
      setAllEventsLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography color="error" variant="h6">{error}</Typography>
      </Box>
    );
  }

  if (!ngoDetails) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography variant="h6">No NGO details found.</Typography>
      </Box>
    );
  }

  // Calculate donation progress percentage
  const donationProgress = ngoDetails.donationDetails?.targetAmount && ngoDetails.donationDetails?.raisedAmount
    ? Math.min(100, (ngoDetails.donationDetails.raisedAmount / ngoDetails.donationDetails.targetAmount) * 100)
    : 0;
    
  // Get the full URL for the background image
  const heroBackgroundImage = getFullImageUrl(ngoDetails.ngo_card_img) || 'https://source.unsplash.com/random/1600x900/?charity';
  
  // Get the logo URL
  const logoUrl = getFullImageUrl(ngoDetails.images?.logo) || getFullImageUrl(ngoDetails.ngo_card_img);
  
  // Get gallery images with full URLs
  const galleryImages = ngoDetails.images?.gallery?.map(url => getFullImageUrl(url)) || [];

  return (
    <Box sx={{ 
      bgcolor: '#f8f6fd', 
      minHeight: '100vh',
      pt: { xs: 8, sm: 12 },
      pb: 8
    }}>
      <Toaster position="top-center" />
      
      {/* Hero Section with Background and NGO Logo */}
      <Box 
        sx={{ 
          height: '300px', 
          position: 'relative',
          backgroundImage: `url(${heroBackgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          mb: 8,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            zIndex: 1
          }
        }}
      >
        {/* Auto refresh tooltip */}
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 10, 
            right: 10, 
            zIndex: 2, 
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            background: 'rgba(0,0,0,0.5)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem'
          }}
        >
          <Typography variant="caption" sx={{ mr: 1 }}>
            Last updated: {lastRefreshed.toLocaleTimeString()}
          </Typography>
          <Button 
            variant="contained" 
            color="secondary" 
            size="small" 
            onClick={handleRefresh}
            sx={{ minWidth: 'auto', p: '4px' }}
          >
            Refresh
          </Button>
          {isDevelopment() && (
            <Button 
              variant="outlined" 
              color={debugMode ? "error" : "info"} 
              size="small" 
              onClick={toggleDebugMode}
              sx={{ minWidth: 'auto', p: '4px', ml: 1 }}
            >
              {debugMode ? "Exit Debug" : "Debug Mode"}
            </Button>
          )}
        </Box>

        <Container maxWidth="lg" sx={{ position: 'relative', height: '100%', zIndex: 2 }}>
          <Box 
            sx={{ 
              position: 'absolute', 
              bottom: '-60px',
              display: 'flex',
              alignItems: 'flex-end',
              width: '100%'
            }}
          >
            <Avatar 
              src={logoUrl} 
              alt={ngoDetails.name}
              sx={{ 
                width: 120, 
                height: 120, 
                border: '4px solid white',
                boxShadow: 2,
                mr: 3
              }}
            />
            <Box sx={{ mb: 1 }}>
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold', textShadow: '1px 1px 3px rgba(0,0,0,0.6)' }}>
                {ngoDetails.name}
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'white', textShadow: '1px 1px 2px rgba(0,0,0,0.6)' }}>
                Registration: {ngoDetails.registrationNumber} • Established: {ngoDetails.establishedYear}
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* About Section */}
            <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8' }}>
                About this NGO
              </Typography>
              <Typography variant="body1" paragraph>
                {ngoDetails.description}
              </Typography>

                                {/* Categories */}
              {ngoDetails.categories && ngoDetails.categories.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#512da8', display: 'flex', alignItems: 'center' }}>
                    <CategoryIcon sx={{ mr: 1 }} /> Categories
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {ngoDetails.categories.map((category, index) => (
                      <Chip 
                        key={index} 
                        label={category} 
                        color="secondary" 
                        variant="outlined"
                        sx={{ borderRadius: 1 }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
                                {/* Goals */}
              {ngoDetails.goals && ngoDetails.goals.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#512da8', display: 'flex', alignItems: 'center' }}>
                    <FlagIcon sx={{ mr: 1 }} /> Our Goals
                  </Typography>
                  <List>
                                        {ngoDetails.goals.map((goal, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemText primary={goal} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Paper>

            {/* Image Gallery Section */}
            {galleryImages && galleryImages.length > 0 && (
              <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8' }}>
                  Image Gallery
                </Typography>
                <Grid container spacing={2}>
                  {galleryImages.map((imageUrl, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Card
                        sx={{
                          height: 200,
                          position: 'relative',
                          cursor: 'pointer',
                          transition: 'transform 0.3s',
                          '&:hover': {
                            transform: 'scale(1.02)',
                            '& .MuiCardMedia-root': {
                              filter: 'brightness(1.1)',
                            },
                          },
                        }}
                        onClick={() => handleOpenGallery(index)}
                      >
                        <CardMedia
                          component="img"
                          height="200"
                          image={imageUrl}
                          alt={`NGO Gallery Image ${index + 1}`}
                          sx={{
                            objectFit: 'cover',
                            transition: 'filter 0.3s',
                          }}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            )}

            {/* Resources and Events Tabbed Section */}
              <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
              <Box sx={{ width: '100%' }}>
                <Tabs 
                  value={activeTab} 
                  onChange={handleTabChange} 
                  centered
                  sx={{
                    mb: 3,
                    '& .MuiTab-root': {
                      fontWeight: 'bold',
                    },
                    '& .Mui-selected': {
                      color: '#512da8',
                    },
                    '& .MuiTabs-indicator': {
                      backgroundColor: '#512da8',
                    }
                  }}
                >
                  <Tab 
                    icon={<EventIcon />} 
                    label="Events" 
                    iconPosition="start"
                  />
                  <Tab 
                    icon={<MedicalServicesIcon />} 
                    label="Resources Needed" 
                    iconPosition="start"
                  />
                </Tabs>
                
                {/* Events Tab */}
                {activeTab === 0 && (
                  <Box>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8', display: 'flex', alignItems: 'center' }}>
                      <EventIcon sx={{ mr: 1 }} /> {debugMode ? "All Events (Debug Mode)" : "Events"}
                    </Typography>
                    
                    {/* Debug info (only visible in development) */}
                    {isDevelopment() && (
                      <Box sx={{ mb: 2, p: 1, bgcolor: debugMode ? '#ffecb3' : '#f5f5f5', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          {debugMode 
                            ? `Debug Mode: Showing ALL ${allEvents.length} events from database`
                            : `Events Source: ${eventsSource} | Events Count: ${events?.length || 0}`
                          }
                        </Typography>
                      </Box>
                    )}
                    
                    {/* Loading state */}
                    {(eventsLoading || (debugMode && allEventsLoading)) ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', p: 4 }}>
                        <CircularProgress color="secondary" />
                        <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                          Loading events from database...
                        </Typography>
                      </Box>
                    ) : debugMode && allEvents.length > 0 ? (
                      // Debug mode - show all events
                      <Box>
                        <Typography variant="body2" color="warning.main" sx={{ mb: 2 }}>
                          Debug mode is active. Showing all events from the database regardless of NGO.
                </Typography>
                <Grid container spacing={2}>
                          {allEvents.map((event, index) => (
                    <Grid item xs={12} key={index}>
                              <Card variant="outlined" sx={{ 
                                mb: 2,
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                borderLeft: '4px solid #ff9800',
                                "&:hover": {
                                  transform: 'translateY(-4px)',
                                  boxShadow: 3
                                }
                              }}>
                        <CardContent>
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="caption" color="text.secondary">
                                      NGO Reg #: {event.registrationNumber}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Event ID: {event._id}
                                    </Typography>
                                  </Box>
                                  
                                  <Grid container spacing={2}>
                                    {event.images?.coverImage && (
                                      <Grid item xs={12} sm={4}>
                                        <CardMedia
                                          component="img"
                                          height="140"
                                          image={getFullImageUrl(event.images.coverImage) || getFullImageUrl(event.imageUrl)}
                                          alt={event.title || event.name}
                                          sx={{ borderRadius: 1, objectFit: 'cover' }}
                                        />
                                      </Grid>
                                    )}
                                    <Grid item xs={12} sm={event.images?.coverImage || event.imageUrl ? 8 : 12}>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="h6" gutterBottom>
                                          {event.title || event.name}
                          </Typography>
                                        <Chip 
                                          label={event.status || 'Upcoming'} 
                                          color={
                                            event.status === 'Completed' ? 'success' :
                                            event.status === 'Ongoing' ? 'primary' :
                                            event.status === 'Cancelled' ? 'error' :
                                            'secondary'
                                          }
                                          size="small"
                                        />
                                      </Box>
                                      
                                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                                        <CalendarMonthIcon fontSize="small" sx={{ mr: 0.5 }} />
                                        {formatDate(event.startDate || event.date)} 
                                        {event.endDate && ` - ${formatDate(event.endDate)}`}
                                        
                                        {event.startTime && (
                                          <>
                                            <AccessTimeIcon fontSize="small" sx={{ ml: 2, mr: 0.5 }} />
                                            {event.startTime}{event.endTime && ` - ${event.endTime}`}
                                          </>
                                        )}
                          </Typography>
                                      
                          <Typography variant="body2" paragraph>
                                        {event.shortDescription || event.description}
                          </Typography>
                                      
                                      {(event.location?.address || event.location) && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <LocationOnIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                                            {typeof event.location === 'object' ? 
                                              `${event.location.type}: ${event.location.address?.city || event.location.address?.street || event.location.virtualLink || ''}` :
                                              event.location
                                            }
                            </Typography>
                          </Box>
                                      )}
                                      
                                      {event.category && (
                                        <Chip 
                                          label={event.category} 
                                          variant="outlined" 
                                          size="small" 
                                          color="secondary" 
                                          sx={{ mt: 1 }}
                                        />
                                      )}
                                    </Grid>
                                  </Grid>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
                      </Box>
                    ) : debugMode && allEvents.length === 0 ? (
                      // Debug mode - no events found
                      <Box sx={{ textAlign: 'center', p: 4, bgcolor: '#fff3e0', borderRadius: 2 }}>
                        <WarningIcon color="warning" sx={{ fontSize: 40, mb: 2 }} />
                        <Typography variant="h6" gutterBottom>
                          No Events Found in Database
                        </Typography>
                        <Typography variant="body2" paragraph color="text.secondary">
                          Debug mode is active, but no events were found in the database.
                        </Typography>
                        <Typography variant="body2" paragraph>
                          This could mean:
                        </Typography>
                        <List>
                          <ListItem>
                            <ListItemText primary="• No events have been created in the system yet" />
                          </ListItem>
                          <ListItem>
                            <ListItemText primary="• The API endpoint is not returning events properly" />
                          </ListItem>
                          <ListItem>
                            <ListItemText primary="• There might be a connection issue with the database" />
                          </ListItem>
                        </List>
                        <Button 
                          variant="outlined" 
                          color="warning" 
                          startIcon={<RefreshIcon />} 
                          onClick={fetchAllEvents}
                          sx={{ mt: 2 }}
                        >
                          Retry Fetching Events
                        </Button>
                      </Box>
                    ) : events && events.length > 0 ? (
                      // Normal mode - show NGO-specific events
                      <Grid container spacing={2}>
                        {events.map((event, index) => (
                          <Grid item xs={12} key={index}>
                            <Card variant="outlined" sx={{ 
                              mb: 2,
                              transition: 'transform 0.2s, box-shadow 0.2s',
                              "&:hover": {
                                transform: 'translateY(-4px)',
                                boxShadow: 3
                              }
                            }}>
                              <CardContent>
                                <Grid container spacing={2}>
                                  {event.images?.coverImage && (
                                    <Grid item xs={12} sm={4}>
                                      <CardMedia
                                        component="img"
                                        height="140"
                                        image={getFullImageUrl(event.images.coverImage) || getFullImageUrl(event.imageUrl)}
                                        alt={event.title || event.name}
                                        sx={{ borderRadius: 1, objectFit: 'cover' }}
                                      />
                                    </Grid>
                                  )}
                                  <Grid item xs={12} sm={event.images?.coverImage || event.imageUrl ? 8 : 12}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                      <Typography variant="h6" gutterBottom>
                                        {event.title || event.name}
                                      </Typography>
                                      <Chip 
                                        label={event.status || 'Upcoming'} 
                                        color={
                                          event.status === 'Completed' ? 'success' :
                                          event.status === 'Ongoing' ? 'primary' :
                                          event.status === 'Cancelled' ? 'error' :
                                          'secondary'
                                        }
                                        size="small"
                                      />
                                    </Box>
                                    
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                                      <CalendarMonthIcon fontSize="small" sx={{ mr: 0.5 }} />
                                      {formatDate(event.startDate || event.date)} 
                                      {event.endDate && ` - ${formatDate(event.endDate)}`}
                                      
                                      {event.startTime && (
                                        <>
                                          <AccessTimeIcon fontSize="small" sx={{ ml: 2, mr: 0.5 }} />
                                          {event.startTime}{event.endTime && ` - ${event.endTime}`}
                                        </>
                                      )}
                                    </Typography>
                                    
                                    <Typography variant="body2" paragraph>
                                      {event.shortDescription || event.description}
                                    </Typography>
                                    
                                    {(event.location?.address || event.location) && (
                                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <LocationOnIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                                        <Typography variant="body2" color="text.secondary">
                                          {typeof event.location === 'object' ? 
                                            `${event.location.type}: ${event.location.address?.city || event.location.address?.street || event.location.virtualLink || ''}` :
                                            event.location
                                          }
                                        </Typography>
                                      </Box>
                                    )}
                                    
                                    {event.category && (
                                      <Chip 
                                        label={event.category} 
                                        variant="outlined" 
                                        size="small" 
                                        color="secondary" 
                                        sx={{ mt: 1 }}
                                      />
                                    )}
                                  </Grid>
                                </Grid>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                          No events found for this NGO. The organization may not have any upcoming or past events 
                          listed in the database yet. Please check back later or contact the NGO directly for 
                          information about their upcoming activities.
                        </Typography>
                        <Button 
                          variant="outlined" 
                          color="secondary" 
                          startIcon={<EventIcon />} 
                          onClick={handleRefresh}
                          sx={{ mt: 1 }}
                        >
                          Refresh Events Data
                        </Button>
                      </Box>
                    )}
                  </Box>
                )}
                
                {/* Resources Tab */}
                {activeTab === 1 && (
                  <Box>
                    <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8', display: 'flex', alignItems: 'center' }}>
                      <MedicalServicesIcon sx={{ mr: 1 }} /> Resources Needed
                    </Typography>
                    
                    {/* Debug info (only visible in development) */}
                    {isDevelopment() && (
                      <Box sx={{ mb: 2, p: 1, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Resources Source: {resourcesSource} | Resources Count: {resources?.length || 0}
                        </Typography>
                      </Box>
                    )}
                    
                    {resourcesLoading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', p: 4 }}>
                        <CircularProgress color="secondary" />
                        <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                          Loading resources from database...
                        </Typography>
                      </Box>
                    ) : resources && resources.length > 0 ? (
                      <Grid container spacing={2}>
                        {resources.map((resource, index) => (
                          <Grid item xs={12} sm={6} md={6} key={index}>
                            <Card sx={{ 
                              height: '100%',
                              transition: 'transform 0.2s, box-shadow 0.2s',
                              "&:hover": {
                                transform: 'translateY(-4px)',
                                boxShadow: 3
                              }
                            }}>
                              <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                  <Typography variant="h6" component="div">
                                    {resource.name}
                                  </Typography>
                                  <Chip 
                                    label={resource.status || 'Pending'} 
                                    color={
                                      resource.status === 'Fulfilled' ? 'success' :
                                      resource.status === 'Partially Fulfilled' ? 'warning' :
                                      resource.status === 'Cancelled' ? 'error' :
                                      'info'
                                    }
                                    size="small"
                                  />
                                </Box>
                                
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  Category: {resource.category}
                                </Typography>
                                
                                <Typography variant="body2" sx={{ mt: 2, mb: 1.5 }}>
                                  {resource.description}
                                </Typography>
                                
                                <Divider sx={{ my: 1.5 }} />
                                
                                <Grid container spacing={1}>
                                  <Grid item xs={6}>
                                    <Typography variant="body2" color="text.secondary">
                                      Required: {resource.quantity?.required || resource.quantity || 'N/A'} {resource.quantity?.unit || ''}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={6}>
                                    <Typography variant="body2" color="text.secondary">
                                      Received: {resource.quantity?.received || resource.received || 0} {resource.quantity?.unit || ''}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={12}>
                                    <Box sx={{ 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      mt: 1.5
                                    }}>
                                      <PriorityHighIcon 
                                        fontSize="small" 
                                        color={
                                          resource.priority === 'Critical' ? 'error' :
                                          resource.priority === 'High' ? 'warning' :
                                          resource.priority === 'Medium' ? 'info' :
                                          'success'
                                        }
                                        sx={{ mr: 0.5 }} 
                                      />
                                      <Typography 
                                        variant="body2" 
                                        color={
                                          resource.priority === 'Critical' ? 'error.main' :
                                          resource.priority === 'High' ? 'warning.main' :
                                          resource.priority === 'Medium' ? 'info.main' :
                                          'success.main'
                                        }
                                      >
                                        {resource.priority || 'Low'} Priority
                                      </Typography>
                                    </Box>
                                  </Grid>
                                  <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                      Target Date: {formatDate(resource.targetDate || resource.deadline)}
                                    </Typography>
                                  </Grid>
                                </Grid>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                          This NGO doesn't have any resource requirements listed in the database at the moment.
                          They may not need additional resources currently, or haven't updated their needs in the system.
                          Please contact them directly if you'd like to contribute resources.
                        </Typography>
                        <Button 
                          variant="outlined" 
                          color="secondary" 
                          startIcon={<MedicalServicesIcon />} 
                          onClick={handleRefresh}
                          sx={{ mt: 1 }}
                        >
                          Refresh Resources Data
                        </Button>
                      </Box>
                    )}
                  </Box>
                )}
              </Box>
            </Paper>

                                {/* Volunteer Opportunities */}
            {ngoDetails.volunteerOpportunities?.isAvailable && (
              <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8', display: 'flex', alignItems: 'center' }}>
                  <VolunteerActivismIcon sx={{ mr: 1 }} /> Volunteer Opportunities
                </Typography>
                {ngoDetails.volunteerOpportunities.roles && ngoDetails.volunteerOpportunities.roles.length > 0 ? (
                  <List>
                                            {ngoDetails.volunteerOpportunities.roles.map((role, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemText primary={role} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body1">
                    This NGO is looking for volunteers. Contact them directly for more information.
                  </Typography>
                )}
                <Button 
                  variant="contained" 
                  color="secondary" 
                  sx={{ mt: 2 }}
                >
                  Apply to Volunteer
                </Button>
              </Paper>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            {/* Contact Information */}
            <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8' }}>
                Contact Information
              </Typography>
              <List>
                {ngoDetails.contactDetails?.email && (
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <EmailIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={
                        <Link href={`mailto:${ngoDetails.contactDetails.email}`} underline="hover">
                          {ngoDetails.contactDetails.email}
                        </Link>
                      } 
                    />
                  </ListItem>
                )}
                {ngoDetails.contactDetails?.phone && (
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <PhoneIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText primary={ngoDetails.contactDetails.phone} />
                  </ListItem>
                )}
                {ngoDetails.contactDetails?.website && (
                  <ListItem disableGutters>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <LanguageIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={
                        <Link href={ngoDetails.contactDetails.website} target="_blank" rel="noopener" underline="hover">
                          {ngoDetails.contactDetails.website.replace(/(^\w+:|^)\/\//, '')}
                        </Link>
                      } 
                    />
                  </ListItem>
                )}
                {ngoDetails.address && (
                  <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>
                      <LocationOnIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={
                        <Typography variant="body2">
                          {ngoDetails.address.street && `${ngoDetails.address.street}, `}
                          {ngoDetails.address.city && `${ngoDetails.address.city}, `}
                          {ngoDetails.address.state && `${ngoDetails.address.state}, `}
                          {ngoDetails.address.country && `${ngoDetails.address.country}`}
                          {ngoDetails.address.postalCode && ` - ${ngoDetails.address.postalCode}`}
                        </Typography>
                      } 
                    />
                  </ListItem>
                )}
              </List>
            </Paper>

            {/* Donation Details */}
            {ngoDetails.donationDetails && (
              <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8', display: 'flex', alignItems: 'center' }}>
                  <CurrencyRupeeIcon sx={{ mr: 1 }} /> Donation Details
                </Typography>
                
                {(ngoDetails.donationDetails.targetAmount || ngoDetails.donationDetails.raisedAmount) && (
                  <Box sx={{ mb: 2 }}>
                    {ngoDetails.donationDetails.targetAmount && (
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        Target: ₹{ngoDetails.donationDetails.targetAmount.toLocaleString('en-IN')}
                      </Typography>
                    )}
                    {ngoDetails.donationDetails.raisedAmount && (
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        Raised: ₹{ngoDetails.donationDetails.raisedAmount.toLocaleString('en-IN')}
                      </Typography>
                    )}
                    
                    {/* Progress bar */}
                    {donationProgress > 0 && (
                      <Box sx={{ mt: 1.5, mb: 1.5 }}>
                        <Box sx={{ width: '100%', bgcolor: '#e0e0e0', borderRadius: 1, height: 10, overflow: 'hidden' }}>
                          <Box 
                            sx={{ 
                              width: `${donationProgress}%`, 
                              bgcolor: '#9c27b0', 
                              height: '100%',
                              transition: 'width 1s ease-in-out'
                            }} 
                          />
                        </Box>
                        <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'bold' }}>
                          {donationProgress.toFixed(1)}% of goal reached
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}
                
                {ngoDetails.donationDetails.donationLink && (
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    fullWidth
                    href={ngoDetails.donationDetails.donationLink}
                    target="_blank"
                    rel="noopener"
                    sx={{ 
                      mt: 1,
                      fontWeight: 'bold',
                      py: 1.2,
                      bgcolor: '#9c27b0',
                      '&:hover': {
                        bgcolor: '#7b1fa2'
                      }
                    }}
                  >
                    Donate Now
                  </Button>
                )}
              </Paper>
            )}

            {/* Social Media */}
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#512da8' }}>
                Connect with Us
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
                {ngoDetails.socialMedia?.facebook && (
                  <Button 
                    variant="outlined" 
                    startIcon={<FacebookIcon />} 
                    color="secondary"
                    href={ngoDetails.socialMedia.facebook}
                    target="_blank"
                    rel="noopener"
                  >
                    Facebook
                  </Button>
                )}
                {ngoDetails.socialMedia?.twitter && (
                  <Button 
                    variant="outlined" 
                    startIcon={<TwitterIcon />} 
                    color="secondary"
                    href={ngoDetails.socialMedia.twitter}
                    target="_blank"
                    rel="noopener"
                  >
                    Twitter
                  </Button>
                )}
                {ngoDetails.socialMedia?.instagram && (
                  <Button 
                    variant="outlined" 
                    startIcon={<InstagramIcon />} 
                    color="secondary"
                    href={ngoDetails.socialMedia.instagram}
                    target="_blank"
                    rel="noopener"
                  >
                    Instagram
                  </Button>
                )}
                {ngoDetails.socialMedia?.linkedin && (
                  <Button 
                    variant="outlined" 
                    startIcon={<LinkedInIcon />} 
                    color="secondary"
                    href={ngoDetails.socialMedia.linkedin}
                    target="_blank"
                    rel="noopener"
                  >
                    LinkedIn
                  </Button>
                )}
                {!ngoDetails.socialMedia?.facebook && !ngoDetails.socialMedia?.twitter && 
                 !ngoDetails.socialMedia?.instagram && !ngoDetails.socialMedia?.linkedin && (
                  <Typography variant="body2" color="text.secondary">
                    No social media links available
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Image Gallery Modal */}
      <Modal
        open={openGallery}
        onClose={handleCloseGallery}
        aria-labelledby="image-gallery-modal"
        aria-describedby="full-screen-image-gallery"
      >
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: '1000px',
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 1,
          borderRadius: 2,
          outline: 'none',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
            <IconButton onClick={handleCloseGallery} aria-label="close">
              <CloseIcon />
            </IconButton>
          </Box>
          
          <Box sx={{ 
            position: 'relative', 
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            bgcolor: '#000',
            borderRadius: 1,
            overflow: 'hidden'
          }}>
            {galleryImages.length > 0 && (
              <img 
                src={galleryImages[currentImageIndex]} 
                alt={`Gallery image ${currentImageIndex + 1}`}
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '70vh',
                  objectFit: 'contain'
                }}
              />
            )}
            
            {galleryImages.length > 1 && (
              <>
                <IconButton
                  sx={{
                    position: 'absolute',
                    left: 8,
                    color: 'white',
                    bgcolor: 'rgba(0,0,0,0.3)',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' },
                  }}
                  onClick={handlePrevious}
                >
                  <NavigateBeforeIcon fontSize="large" />
                </IconButton>
                
                <IconButton
                  sx={{
                    position: 'absolute',
                    right: 8,
                    color: 'white',
                    bgcolor: 'rgba(0,0,0,0.3)',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' },
                  }}
                  onClick={handleNext}
                >
                  <NavigateNextIcon fontSize="large" />
                </IconButton>
              </>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {currentImageIndex + 1} of {galleryImages.length}
            </Typography>
          </Box>
        </Box>
      </Modal>

    </Box>
  );
}

export default NGOProfilePage;
