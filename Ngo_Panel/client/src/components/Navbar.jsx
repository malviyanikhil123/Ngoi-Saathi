import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  Container,
  Avatar,
  Button,
  Tooltip,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme,
  Badge,
  Fade,
  alpha,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  MonetizationOn as DonationIcon,
  People as PeopleIcon,
  Event as EventIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Help as HelpIcon,
  Inventory as InventoryIcon
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import UnderDevelopmentModal from './UnderDevelopmentModal';
import logo from '../assets/Logo/Final_Logo_top-2.png';

const pages = [
  { name: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { name: 'Donations', path: '/donations', icon: <DonationIcon /> },
  { name: 'Events', path: '/events', icon: <EventIcon /> },
  { name: 'Volunteers', path: '/volunteers', icon: <PeopleIcon /> },
  { name: 'Resources', path: '/resources', icon: <InventoryIcon /> },
  { name: 'Reports', path: '/reports', icon: <AssessmentIcon /> }
];

const Navbar = () => {
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [anchorElNotifications, setAnchorElNotifications] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Get NGO info from localStorage
  const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
  const ngoName = ngoInfo.name || 'NGO Panel';
  const ngoInitials = ngoName.split(' ').map(word => word[0]).join('').toUpperCase();

  // Sample notifications - in a real app, these would come from an API
  useEffect(() => {
    setNotifications([
      { id: 1, type: 'donation', message: 'New donation received of ₹5,000', read: false, time: '10 min ago' },
      { id: 2, type: 'volunteer', message: 'New volunteer application', read: false, time: '1 hour ago' },
      { id: 3, type: 'event', message: 'Event "Charity Run" is tomorrow', read: true, time: '3 hours ago' },
    ]);
  }, []);

  const unreadNotifications = notifications.filter(notification => !notification.read).length;

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNotifications = (event) => {
    setAnchorElNotifications(event.currentTarget);
  };

  const handleCloseNotifications = () => {
    setAnchorElNotifications(null);
  };

  const handleToggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('ngoToken');
    localStorage.removeItem('ngoInfo');
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'donation': return <DonationIcon fontSize="small" color="primary" />;
      case 'volunteer': return <PeopleIcon fontSize="small" color="secondary" />;
      case 'event': return <EventIcon fontSize="small" color="info" />;
      default: return <NotificationsIcon fontSize="small" />;
    }
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({ ...notification, read: true })));
    toast.success('All notifications marked as read');
  };

  // Handle showing modal for coming soon features
  const handleNavigation = (path, name) => {
    // First navigate to the page
    navigate(path);

    // Then show the modal if it's a feature under development
    if (name === 'Reports') {
      setFeatureName('Reports & Analytics');
      setIsModalOpen(true);
    } else if (name === 'Volunteers') {
      setFeatureName('Volunteer Management');
      setIsModalOpen(true);
    }
  };

  // Handle modal close - just close the modal, navigation is handled by the modal itself
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  // Modal state for "Under Development" features
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [featureName, setFeatureName] = useState('');

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backdropFilter: 'blur(10px)',
          backgroundColor: alpha(theme.palette.background.default, 0.8),
          borderBottom: `1px solid ${theme.palette.divider}`,
          color: theme.palette.text.primary
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 70 }}>
            {/* Mobile Menu Icon */}
            {isMobile && (
              <IconButton
                size="large"
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={handleToggleDrawer}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo */}
            <Box
              component={Link}
              to="/dashboard"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
                mr: 2
              }}
            >
              <img
                src={logo}
                alt="NGO Logo"
                style={{ 
                  width: 40, 
                  height: 40,
                  marginRight: 8,
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />

              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography
                  variant="h6"
                  noWrap
                  sx={{
                    fontFamily: '"Poppins", "Roboto", sans-serif',
                    fontWeight: 800,
                    letterSpacing: '.2rem',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: { xs: 'none', md: 'flex' },
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: -2,
                      left: 0,
                      width: '40%',
                      height: 3,
                      background: `linear-gradient(90deg, ${theme.palette.primary.main}, transparent)`,
                      borderRadius: '2px',
                    }
                  }}
                >
                  NGO SAATHI
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    display: { xs: 'none', md: 'flex' },
                    color: theme.palette.text.secondary,
                    fontStyle: 'italic',
                    ml: 0.5,
                  }}
                >
                  Empowering Change Together
                </Typography>
              </Box>
            </Box>

            {/* Mobile Logo */}
            <Box
              sx={{
                display: { xs: 'flex', md: 'none' },
                flexGrow: 1,
                alignItems: 'center'
              }}
            >
              <Typography
                variant="h6"
                noWrap
                component={Link}
                to="/dashboard"
                sx={{
                  fontFamily: '"Poppins", "Roboto", sans-serif',
                  fontWeight: 800,
                  letterSpacing: '.1rem',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textDecoration: 'none',
                }}
              >
                NGO SAATHI
              </Typography>
            </Box>

            {/* Desktop Navigation */}
            <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, ml: 2 }}>
              {pages.map((page) => (
                <Button
                  key={page.name}
                  onClick={() => handleNavigation(page.path, page.name)}
                  sx={{
                    mx: 0.5,
                    px: 2,
                    py: 1,
                    color: isActive(page.path) ? theme.palette.primary.main : theme.palette.text.primary,
                    backgroundColor: isActive(page.path)
                      ? alpha(theme.palette.primary.main, 0.1)
                      : 'transparent',
                    borderRadius: '10px',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    },
                    transition: 'all 0.2s ease-in-out',
                    fontWeight: isActive(page.path) ? 600 : 500,
                  }}
                  startIcon={page.icon}
                >
                  {page.name}
                </Button>
              ))}
            </Box>

            {/* Notification Icon */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Tooltip title="Notifications">
                <IconButton
                  color="inherit"
                  onClick={handleOpenNotifications}
                  sx={{
                    mx: 1,
                    backgroundColor: anchorElNotifications ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                    transition: 'all 0.2s',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  <Badge badgeContent={unreadNotifications} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Menu
                sx={{ mt: '45px' }}
                id="notifications-menu"
                anchorEl={anchorElNotifications}
                anchorOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorElNotifications)}
                onClose={handleCloseNotifications}
                TransitionComponent={Fade}
                PaperProps={{
                  elevation: 3,
                  sx: {
                    width: 320,
                    maxHeight: 400,
                    overflow: 'auto',
                    borderRadius: 2,
                  }
                }}
              >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6">Notifications</Typography>
                  <Button
                    size="small"
                    onClick={markAllAsRead}
                    disabled={unreadNotifications === 0}
                  >
                    Mark all as read
                  </Button>
                </Box>
                <Divider />
                {notifications.length === 0 ? (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No notifications
                    </Typography>
                  </Box>
                ) : (
                  notifications.map((notification) => (
                    <MenuItem
                      key={notification.id}
                      onClick={handleCloseNotifications}
                      sx={{
                        py: 1.5,
                        px: 2,
                        borderLeft: notification.read ? 'none' : `4px solid ${theme.palette.primary.main}`,
                        backgroundColor: notification.read ? 'transparent' : alpha(theme.palette.primary.main, 0.05),
                      }}
                    >
                      <ListItemIcon>
                        {getNotificationIcon(notification.type)}
                      </ListItemIcon>
                      <Box sx={{ ml: 1 }}>
                        <Typography variant="body2" noWrap>
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {notification.time}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))
                )}
                <Divider />
                <Box sx={{ p: 1, textAlign: 'center' }}>
                  <Button
                    size="small"
                    fullWidth
                    onClick={() => {
                      handleCloseNotifications();
                      // Navigate to notifications page (if implemented)
                    }}
                  >
                    View all notifications
                  </Button>
                </Box>
              </Menu>

              {/* Help Icon */}
              <Tooltip title="Help & Resources">
                <IconButton
                  color="inherit"
                  sx={{
                    mx: 1,
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                  onClick={() => toast.success('Help resources coming soon!')}
                >
                  <HelpIcon />
                </IconButton>
              </Tooltip>
            </Box>

            {/* User Menu */}
            <Box sx={{ flexGrow: 0, ml: 1 }}>
              <Tooltip title="Account settings">
                <IconButton
                  onClick={handleOpenUserMenu}
                  sx={{
                    p: 0,
                    border: `2px solid ${theme.palette.primary.main}`,
                    transition: 'all 0.2s',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    },
                    borderRadius: '50%',
                    overflow: 'hidden'
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      color: theme.palette.common.white,
                      width: 40,
                      height: 40
                    }}
                  >
                    {ngoName.charAt(0)}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                sx={{ mt: '45px' }}
                id="menu-appbar"
                anchorEl={anchorElUser}
                anchorOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
                TransitionComponent={Fade}
                PaperProps={{
                  elevation: 3,
                  sx: {
                    minWidth: 200,
                    borderRadius: 2,
                  }
                }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight="bold">{ngoName}</Typography>
                  <Typography variant="body2" color="text.secondary">{ngoInfo.email}</Typography>
                </Box>
                <Divider />
                <MenuItem onClick={() => { handleCloseUserMenu(); navigate('/profile'); }}>
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  <Typography>Profile</Typography>
                </MenuItem>
                <MenuItem onClick={() => { handleCloseUserMenu(); navigate('/profile'); }}>
                  <ListItemIcon>
                    <SettingsIcon fontSize="small" />
                  </ListItemIcon>
                  <Typography>Settings</Typography>
                </MenuItem>
                <Divider />
                <MenuItem onClick={() => { handleCloseUserMenu(); handleLogout(); }}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  <Typography color="error">Logout</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={handleToggleDrawer}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            borderRadius: '0 10px 10px 0',
          },
        }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
          <Avatar
            sx={{ 
              bgcolor: theme.palette.primary.main,
              color: theme.palette.common.white,
              width: 40, 
              height: 40,
              mr: 2
            }}
          >
            {ngoName.charAt(0)}
          </Avatar>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {ngoName}
          </Typography>
        </Box>
        <Divider />
        <List sx={{ p: 1 }}>
          {pages.map((page) => (
            <ListItem key={page.name} disablePadding>
              <ListItemButton
                onClick={() => {
                  handleToggleDrawer();
                  handleNavigation(page.path, page.name);
                }}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderRadius: '10px',
                  mb: 0.5,
                  backgroundColor: isActive(page.path)
                    ? alpha(theme.palette.primary.main, 0.1)
                    : 'transparent',
                }}
              >
                <ListItemIcon sx={{ color: isActive(page.path) ? theme.palette.primary.main : 'inherit' }}>
                  {page.icon}
                </ListItemIcon>
                <ListItemText
                  primary={page.name}
                  primaryTypographyProps={{
                    fontWeight: isActive(page.path) ? 600 : 400,
                    color: isActive(page.path) ? theme.palette.primary.main : 'inherit'
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider />
        <List sx={{ px: 1 }}>
          <ListItem disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              component={Link}
              to="/profile"
              onClick={handleToggleDrawer}
              sx={{ borderRadius: 2 }}
            >
              <ListItemIcon>
                <PersonIcon />
              </ListItemIcon>
              <ListItemText primary="Profile" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => {
                handleToggleDrawer();
                handleLogout();
              }}
              sx={{ borderRadius: 2 }}
            >
              <ListItemIcon>
                <LogoutIcon color="error" />
              </ListItemIcon>
              <ListItemText primary="Logout" primaryTypographyProps={{ color: 'error' }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>

      {/* Under Development Modal */}
      <UnderDevelopmentModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        featureName={featureName}
      />
    </>
  );
};

export default Navbar; 