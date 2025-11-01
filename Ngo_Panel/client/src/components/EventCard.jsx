import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Button,
  CardActionArea,
  CardActions,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  CalendarToday as CalendarTodayIcon,
  LocationOn as LocationOnIcon,
  AccessTime as AccessTimeIcon,
  EventAvailable as EventAvailableIcon,
  EventBusy as EventBusyIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useState } from 'react';
import { useTheme, alpha } from '@mui/material/styles';

const EventCard = ({ event, onEdit, onDelete, onViewVolunteers, onViewRegistrations, onUpdateStatus }) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  
  // Fallback image as a data URI for a gray placeholder with text
  const fallbackImageDataUri = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22288%22%20height%3D%22225%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20288%20225%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E%23holder_18e7d72de79%20text%20%7B%20fill%3Argba(118%2C118%2C118%2C%201)%3Bfont-weight%3Anormal%3Bfont-family%3AHelvetica%2C%20monospace%3Bfont-size%3A14pt%20%7D%20%3C%2Fstyle%3E%3C%2Fdefs%3E%3Cg%20id%3D%22holder_18e7d72de79%22%3E%3Crect%20width%3D%22288%22%20height%3D%22225%22%20fill%3D%22%23A1A1A1%22%3E%3C%2Frect%3E%3Cg%3E%3Ctext%20x%3D%2296.25%22%20y%3D%22118.8%22%3EEvent%20Image%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E';
  
  // Extract data with fallbacks for different formats
  let imageUrl = event.images?.coverImage || fallbackImageDataUri;
  
  // Check if the image URL needs the API base URL prefixed
  if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
    // For relative paths that need to be prefixed with API URL
    if (imageUrl.startsWith('/uploads')) {
      imageUrl = `${import.meta.env.VITE_API_URL}${imageUrl}`;
    } else if (!imageUrl.startsWith('/')) {
      imageUrl = `${import.meta.env.VITE_API_URL}/uploads/${imageUrl}`;
    }
  }
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Handle menu open
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  // Handle menu close
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Handle dialog open
  const handleDialogOpen = () => {
    setOpen(true);
  };
  
  // Handle dialog close
  const handleDialogClose = () => {
    setOpen(false);
  };
  
  // Handle edit event
  const handleEdit = () => {
    handleMenuClose();
    if (onEdit) onEdit(event._id);
  };
  
  // Handle delete event
  const handleDelete = () => {
    handleMenuClose();
    if (onDelete) onDelete(event._id);
  };
  
  // Handle view volunteers
  const handleViewVolunteers = () => {
    handleMenuClose();
    if (onViewVolunteers) onViewVolunteers(event._id);
  };
  
  // Handle view registrations
  const handleViewRegistrations = () => {
    handleMenuClose();
    if (onViewRegistrations) onViewRegistrations(event._id);
  };
  
  // Handle update status
  const handleUpdateStatus = (status) => {
    handleMenuClose();
    if (onUpdateStatus) onUpdateStatus(event._id, status);
  };
  
  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft':
        return theme.palette.info.main;
      case 'Scheduled':
        return theme.palette.primary.main;
      case 'Ongoing':
        return theme.palette.success.main;
      case 'Completed':
        return theme.palette.secondary.main;
      case 'Cancelled':
        return theme.palette.error.main;
      default:
        return theme.palette.text.secondary;
    }
  };
  
  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Draft':
        return <EventNote color="info" />;
      case 'Scheduled':
        return <EventAvailable color="primary" />;
      case 'Ongoing':
        return <EventAvailable color="success" />;
      case 'Completed':
        return <EventAvailable color="secondary" />;
      case 'Cancelled':
        return <EventBusy color="error" />;
      default:
        return <EventNote color="action" />;
    }
  };

  return (
    <>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardActionArea onClick={handleDialogOpen}>
          <CardMedia
            component="img"
            height="160"
            image={imageUrl}
            alt={event.title}
            sx={{ objectFit: 'cover' }}
            onError={(e) => {
              console.log('Image failed to load:', imageUrl);
              e.target.src = fallbackImageDataUri;
              e.target.onerror = null; // Prevent infinite error loop
            }}
          />
          <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Chip 
                label={event.category} 
                size="small" 
                sx={{ 
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  fontWeight: 'medium'
                }} 
              />
              <Chip 
                label={event.status} 
                size="small" 
                sx={{ 
                  backgroundColor: alpha(getStatusColor(event.status), 0.1),
                  color: getStatusColor(event.status),
                  fontWeight: 'medium'
                }} 
              />
            </Box>
            <Typography variant="h6" component="h2" gutterBottom fontWeight="bold" sx={{ lineHeight: 1.3 }}>
              {event.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '3em', maxHeight: '3em', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {event.shortDescription}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <CalendarTodayIcon fontSize="small" sx={{ mr: 1, color: theme.palette.text.secondary }} />
              <Typography variant="body2" color="text.secondary">
                {formatDate(event.startDate)}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <LocationOnIcon fontSize="small" sx={{ mr: 1, color: theme.palette.text.secondary }} />
              <Typography variant="body2" color="text.secondary" noWrap>
                {event.location?.type === 'Virtual' 
                  ? 'Virtual Event' 
                  : event.location?.address?.city && event.location?.address?.country 
                    ? `${event.location.address.city}, ${event.location.address.country}` 
                    : 'Location not specified'}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <AccessTimeIcon fontSize="small" sx={{ mr: 1, color: theme.palette.text.secondary }} />
              <Typography variant="body2" color="text.secondary">
                {event.startTime} - {event.endTime}
              </Typography>
            </Box>
          </CardContent>
        </CardActionArea>
        <CardActions sx={{ justifyContent: 'space-between', p: 2, pt: 0 }}>
          <Button 
            size="small" 
            color="primary" 
            variant="outlined"
            onClick={handleDialogOpen}
          >
            View Details
          </Button>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        </CardActions>
      </Card>
      
      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleViewVolunteers}>
          <ListItemIcon>
            <PeopleIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Volunteers</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleViewRegistrations}>
          <ListItemIcon>
            <PeopleIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Registrations</ListItemText>
        </MenuItem>
        <Divider />
        {event.status === 'Draft' && (
          <MenuItem onClick={() => handleUpdateStatus('Scheduled')}>
            <ListItemIcon>
              <EventAvailableIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText>Schedule</ListItemText>
          </MenuItem>
        )}
        {event.status === 'Scheduled' && (
          <MenuItem onClick={() => handleUpdateStatus('Ongoing')}>
            <ListItemIcon>
              <EventAvailableIcon fontSize="small" color="success" />
            </ListItemIcon>
            <ListItemText>Mark as Ongoing</ListItemText>
          </MenuItem>
        )}
        {(event.status === 'Scheduled' || event.status === 'Ongoing') && (
          <MenuItem onClick={() => handleUpdateStatus('Completed')}>
            <ListItemIcon>
              <EventAvailableIcon fontSize="small" color="secondary" />
            </ListItemIcon>
            <ListItemText>Complete</ListItemText>
          </MenuItem>
        )}
        {(event.status === 'Draft' || event.status === 'Scheduled') && (
          <MenuItem onClick={() => handleUpdateStatus('Cancelled')}>
            <ListItemIcon>
              <EventBusyIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Cancel</ListItemText>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleDelete} sx={{ color: theme.palette.error.main }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
      
      {/* Details Dialog */}
      <Dialog 
        open={open} 
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2
          }}
        >
          <Box display="flex" alignItems="center">
            <Typography variant="h6" component="div">
              {event.title}
            </Typography>
            <Chip 
              label={event.status} 
              color={
                event.status === 'Draft' ? 'info' :
                event.status === 'Scheduled' ? 'primary' :
                event.status === 'Ongoing' ? 'success' :
                event.status === 'Completed' ? 'secondary' :
                'error'
              }
              size="small"
              sx={{ ml: 2 }}
            />
          </Box>
          <IconButton
            aria-label="close"
            onClick={handleDialogClose}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <CardMedia
                component="img"
                height="300"
                image={imageUrl}
                alt={event.title}
                sx={{ objectFit: 'cover', borderRadius: 1, mb: 2 }}
                onError={(e) => {
                  console.log('Dialog image failed to load:', imageUrl);
                  e.target.src = fallbackImageDataUri;
                  e.target.onerror = null; // Prevent infinite error loop
                }}
              />
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip 
                  icon={<CalendarTodayIcon />}
                  label={`${formatDate(event.startDate)}`} 
                  color="primary" 
                  size="small"
                />
                {event.location?.type && (
                  <Chip 
                    icon={<LocationOnIcon />}
                    label={event.location.type} 
                    color="secondary" 
                    size="small"
                  />
                )}
                {event.featured && (
                  <Chip 
                    label="Featured" 
                    color="success" 
                    size="small"
                  />
                )}
              </Box>
              
              {event.capacity && (
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1">
                      Capacity: {event.capacity}
                    </Typography>
                    <Typography variant="body1">
                      Registered: {event.registrations?.count || 0}
                    </Typography>
                  </Box>
                </Box>
              )}
              
              <Divider sx={{ mb: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                About this Event
              </Typography>
              
              <Typography variant="body1" paragraph>
                {event.description}
              </Typography>
              
              {event.agenda && event.agenda.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                    Event Agenda
                  </Typography>
                  <TableContainer component={Paper} sx={{ mb: 3 }}>
                    <Table>
                      <TableBody>
                        {event.agenda.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell width="15%">
                              <Typography variant="body2" fontWeight="medium">
                                {item.time}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight="medium">
                                {item.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {item.description}
                              </Typography>
                            </TableCell>
                            <TableCell width="20%">
                              <Typography variant="body2" color="text.secondary">
                                {item.speaker}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
              
              {event.sponsors && event.sponsors.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                    Sponsors
                  </Typography>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    {event.sponsors.map((sponsor, index) => (
                      <Grid item xs={12} sm={6} md={4} key={index}>
                        <Paper sx={{ p: 2, height: '100%' }}>
                          {sponsor.logo && (
                            <Box 
                              component="img" 
                              src={sponsor.logo}
                              alt={sponsor.name}
                              sx={{ 
                                width: '100%', 
                                height: 80, 
                                objectFit: 'contain',
                                mb: 1,
                                borderRadius: 1
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <Typography variant="body1" fontWeight="medium">
                            {sponsor.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {sponsor.contributionType}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </>
              )}
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Event Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <TableContainer>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Category
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{event.category}</TableCell>
                      </TableRow>
                      
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Date
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{formatDate(event.startDate)}</TableCell>
                      </TableRow>
                      
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Time
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{event.startTime} - {event.endTime}</TableCell>
                      </TableRow>
                      
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Duration
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>
                          {new Date(event.endDate) - new Date(event.startDate) > 86400000 
                            ? `${Math.ceil((new Date(event.endDate) - new Date(event.startDate)) / 86400000)} days` 
                            : `${Math.round((new Date(event.endDate) - new Date(event.startDate)) / 3600000)} hours`}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
              
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Location
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <TableContainer>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Type
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{event.location?.type || 'Not specified'}</TableCell>
                      </TableRow>
                      
                      {event.location?.type === 'Physical' || event.location?.type === 'Hybrid' ? (
                        <>
                          <TableRow>
                            <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                              Address
                            </TableCell>
                            <TableCell sx={{ border: 'none' }}>
                              {event.location?.address?.street ? (
                                <>
                                  {event.location.address.street}<br />
                                  {event.location.address.city}, {event.location.address.state}<br />
                                  {event.location.address.country}, {event.location.address.postalCode}
                                </>
                              ) : (
                                'Address not provided'
                              )}
                            </TableCell>
                          </TableRow>
                        </>
                      ) : null}
                      
                      {event.location?.type === 'Virtual' || event.location?.type === 'Hybrid' ? (
                        <TableRow>
                          <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                            Virtual Link
                          </TableCell>
                          <TableCell sx={{ border: 'none' }}>
                            {event.location?.virtualLink ? (
                              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                                {event.location.virtualLink}
                              </Typography>
                            ) : (
                              'Link not provided'
                            )}
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
              
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Registrations
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body1" fontWeight="medium">
                    Total Registrations: {event.registrations?.count || 0}
                  </Typography>
                  {event.capacity && (
                    <Typography variant="body2" color="text.secondary">
                      Capacity: {event.capacity}
                    </Typography>
                  )}
                </Box>
                
                <Button
                  variant="contained"
                  color={event.registrations?.count > 0 ? "primary" : "inherit"}
                  fullWidth
                  onClick={handleViewRegistrations}
                  startIcon={<PeopleIcon />}
                  sx={{
                    boxShadow: event.registrations?.count > 0 ? 2 : 0,
                    '&:hover': {
                      backgroundColor: event.registrations?.count > 0 ? theme.palette.primary.dark : '',
                      boxShadow: event.registrations?.count > 0 ? 3 : 0,
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  {event.registrations?.count > 0 ? 'View Registrations' : 'No Registrations Yet'}
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleDialogClose} 
            color="inherit"
          >
            Close
          </Button>
          <Button 
            variant="contained" 
            color="primary"
            onClick={handleEdit}
          >
            Edit Event
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EventCard; 