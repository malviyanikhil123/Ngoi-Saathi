import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, 
  Container, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Button, 
  Chip, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  useTheme,
  alpha,
  Tabs,
  Tab,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [pendingNGOs, setPendingNGOs] = useState([]);
  const [approvedNGOs, setApprovedNGOs] = useState([]);
  const [rejectedNGOs, setRejectedNGOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedNGO, setSelectedNGO] = useState(null);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [detailsNGO, setDetailsNGO] = useState(null);
  const theme = useTheme();

  // Function to fetch NGOs based on status
  const fetchNGOs = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get pending NGOs
      const pendingResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/ngo-auth/admin/pending`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      setPendingNGOs(pendingResponse.data || []);
      
      // Get approved NGOs (assuming endpoint exists)
      const approvedResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/ngo-auth/admin/approved`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      setApprovedNGOs(approvedResponse.data || []);
      
      // Get rejected NGOs (assuming endpoint exists)
      const rejectedResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/ngo-auth/admin/rejected`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      setRejectedNGOs(rejectedResponse.data || []);
    } catch (error) {
      console.error('Error fetching NGOs:', error);
      setError('Failed to fetch NGOs. Please try again later.');
      
      // Set empty arrays to prevent null errors
      setPendingNGOs([]);
      setApprovedNGOs([]);
      setRejectedNGOs([]);
      
      toast.error('Error fetching NGO data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch NGOs on component mount
  useEffect(() => {
    fetchNGOs();
  }, []);

  // Function to handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Function to handle NGO approval
  const handleApproveNGO = async (ngoId) => {
    try {
      setLoading(true);
      await axios.put(
        `${import.meta.env.VITE_API_URL}/ngo-auth/admin/approve/${ngoId}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      
      // Refresh NGO lists
      await fetchNGOs();
      toast.success('NGO approved successfully');
    } catch (error) {
      console.error('Error approving NGO:', error);
      toast.error('Failed to approve NGO');
    } finally {
      setLoading(false);
    }
  };

  // Function to open reject dialog
  const openRejectNGODialog = (ngo) => {
    setSelectedNGO(ngo);
    setRejectReason('');
    setOpenRejectDialog(true);
  };

  // Function to handle NGO rejection
  const handleRejectNGO = async () => {
    if (!selectedNGO) return;
    
    try {
      setLoading(true);
      await axios.put(
        `${import.meta.env.VITE_API_URL}/ngo-auth/admin/reject/${selectedNGO._id}`,
        { reason: rejectReason },
        { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      
      // Close dialog
      setOpenRejectDialog(false);
      setSelectedNGO(null);
      
      // Refresh NGO lists
      await fetchNGOs();
      toast.success('NGO rejected successfully');
    } catch (error) {
      console.error('Error rejecting NGO:', error);
      toast.error('Failed to reject NGO');
    } finally {
      setLoading(false);
    }
  };

  // Function to open details dialog
  const openNGODetails = (ngo) => {
    setDetailsNGO(ngo);
    setOpenDetailsDialog(true);
  };

  // Render NGO table
  const renderNGOTable = (ngos, statusType) => {
    if (loading && ngos.length === 0) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (ngos.length === 0) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="textSecondary">No NGOs found</Typography>
        </Box>
      );
    }

    return (
      <TableContainer component={Paper} sx={{ mt: 2, boxShadow: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
            <TableRow>
              <TableCell><Typography fontWeight="bold">Name</Typography></TableCell>
              <TableCell><Typography fontWeight="bold">Registration Number</Typography></TableCell>
              <TableCell><Typography fontWeight="bold">Email</Typography></TableCell>
              <TableCell><Typography fontWeight="bold">Type</Typography></TableCell>
              <TableCell><Typography fontWeight="bold">Registered Date</Typography></TableCell>
              <TableCell><Typography fontWeight="bold">Actions</Typography></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ngos.map((ngo) => (
              <TableRow key={ngo._id} hover>
                <TableCell>{ngo.name}</TableCell>
                <TableCell>
                  {ngo.details?.registrationNumber || ngo.registrationNumber}
                </TableCell>
                <TableCell>{ngo.email}</TableCell>
                <TableCell>
                  {ngo.details?.type || 'N/A'}
                </TableCell>
                <TableCell>
                  {new Date(ngo.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="View Details">
                      <IconButton 
                        size="small" 
                        color="info" 
                        onClick={() => openNGODetails(ngo)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    
                    {statusType === 'pending' && (
                      <>
                        <Tooltip title="Approve NGO">
                          <IconButton 
                            size="small" 
                            color="success" 
                            onClick={() => handleApproveNGO(ngo._id)}
                          >
                            <ApproveIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject NGO">
                          <IconButton 
                            size="small" 
                            color="error" 
                            onClick={() => openRejectNGODialog(ngo)}
                          >
                            <RejectIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Admin Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage NGO registrations and approvals
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button 
            startIcon={<RefreshIcon />} 
            onClick={fetchNGOs}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ boxShadow: 3, borderRadius: 2, overflow: 'hidden' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography>Pending</Typography>
                {pendingNGOs.length > 0 && (
                  <Chip 
                    label={pendingNGOs.length} 
                    color="warning" 
                    size="small" 
                  />
                )}
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography>Approved</Typography>
                {approvedNGOs.length > 0 && (
                  <Chip 
                    label={approvedNGOs.length} 
                    color="success" 
                    size="small" 
                  />
                )}
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography>Rejected</Typography>
                {rejectedNGOs.length > 0 && (
                  <Chip 
                    label={rejectedNGOs.length} 
                    color="error" 
                    size="small" 
                  />
                )}
              </Box>
            } 
          />
        </Tabs>
        <Divider />
        
        <Box sx={{ p: 0 }}>
          {tabValue === 0 && renderNGOTable(pendingNGOs, 'pending')}
          {tabValue === 1 && renderNGOTable(approvedNGOs, 'approved')}
          {tabValue === 2 && renderNGOTable(rejectedNGOs, 'rejected')}
        </Box>
      </Paper>

      {/* Reject Dialog */}
      <Dialog open={openRejectDialog} onClose={() => setOpenRejectDialog(false)}>
        <DialogTitle>Reject NGO Registration</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Are you sure you want to reject {selectedNGO?.name}'s registration?
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Reason for Rejection"
            type="text"
            fullWidth
            multiline
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>Cancel</Button>
          <Button onClick={handleRejectNGO} color="error" variant="contained">
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {/* NGO Details Dialog */}
      <Dialog 
        open={openDetailsDialog} 
        onClose={() => setOpenDetailsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          NGO Details
          <IconButton
            aria-label="close"
            onClick={() => setOpenDetailsDialog(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <RejectIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {detailsNGO && (
            <Box>
              <Typography variant="h6" gutterBottom>Basic Information</Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" width="30%"><strong>Name</strong></TableCell>
                      <TableCell>{detailsNGO.name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Registration Number</strong></TableCell>
                      <TableCell>{detailsNGO.details?.registrationNumber || detailsNGO.registrationNumber}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Email</strong></TableCell>
                      <TableCell>{detailsNGO.email}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Type</strong></TableCell>
                      <TableCell>{detailsNGO.details?.type || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Categories</strong></TableCell>
                      <TableCell>
                        {detailsNGO.details?.categories?.join(', ') || 'N/A'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Established Year</strong></TableCell>
                      <TableCell>{detailsNGO.details?.establishedYear || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Registered On</strong></TableCell>
                      <TableCell>{new Date(detailsNGO.createdAt).toLocaleString()}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="h6" gutterBottom>Contact Information</Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" width="30%"><strong>Phone</strong></TableCell>
                      <TableCell>{detailsNGO.details?.contactDetails?.phone || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Website</strong></TableCell>
                      <TableCell>{detailsNGO.details?.contactDetails?.website || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>Address</strong></TableCell>
                      <TableCell>
                        {detailsNGO.details?.address ? (
                          <>
                            {detailsNGO.details.address.street}, {detailsNGO.details.address.city}, {detailsNGO.details.address.state}, {detailsNGO.details.address.country}, {detailsNGO.details.address.postalCode}
                          </>
                        ) : 'N/A'}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="h6" gutterBottom>Legal Information</Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" width="30%"><strong>PAN Number</strong></TableCell>
                      <TableCell>{detailsNGO.details?.panNumber || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>12A Registration</strong></TableCell>
                      <TableCell>{detailsNGO.details?.twelveARegNumber || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>80G Registration</strong></TableCell>
                      <TableCell>{detailsNGO.details?.eightyGRegNumber || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>FCRA Number</strong></TableCell>
                      <TableCell>{detailsNGO.details?.fcraNumber || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th"><strong>GSTIN</strong></TableCell>
                      <TableCell>{detailsNGO.details?.gstin || 'N/A'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {detailsNGO.details?.documents && (
                <>
                  <Typography variant="h6" gutterBottom>Documents</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                    {detailsNGO.details.documents.registrationCertificate && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.registrationCertificate} 
                        target="_blank"
                      >
                        Registration Certificate
                      </Button>
                    )}
                    {detailsNGO.details.documents.panCard && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.panCard} 
                        target="_blank"
                      >
                        PAN Card
                      </Button>
                    )}
                    {detailsNGO.details.documents.twelveACertificate && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.twelveACertificate} 
                        target="_blank"
                      >
                        12A Certificate
                      </Button>
                    )}
                    {detailsNGO.details.documents.eightyGCertificate && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.eightyGCertificate} 
                        target="_blank"
                      >
                        80G Certificate
                      </Button>
                    )}
                    {detailsNGO.details.documents.bankStatement && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.bankStatement} 
                        target="_blank"
                      >
                        Bank Statement
                      </Button>
                    )}
                    {detailsNGO.details.documents.moaAoa && (
                      <Button 
                        variant="outlined" 
                        component="a" 
                        href={detailsNGO.details.documents.moaAoa} 
                        target="_blank"
                      >
                        MOA/AOA
                      </Button>
                    )}
                  </Box>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetailsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard; 