import {React, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  LinearProgress,
  InputAdornment
} from "@mui/material";
import {
  Add  as AddIcon,
  Edit  as EditIcon,
  Delete  as DeleteIcon,
  CheckCircle  as CheckCircleIcon,
  Inventory  as InventoryIcon,
  Search as SearchIcon,
  Clear as ClearIcon
} from "@mui/icons-material";

// Resource categories for dropdown
const RESOURCE_CATEGORIES = [
  'Food and Groceries',
  'Medical Supplies',
  'Clothing and Footwear',
  'Electronics and Devices',
  'Furniture and Appliances',
  'Educational Materials',
  'Stationery and Books',
  'Hygiene Products',
  'Sports Equipment',
  'Construction Materials',
  'Tools and Hardware',
  'Others'
];

// Priority levels for dropdown
const PRIORITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];

function Resources() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredResources, setFilteredResources] = useState([]);
  
  // Dialog state
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    quantity: {
      required: 0,
      received: 0,
      unit: ''
    },
    priority: 'Medium',
    targetDate: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  
  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Add state for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resourceToDelete, setResourceToDelete] = useState(null);
  
  // Add filter states
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Add new state for received quantity dialog
  const [receivedDialogOpen, setReceivedDialogOpen] = useState(false);
  const [receivedQuantity, setReceivedQuantity] = useState(0);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('ngoToken');
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/resources`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        console.log('Resources fetched successfully. Count:', response.data.length);
        setResources(response.data);
        setFilteredResources(response.data);
      } catch (error) {
        console.error('Error fetching resources:', error);
        toast.error('Failed to load resources');
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);
  
  // Filter resources based on search query and filters
  useEffect(() => {
    let filtered = [...resources];
    
    // Apply search filter
    if (searchQuery.trim()) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(resource => 
        resource.name.toLowerCase().includes(lowerCaseQuery) ||
        resource.category.toLowerCase().includes(lowerCaseQuery) ||
        resource.description.toLowerCase().includes(lowerCaseQuery)
      );
    }
    
    // Apply category filter
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(resource => resource.category === categoryFilter);
    }
    
    // Apply status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(resource => resource.status === statusFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'All') {
      filtered = filtered.filter(resource => resource.priority === priorityFilter);
    }
    
    setFilteredResources(filtered);
    // Reset to first page when filtering
    setPage(0);
  }, [searchQuery, categoryFilter, statusFilter, priorityFilter, resources]);
  
  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Get color based on status
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Partially Fulfilled':
        return 'info';
      case 'Fulfilled':
        return 'success';
      default:
        return 'default';
    }
  };
  
  // Get color based on priority
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'error';
      case 'High':
        return 'error';
      case 'Medium':
        return 'warning';
      case 'Low':
        return 'info';
      default:
        return 'default';
    }
  };
  
  // Dialog control functions
  const handleOpenDialog = () => {
    setFormData({
      name: '',
      category: '',
      description: '',
      quantity: {
        required: 0,
        received: 0,
        unit: ''
      },
      priority: 'Medium',
      targetDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setFormErrors({});
    setEditMode(false);
    setOpenDialog(true);
  };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };
  
  // Form handling functions
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: undefined
      });
    }
  };
  
  // Validate form data
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.category) errors.category = 'Category is required';
    if (!formData.quantity.required) errors.quantityRequired = 'Required quantity must be specified';
    if (!formData.quantity.unit.trim()) errors.quantityUnit = 'Unit is required';
    if (!formData.priority) errors.priority = 'Priority is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Submit form
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const token = localStorage.getItem('ngoToken');
      if (!token) {
        toast.error('Please login again');
        navigate('/login');
        return;
      }
      
      console.log('Submitting form data:', formData);
      
      // Check and ensure proper format of data before sending
      const dataToSend = {
        ...formData,
        quantity: {
          required: Number(formData.quantity.required),
          received: Number(formData.quantity.received || 0),
          unit: formData.quantity.unit
        },
        targetDate: new Date(formData.targetDate).toISOString(),
        status: formData.status || 'Pending' // Set initial status for new resources
      };
      
      if (editMode && selectedResource) {
        // Update existing resource
        console.log(`Updating resource: ${selectedResource._id}`);
        const response = await axios.put(
          `${import.meta.env.VITE_API_URL}/api/resources/${selectedResource._id}`,
          dataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        console.log('Resource updated successfully:', response.data);
        const updatedResource = response.data;
        setResources(resources.map(res =>
          res._id === selectedResource._id ? updatedResource : res
        ));
        toast.success('Resource updated successfully');
      } else {
        // Create new resource
        console.log('Creating new resource');
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/resources`,
          dataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        console.log('Resource created successfully:', response.data);
        const newResource = response.data;
        setResources([...resources, newResource]);
        toast.success('Resource added successfully');
      }

      handleCloseDialog();
      
    } catch (error) {
      console.error('Error saving resource:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        
        // Handle validation errors
        if (error.response.status === 400 && error.response.data.errors) {
          const errorMessages = error.response.data.errors.join(', ');
          toast.error(errorMessages);
        } else {
          toast.error(error.response.data.message || 'Failed to save resource');
        }
      } else if (error.request) {
        console.error('Request made but no response received');
        toast.error('Server not responding. Please try again later.');
      } else {
        console.error('Error message:', error.message);
        toast.error(`Error: ${error.message}`);
      }
    }
  };
  
  // Edit resource
  const handleEdit = (resourceId) => {
    const resource = resources.find(r => r._id === resourceId);
    if (!resource) return;
    
    setSelectedResource(resource);
    setFormData({
      name: resource.name,
      category: resource.category,
      description: resource.description,
      quantity: { ...resource.quantity },
      priority: resource.priority,
      targetDate: resource.targetDate.split('T')[0],
      notes: resource.notes || ''
    });
    setEditMode(true);
    setOpenDialog(true);
  };
  
  // Delete resource
  const handleDelete = async (resourceId) => {
    try {
      const token = localStorage.getItem('ngoToken');
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/resources/${resourceId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setResources(resources.filter(res => res._id !== resourceId));
      toast.success('Resource deleted successfully');
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast.error(error.response?.data?.message || 'Failed to delete resource');
    }
  };
  
  // Mark resource as fulfilled
  const handleMarkFulfilled = async (resourceId) => {
    try {
      const token = localStorage.getItem('ngoToken');
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/resources/${resourceId}/fulfill`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      const updatedResource = response.data;
      setResources(resources.map(res => 
        res._id === resourceId ? updatedResource : res
      ));
      toast.success('Resource marked as fulfilled');
    } catch (error) {
      console.error('Error marking resource as fulfilled:', error);
      toast.error(error.response?.data?.message || 'Failed to mark resource as fulfilled');
    }
  };
  
  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Calculate metrics
  const totalResources = resources.length;
  const pendingResources = resources.filter(r => r.status === 'Pending').length;
  const fulfilledResources = resources.filter(r => r.status === 'Fulfilled').length;
  
  // Get current page of resources
  const paginatedResources = filteredResources.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Get unique status values from resources
  const statuses = ['All', 'Pending', 'Partially Fulfilled', 'Fulfilled'];

  // Add new handler for updating received quantity
  const handleUpdateReceived = async (resourceId) => {
    try {
      const token = localStorage.getItem('ngoToken');
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/resources/${resourceId}/received`,
        { received: Number(receivedQuantity) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const updatedResource = response.data;
      setResources(resources.map(res => 
        res._id === resourceId ? updatedResource : res
      ));
      toast.success('Received quantity updated successfully');
      setReceivedDialogOpen(false);
      setReceivedQuantity(0);
    } catch (error) {
      console.error('Error updating received quantity:', error);
      toast.error(error.response?.data?.message || 'Failed to update received quantity');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3,
          overflow: 'hidden',
        }}
      >
        {/* Page Header */}
        <Box
          sx={{
            p: 3,
            pb: 1,
            background: 'linear-gradient(45deg, #3a8dff 0%, #86b9ff 100%)',
            color: 'white',
          }}
        >
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Resource Management
          </Typography>
          <Typography variant="body1" sx={{ mb: 1, opacity: 0.9 }}>
            Track, request, and manage resources for your NGO's programs
          </Typography>
          <Chip 
            label={`Registered as: NGO #${localStorage.getItem('ngoInfo') ? JSON.parse(localStorage.getItem('ngoInfo')).registrationNumber : 'N/A'}`}
            sx={{ 
              color: 'white', 
              bgcolor: 'rgba(255, 255, 255, 0.15)', 
              mb: 2,
              '& .MuiChip-label': { fontWeight: 500 }
            }}
            icon={<InventoryIcon style={{ color: 'white' }} />}
          />
        </Box>

        {/* Summary Cards */}
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 120,
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Total Resources
                </Typography>
                <Typography variant="h3" component="div" sx={{ fontWeight: 600 }}>
                  {totalResources}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 120,
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Pending
                </Typography>
                <Typography variant="h3" component="div" sx={{ fontWeight: 600 }}>
                  {pendingResources}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 120,
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Fulfilled
                </Typography>
                <Typography variant="h3" component="div" sx={{ fontWeight: 600 }}>
                  {fulfilledResources}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 120,
                  borderRadius: 2,
                }}
              >
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%' 
                }}>
                  <Button 
                    variant="contained" 
                    color="primary"
                    startIcon={<AddIcon />}
                    sx={{ width: '100%' }}
                    onClick={handleOpenDialog}
                  >
                    Request Resource
                  </Button>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>
        
        {/* Search and Filter Box */}
        <Box sx={{ p: 3, pt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search resources by name, category, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="clear search"
                        onClick={() => setSearchQuery('')}
                        edge="end"
                        size="small"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    label="Category"
                  >
                    <MenuItem value="All">All Categories</MenuItem>
                    {RESOURCE_CATEGORIES.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    {statuses.map(status => (
                      <MenuItem key={status} value={status}>{status}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    label="Priority"
                  >
                    <MenuItem value="All">All Priorities</MenuItem>
                    {PRIORITY_LEVELS.map(priority => (
                      <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {(categoryFilter !== 'All' || statusFilter !== 'All' || priorityFilter !== 'All') && (
                  <Button 
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setCategoryFilter('All');
                      setStatusFilter('All');
                      setPriorityFilter('All');
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </Box>
            </Grid>
          </Grid>
        </Box>
        
        {/* Resources Table */}
        <Box sx={{ p: 3, pt: 0 }}>
          <Paper elevation={0} sx={{ width: '100%', overflow: 'hidden' }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : filteredResources.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6">No resources found</Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Try adjusting your search criteria
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleOpenDialog}
                  startIcon={<AddIcon />}
                  sx={{ mt: 2 }}
                >
                  Add New Resource
                </Button>
              </Box>
            ) : (
              <>
                <TableContainer sx={{ maxHeight: 440 }}>
                  <Table stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>Resource</TableCell>
                        <TableCell>Category</TableCell>
                        <TableCell>Quantity</TableCell>
                        <TableCell>Priority</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Target Date</TableCell>
                        <TableCell align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedResources.map((resource) => (
                        <TableRow key={resource._id} hover>
                          <TableCell>
                            <Typography fontWeight="medium">{resource.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {resource.description?.substring(0, 60)}{resource.description?.length > 60 ? '...' : ''}
                            </Typography>
                          </TableCell>
                          <TableCell>{resource.category}</TableCell>
                          <TableCell>
                            {resource.quantity.received || 0} / {resource.quantity.required} {resource.quantity.unit}
                            <LinearProgress 
                              variant="determinate" 
                              value={Math.min((resource.quantity.received / resource.quantity.required) * 100, 100)} 
                              sx={{ 
                                mt: 1, 
                                height: 6, 
                                borderRadius: 1,
                                bgcolor: 'grey.200',
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: getStatusColor(resource.status),
                                  borderRadius: 1
                                }
                              }} 
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={resource.priority} 
                              color={getPriorityColor(resource.priority)} 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={resource.status} 
                              color={getStatusColor(resource.status)} 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell>{formatDate(resource.targetDate)}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <IconButton 
                                size="small" 
                                color="info"
                                onClick={() => {
                                  setReceivedQuantity(resource.quantity.received || 0);
                                  setResourceToDelete(resource);
                                  setReceivedDialogOpen(true);
                                }}
                                title="Update received quantity"
                              >
                                <InventoryIcon fontSize="small" />
                              </IconButton>
                              
                              <IconButton 
                                size="small" 
                                color="primary" 
                                onClick={() => handleEdit(resource._id)}
                                title="Edit resource"
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              
                              {resource.status !== 'Fulfilled' && (
                                <IconButton 
                                  size="small" 
                                  color="success"
                                  onClick={() => handleMarkFulfilled(resource._id)}
                                  title="Mark as fulfilled"
                                >
                                  <CheckCircleIcon fontSize="small" />
                                </IconButton>
                              )}
                              
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={() => {
                                  setResourceToDelete(resource);
                                  setDeleteDialogOpen(true);
                                }}
                                title="Delete resource"
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={filteredResources.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </>
            )}
          </Paper>
        </Box>
      </Box>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setResourceToDelete(null);
        }}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you sure you want to delete the resource 
            <Typography component="span" fontWeight="bold" sx={{ mx: 1 }}>
              {resourceToDelete?.name}
            </Typography>? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false);
            setResourceToDelete(null);
          }} color="primary">
            Cancel
          </Button>
          <Button onClick={() => {
            handleDelete(resourceToDelete._id);
            setDeleteDialogOpen(false);
            setResourceToDelete(null);
          }} color="error" variant="contained" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Resource Request Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editMode ? 'Edit Resource' : 'Request New Resource'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Resource Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                error={!!formErrors.name}
                helperText={formErrors.name}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formErrors.category} required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  label="Category"
                >
                  {RESOURCE_CATEGORIES.map(category => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                </Select>
                {formErrors.category && (
                  <FormHelperText>{formErrors.category}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formErrors.priority} required>
                <InputLabel>Priority</InputLabel>
                <Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  label="Priority"
                >
                  {PRIORITY_LEVELS.map(level => (
                    <MenuItem key={level} value={level}>{level}</MenuItem>
                  ))}
                </Select>
                {formErrors.priority && (
                  <FormHelperText>{formErrors.priority}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Required Quantity"
                name="quantity.required"
                value={formData.quantity.required}
                onChange={handleInputChange}
                error={!!formErrors.quantityRequired}
                helperText={formErrors.quantityRequired}
                required
                InputProps={{ inputProps: { min: 1 } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Unit (e.g., kg, boxes)"
                name="quantity.unit"
                value={formData.quantity.unit}
                onChange={handleInputChange}
                error={!!formErrors.quantityUnit}
                helperText={formErrors.quantityUnit}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Target Date"
                name="targetDate"
                value={formData.targetDate}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Provide details about this resource request..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSubmit}
          >
            {editMode ? 'Update' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add new dialog for updating received quantity */}
      <Dialog
        open={receivedDialogOpen}
        onClose={() => {
          setReceivedDialogOpen(false);
          setResourceToDelete(null);
          setReceivedQuantity(0);
        }}
        aria-labelledby="received-dialog-title"
        aria-describedby="received-dialog-description"
      >
        <DialogTitle id="received-dialog-title">
          Update Received Quantity
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Current received quantity: {resourceToDelete?.quantity.received || 0} {resourceToDelete?.quantity.unit}
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="New Received Quantity"
            type="number"
            fullWidth
            value={receivedQuantity}
            onChange={(e) => setReceivedQuantity(e.target.value)}
            InputProps={{ inputProps: { min: 0 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setReceivedDialogOpen(false);
            setResourceToDelete(null);
            setReceivedQuantity(0);
          }} color="primary">
            Cancel
          </Button>
          <Button 
            onClick={() => handleUpdateReceived(resourceToDelete._id)} 
            color="primary" 
            variant="contained"
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Resources; 