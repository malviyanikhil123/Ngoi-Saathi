import React from 'react';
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
  CardMedia,
  CardActions,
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
  Modal,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Avatar,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Campaign as CampaignIcon,
  MonetizationOn as MonetizationOnIcon,
  CalendarToday as CalendarTodayIcon,
  Description as DescriptionIcon,
  Assessment as AssessmentIcon,
  CreditCard as CreditCardIcon,
  AccountCircle as AccountCircleIcon,
  TrendingUp as TrendingUpIcon,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
  BarChart as BarChartIcon,
  AccessTime as AccessTimeIcon
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  ArcElement,
  Title, 
  Tooltip as ChartTooltip, 
  Legend, 
  Filler 
} from 'chart.js';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  Title, 
  ChartTooltip, 
  Legend,
  Filler
);

// Import CampaignCard component
import CampaignCard from '../components/CampaignCard';

const Donations = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalDonations, setTotalDonations] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [openModal, setOpenModal] = useState(false);
  const [campaignData, setCampaignData] = useState({
    Image_URL: '',
    NGO_Name: '',
    Description: '',
    Category: 'General',
    Target_Amount: 0,
    Raised_Amount: 0,
    Donation_Link: '',
    Contact: {
      Email: '',
      Phone: ''
    },
    Created_At: new Date()
  });
  const [errors, setErrors] = useState({});
  const [showCampaigns, setShowCampaigns] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    if (!token) {
      navigate('/');
      return;
    }

    const fetchDonations = async () => {
      try {
        setLoading(true);
        
        // Try the NGO dashboard endpoint first
        try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donations`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
              page: page + 1,
            limit: rowsPerPage,
            search: searchQuery,
            status: tabValue === 0 ? 'all' : tabValue === 1 ? 'completed' : 'pending',
            sortBy: sortField,
            sortDirection
          }
        });
        
          // If we get valid data, use it
          if (response.data.donations && response.data.donations.length > 0) {
        setDonations(response.data.donations);
            setTotalDonations(response.data.pagination?.totalDonations || 0);
            setLoading(false);
            return;
          }
        } catch (dashboardError) {
          console.error('NGO dashboard donations endpoint failed:', dashboardError);
          // Continue to fallback methods
        }
        
        // Next, try the donation history endpoint
        try {
          const historyResponse = await axios.get(`${import.meta.env.VITE_API_URL}/`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          if (historyResponse.data.success && historyResponse.data.donations) {
            let donationData = historyResponse.data.donations;
            
            // Apply status filter
            if (tabValue === 1) {
              donationData = donationData.filter(d => 
                d.status === 'Completed' || d.status === 'completed'
              );
            } else if (tabValue === 2) {
              donationData = donationData.filter(d => 
                d.status === 'Pending' || d.status === 'pending'
              );
            }
            
            // Apply search filter
            if (searchQuery) {
              donationData = donationData.filter(d => 
                (d.donor && d.donor.toString().includes(searchQuery)) || 
                (d.donorname && d.donorname.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (d.cause && d.cause.toString().includes(searchQuery)) ||
                (d.notes && d.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()))
              );
            }
            
            // Apply sorting
            donationData.sort((a, b) => {
              let valueA, valueB;
              
              if (sortField === 'date') {
                valueA = new Date(a.date || a.donationDate);
                valueB = new Date(b.date || b.donationDate);
              } else if (sortField === 'amount') {
                valueA = a.amount;
                valueB = b.amount;
              } else if (sortField === 'status') {
                valueA = a.status;
                valueB = b.status;
              } else if (sortField === 'donor.name') {
                valueA = a.donorname || (typeof a.donor === 'string' ? a.donor : a.donor?.name || '');
                valueB = b.donorname || (typeof b.donor === 'string' ? b.donor : b.donor?.name || '');
              } else {
                valueA = a[sortField];
                valueB = b[sortField];
              }
              
              if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
              if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
              return 0;
            });
            
            // Apply pagination
            const totalItems = donationData.length;
            const paginatedData = donationData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
            
            setDonations(paginatedData);
            setTotalDonations(totalItems);
        setLoading(false);
            return;
          }
        } catch (historyError) {
          console.error('Donation history endpoint failed:', historyError);
          // Continue to MongoDB direct access
        }
        
        // Next, try the direct MongoDB access endpoint
        try {
          const mongoDbResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/mongodb/donation-histories`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          if (mongoDbResponse.data && mongoDbResponse.data.length > 0) {
            let donationData = mongoDbResponse.data;
            
            // Apply status filter
            if (tabValue === 1) {
              donationData = donationData.filter(d => 
                d.status === 'Completed' || d.status === 'completed'
              );
            } else if (tabValue === 2) {
              donationData = donationData.filter(d => 
                d.status === 'Pending' || d.status === 'pending'
              );
            }
            
            // Apply search filter
            if (searchQuery) {
              donationData = donationData.filter(d => 
                (d.donor && d.donor.toString().includes(searchQuery)) || 
                (d.donorname && d.donorname.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (d.cause && d.cause.toString().includes(searchQuery)) ||
                (d.notes && d.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()))
              );
            }
            
            // Apply sorting
            donationData.sort((a, b) => {
              let valueA, valueB;
              
              if (sortField === 'date') {
                valueA = new Date(a.date || a.donationDate);
                valueB = new Date(b.date || b.donationDate);
              } else if (sortField === 'amount') {
                valueA = a.amount;
                valueB = b.amount;
              } else if (sortField === 'status') {
                valueA = a.status;
                valueB = b.status;
              } else if (sortField === 'donor.name') {
                valueA = a.donorname || (typeof a.donor === 'string' ? a.donor : a.donor?.name || '');
                valueB = b.donorname || (typeof b.donor === 'string' ? b.donor : b.donor?.name || '');
              } else {
                valueA = a[sortField];
                valueB = b[sortField];
              }
              
              if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
              if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
              return 0;
            });
            
            // Apply pagination
            const totalItems = donationData.length;
            const paginatedData = donationData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
            
            setDonations(paginatedData);
            setTotalDonations(totalItems);
            setLoading(false);
            return;
          }
        } catch (mongoDbError) {
          console.error('MongoDB direct access endpoint failed:', mongoDbError);
          // Continue to JSON fallback
        }
        
        // Finally, use the JSON file as a last resort
        const jsonResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/donation-history`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        // Process JSON data and apply filtering, sorting, and pagination
        let donationData = jsonResponse.data || [];
        
        // Apply status filter
        if (tabValue === 1) {
          donationData = donationData.filter(d => d.status === 'Completed');
        } else if (tabValue === 2) {
          donationData = donationData.filter(d => d.status === 'Pending');
        }
        
        // Apply search filter
        if (searchQuery) {
          donationData = donationData.filter(d => 
            d.donor.toString().includes(searchQuery) || 
            (d.cause && d.cause.toString().includes(searchQuery)) ||
            (d.notes && d.notes.toLowerCase().includes(searchQuery.toLowerCase()))
          );
        }
        
        // Apply sorting
        donationData.sort((a, b) => {
          let valueA, valueB;
          
          if (sortField === 'date') {
            valueA = new Date(a.date);
            valueB = new Date(b.date);
          } else if (sortField === 'amount') {
            valueA = a.amount;
            valueB = b.amount;
          } else if (sortField === 'status') {
            valueA = a.status;
            valueB = b.status;
          } else {
            valueA = a[sortField];
            valueB = b[sortField];
          }
          
          if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
          if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
          return 0;
        });
        
        // Apply pagination
        const totalItems = donationData.length;
        const paginatedData = donationData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        
        setDonations(paginatedData);
        setTotalDonations(totalItems);
        setLoading(false);
      } catch (error) {
        console.error('All donation fetching methods failed:', error);
        toast.error('Failed to fetch donations');
        setLoading(false);
      }
    };

    // Fetch donation campaigns
    const fetchCampaigns = async () => {
      try {
        setCampaignsLoading(true);
        
        let allCampaigns = [];
        let token = localStorage.getItem('ngoToken');
        
        // Define headers conditionally based on token
        let headers = {};
        if (token) {
          headers = { Authorization: `Bearer ${token}` };
        }
        
        // First try to fetch donation section cards from MongoDB
        try {
          console.log('Fetching MongoDB donation section cards...');
          const mongoDbResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/mongodb/donation-section-cards`, {
            headers
          });
          
          console.log('MongoDB response:', mongoDbResponse);
          
          if (mongoDbResponse.data && mongoDbResponse.data.length > 0) {
            console.log(`MongoDB donation section cards fetched: ${mongoDbResponse.data.length} cards`);
            allCampaigns = [...allCampaigns, ...mongoDbResponse.data];
          } else {
            console.log('No MongoDB donation section cards found or empty response');
          }
        } catch (sectionCardsError) {
          console.error('MongoDB donation section cards endpoint failed:', sectionCardsError);
        }
        
        // If we still don't have enough campaigns, try the NGO dashboard endpoint
        if (allCampaigns.length === 0 && token) {
          try {
            console.log('Fetching from NGO dashboard donation-section-cards endpoint...');
            const sectionCardsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-section-cards`, {
              headers
            });
            
            console.log('NGO dashboard response:', sectionCardsResponse);
            
            if (sectionCardsResponse.data.success && sectionCardsResponse.data.campaigns) {
              console.log(`NGO dashboard section cards fetched: ${sectionCardsResponse.data.campaigns.length} cards`);
              // Add section cards to existing campaigns
              allCampaigns = [...allCampaigns, ...sectionCardsResponse.data.campaigns];
            } else {
              console.log('No NGO dashboard section cards found or empty response');
            }
          } catch (dashboardError) {
            console.error('NGO dashboard section cards endpoint failed:', dashboardError);
          }
        }
        
        // If we still don't have campaigns, try direct MongoDB donation cards
        if (allCampaigns.length === 0) {
          try {
            console.log('Fetching from MongoDB donation-cards endpoint...');
            const mongoDbResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/mongodb/donation-cards`, {
              headers
            });
            
            if (mongoDbResponse.data && mongoDbResponse.data.length > 0) {
              console.log(`MongoDB donation cards fetched: ${mongoDbResponse.data.length} cards`);
              allCampaigns = [...allCampaigns, ...mongoDbResponse.data];
            } else {
              console.log('No MongoDB donation cards found or empty response');
            }
          } catch (mongoDbError) {
            console.error('MongoDB donation cards endpoint failed:', mongoDbError);
          }
        }
        
        // If we still have no campaigns, try NGO dashboard donation campaigns 
        if (allCampaigns.length === 0 && token) {
          try {
            console.log('Fetching from NGO dashboard donation-campaigns endpoint...');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-campaigns`, {
              headers
            });
            
            // Add campaigns from the API if available
            if (response.data.campaigns && response.data.campaigns.length > 0) {
              console.log(`NGO dashboard campaigns fetched: ${response.data.campaigns.length} campaigns`);
              allCampaigns = [...allCampaigns, ...response.data.campaigns];
            } else {
              console.log('No NGO dashboard campaigns found or empty response');
            }
          } catch (campaignsError) {
            console.error('NGO dashboard campaigns endpoint failed:', campaignsError);
          }
        }
        
        // If we still have no campaigns, try JSON API
        if (allCampaigns.length === 0) {
          try {
            console.log('Fetching from JSON API donation-cards endpoint...');
            const jsonResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/donation-cards`, {
              headers
            });
            
            if (jsonResponse.data && jsonResponse.data.donationCards) {
              console.log(`JSON API donation cards fetched: ${jsonResponse.data.donationCards.length} cards`);
              allCampaigns = [...allCampaigns, ...jsonResponse.data.donationCards];
            } else {
              console.log('No JSON API donation cards found or empty response');
            }
          } catch (jsonError) {
            console.error('JSON API donation cards endpoint failed:', jsonError);
          }
        }
        
        console.log('All campaigns before deduplication:', allCampaigns.length);
        
        // Remove duplicates based on _id
        const uniqueCampaigns = [];
        const idSet = new Set();
        
        for (const campaign of allCampaigns) {
          const campaignId = campaign._id || (campaign.donation_card && JSON.stringify(campaign.donation_card));
          if (campaignId && !idSet.has(campaignId)) {
            idSet.add(campaignId);
            uniqueCampaigns.push(campaign);
          }
        }
        
        console.log('Unique campaigns loaded:', uniqueCampaigns.length);
        
        // Filter by search query if provided
        if (searchQuery && uniqueCampaigns.length > 0) {
          const filteredCampaigns = uniqueCampaigns.filter(c => {
            const cardData = c.donation_card || c;
            return (
              (cardData.NGO_Name && cardData.NGO_Name.toLowerCase().includes(searchQuery.toLowerCase())) ||
              (cardData.Description && cardData.Description.toLowerCase().includes(searchQuery.toLowerCase())) ||
              (cardData.Category && cardData.Category.toLowerCase().includes(searchQuery.toLowerCase()))
            );
          });
          
          setCampaigns(filteredCampaigns);
        } else {
          // Set all campaigns
          setCampaigns(uniqueCampaigns);
        }
        
        setCampaignsLoading(false);
      } catch (error) {
        console.error('Error fetching campaigns:', error);
        
        // If all API calls fail, try to fetch from a fallback JSON file
        try {
          const fallbackResponse = await axios.get('/data/Donate_Card.json');
          setCampaigns(fallbackResponse.data || []);
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError);
          toast.error('Failed to fetch donation campaigns');
        }
        
        setCampaignsLoading(false);
      }
    };

    fetchDonations();
    fetchCampaigns();
  }, [navigate, page, rowsPerPage, searchQuery, tabValue, sortField, sortDirection]);

  // Add a new useEffect for analytics data
  useEffect(() => {
    if (showAnalytics) {
      fetchAnalyticsData();
    }
  }, [showAnalytics]);

  const fetchAnalyticsData = async () => {
    try {
      setAnalyticsLoading(true);
      const token = localStorage.getItem('ngoToken');
      
      if (!token) {
        // Instead of navigating, just set loading to false and return
        setAnalyticsLoading(false);
        return;
      }
      
      // Try the NGO dashboard analytics endpoint first
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-analytics`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        setAnalyticsData(response.data);
        setAnalyticsLoading(false);
        return;
      } catch (dashboardError) {
        console.error('NGO dashboard analytics endpoint failed:', dashboardError);
        // Continue to fallback methods
      }
      
      // Next, try getting raw donation history from the main endpoint
      try {
        const historyResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donations`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
            limit: 1000 // Get a large number of donations for analysis
          }
        });
        
        if (historyResponse.data && historyResponse.data.donations) {
          // Calculate basic analytics from the raw donation data
          const donations = historyResponse.data.donations;
          
          // Initialize analytics objects
          const donationsByStatus = {
            Completed: 0,
            Pending: 0,
            Failed: 0,
            Refunded: 0
          };
          
          const donationsByMethod = {
            'Credit Card': 0,
            'Debit Card': 0,
            'UPI': 0,
            'Net Banking': 0,
            'PayPal': 0,
            'Other': 0
          };
          
          // Calculate total donations and amount
          const totalDonations = donations.length;
          const totalAmount = donations.reduce((sum, donation) => sum + Number(donation.amount || 0), 0);
          
          // Process donations by status and method
          donations.forEach(donation => {
            // Count by status
            const status = donation.status?.charAt(0).toUpperCase() + donation.status?.slice(1).toLowerCase();
            if (status && donationsByStatus[status] !== undefined) {
              donationsByStatus[status]++;
            }
            
            // Count by method
            if (donation.method && donationsByMethod[donation.method] !== undefined) {
              donationsByMethod[donation.method]++;
            } else {
              donationsByMethod['Other']++;
            }
          });
          
          // Set the calculated analytics data
          setAnalyticsData({
            totalDonations,
            totalAmount,
            donationsByStatus,
            donationsByMethod
          });
        }
      } catch (error) {
        console.error('Failed to get donation history for analytics:', error);
      }
      
      setAnalyticsLoading(false);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setAnalyticsLoading(false);
    }
  };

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

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  // Modal handlers
  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCampaignData({
      Image_URL: '',
      NGO_Name: '',
      Description: '',
      Category: 'General',
      Target_Amount: 0,
      Raised_Amount: 0,
      Donation_Link: '',
      Contact: {
        Email: '',
        Phone: ''
      },
      Created_At: new Date()
    });
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setCampaignData({
        ...campaignData,
        [parent]: {
          ...campaignData[parent],
          [child]: value
        }
      });
    } else {
      setCampaignData({
        ...campaignData,
        [name]: value
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!campaignData.Image_URL) newErrors.Image_URL = 'Image URL is required';
    if (!campaignData.NGO_Name) newErrors.NGO_Name = 'NGO Name is required';
    if (!campaignData.Description) newErrors.Description = 'Description is required';
    if (campaignData.Description.length > 500) newErrors.Description = 'Description must be less than 500 characters';
    if (!campaignData.Donation_Link) newErrors.Donation_Link = 'Donation Link is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      const token = localStorage.getItem('ngoToken');
      
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-campaigns`, 
        { donation_card: campaignData },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Display success message with donateCardID if available
      if (response.data && response.data.donateCardID) {
        toast.success(`Campaign created successfully! Your Donation Card ID is: ${response.data.donateCardID}`);
      } else {
        toast.success('Donation campaign created successfully!');
      }
      
      handleCloseModal();
      
      // Refresh the donations list and campaigns
      const donationsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donations`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: searchQuery,
          status: tabValue === 0 ? 'all' : tabValue === 1 ? 'completed' : 'pending',
          sortBy: sortField,
          sortDirection
        }
      });
      
      setDonations(donationsResponse.data.donations || []);
      setTotalDonations(donationsResponse.data.pagination?.totalDonations || 0);
      
      // Refresh campaigns
      const campaignsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-campaigns`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setCampaigns(campaignsResponse.data.campaigns || []);
      
      // Automatically switch to campaigns view
      setShowCampaigns(true);
      
    } catch (error) {
      console.error('Error creating donation campaign:', error);
      toast.error(error.response?.data?.message || 'Failed to create donation campaign');
    }
  };

  // Handle donation click
  const handleDonationClick = (donationId) => {
    navigate(`/donations/${donationId}`);
  };

  // Toggle analytics view
  const toggleAnalytics = () => {
    setShowAnalytics(!showAnalytics);
    setShowCampaigns(false);
  };

  // Toggle between donations and campaigns view
  const toggleView = () => {
    setShowCampaigns(!showCampaigns);
    setShowAnalytics(false);
  };

  // Calculate progress percentage for a campaign
  const calculateProgress = (raised, target) => {
    if (!target || target === 0) return 0;
    const progress = (raised / target) * 100;
    return Math.min(progress, 100); // Cap at 100%
  };

  if (loading && donations.length === 0) {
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
              bottom: -8,
              left: 0,
              width: '40%',
              height: 2,
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              borderRadius: '2px',
            }
          }}
        >
          {showAnalytics 
            ? 'Donation Analytics' 
            : showCampaigns 
              ? 'Donation Campaigns' 
              : 'Donation Records'}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="primary"
            onClick={toggleAnalytics}
            startIcon={<AssessmentIcon />}
            sx={{
              borderRadius: 2,
              px: 2,
              borderColor: alpha(theme.palette.primary.main, 0.5),
              '&:hover': {
                borderColor: theme.palette.primary.main,
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
              }
            }}
          >
            {showAnalytics ? 'Hide Analytics' : 'View Analytics'}
          </Button>
          
          <Button
            variant="outlined"
            color="primary"
            onClick={toggleView}
            startIcon={showCampaigns ? <MonetizationOnIcon /> : <CampaignIcon />}
            sx={{
              borderRadius: 2,
              px: 2,
              borderColor: alpha(theme.palette.primary.main, 0.5),
              '&:hover': {
                borderColor: theme.palette.primary.main,
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
              }
            }}
          >
            {showCampaigns ? 'View Donations' : 'View Campaigns'}
          </Button>
          
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={handleOpenModal}
          sx={{
              borderRadius: 2,
              px: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
            '&:hover': {
              boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
            Create Campaign
        </Button>
        </Box>
      </Box>

      {showAnalytics ? (
        // Analytics View
        analyticsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : !analyticsData ? (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom color="textSecondary">
              No analytics data available
            </Typography>
            <Typography variant="body2" color="textSecondary">
              We couldn't retrieve your donation analytics at this time.
            </Typography>
          </Paper>
        ) : (
          <Box>
            {/* Analytics Overview Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.2)}, ${alpha(theme.palette.primary.main, 0.1)})`,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <MonetizationOnIcon />
                    </Avatar>
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Total Funds Raised
                      </Typography>
                      <Typography variant="h5" component="div" fontWeight="bold">
                        {formatCurrency(analyticsData.totalAmount)}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 'auto' }}>
                    From {analyticsData.totalDonations} donations
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.success.light, 0.2)}, ${alpha(theme.palette.success.main, 0.1)})`,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        backgroundColor: alpha(theme.palette.success.main, 0.1),
                        color: theme.palette.success.main,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TrendingUpIcon />
                    </Avatar>
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Completed Donations
                      </Typography>
                      <Typography variant="h5" component="div" fontWeight="bold">
                        {analyticsData.donationsByStatus.Completed || 0}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 'auto' }}>
                    {((analyticsData.donationsByStatus.Completed || 0) / analyticsData.totalDonations * 100).toFixed(1)}% of total
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.warning.light, 0.2)}, ${alpha(theme.palette.warning.main, 0.1)})`,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        backgroundColor: alpha(theme.palette.warning.main, 0.1),
                        color: theme.palette.warning.main,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <AccessTimeIcon />
                    </Avatar>
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Pending Donations
                      </Typography>
                      <Typography variant="h5" component="div" fontWeight="bold">
                        {analyticsData.donationsByStatus.Pending || 0}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 'auto' }}>
                    {((analyticsData.donationsByStatus.Pending || 0) / analyticsData.totalDonations * 100).toFixed(1)}% of total
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.info.light, 0.2)}, ${alpha(theme.palette.info.main, 0.1)})`,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        backgroundColor: alpha(theme.palette.info.main, 0.1),
                        color: theme.palette.info.main,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <AccountCircleIcon />
                    </Avatar>
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Unique Donors
                      </Typography>
                      <Typography variant="h5" component="div" fontWeight="bold">
                        {analyticsData.topDonors.length || 0}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 'auto' }}>
                    {analyticsData.topDonors.length 
                      ? `Average ${formatCurrency(analyticsData.totalAmount / analyticsData.topDonors.length)} per donor`
                      : 'No donors yet'
                    }
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
            
            {/* Charts Section */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {/* Monthly Donations Trend */}
              <Grid item xs={12} md={8}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight="medium">
                    Monthly Donation Trends
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ height: 300 }}>
                    <Bar
                      data={{
                        labels: analyticsData.monthlyDonationsChart.map(item => item.month),
                        datasets: [
                          {
                            label: 'Donation Amount',
                            data: analyticsData.monthlyDonationsChart.map(item => item.amount),
                            backgroundColor: alpha(theme.palette.primary.main, 0.7),
                            borderColor: theme.palette.primary.main,
                            borderWidth: 1,
                          },
                          {
                            label: 'Number of Donations',
                            data: analyticsData.monthlyDonationsChart.map(item => item.count * 100), // Scale for visibility
                            backgroundColor: alpha(theme.palette.secondary.main, 0.7),
                            borderColor: theme.palette.secondary.main,
                            borderWidth: 1,
                            yAxisID: 'y1',
                          }
                        ]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Amount (₹)'
                            }
                          },
                          y1: {
                            beginAtZero: true,
                            position: 'right',
                            grid: {
                              drawOnChartArea: false,
                            },
                            title: {
                              display: true,
                              text: 'Count'
                            },
                            ticks: {
                              callback: function(value) {
                                return value / 100;
                              }
                            }
                          }
                        },
                      }}
                    />
                  </Box>
                </Paper>
              </Grid>
              
              {/* Payment Methods Chart */}
              <Grid item xs={12} md={4}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    height: '100%',
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight="medium">
                    Payment Methods
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Doughnut
                      data={{
                        labels: Object.keys(analyticsData.donationsByMethod),
                        datasets: [
                          {
                            data: Object.values(analyticsData.donationsByMethod),
                            backgroundColor: [
                              alpha(theme.palette.primary.main, 0.7),
                              alpha(theme.palette.secondary.main, 0.7),
                              alpha(theme.palette.success.main, 0.7),
                              alpha(theme.palette.warning.main, 0.7),
                              alpha(theme.palette.error.main, 0.7),
                              alpha(theme.palette.info.main, 0.7),
                            ],
                            borderColor: [
                              theme.palette.primary.main,
                              theme.palette.secondary.main,
                              theme.palette.success.main,
                              theme.palette.warning.main,
                              theme.palette.error.main,
                              theme.palette.info.main,
                            ],
                            borderWidth: 1,
                          }
                        ]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom',
                          }
                        }
                      }}
                    />
                  </Box>
                </Paper>
              </Grid>
            </Grid>
            
            {/* Recent Donations and Top Donors */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight="medium">
                    Recent Donations
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <List sx={{ width: '100%' }}>
                    {analyticsData.latestDonations.map((donation, index) => (
                      <ListItem 
                        key={index}
                        alignItems="flex-start"
                        sx={{ 
                          mb: 1, 
                          borderRadius: 2,
        '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.04),
                          },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: index % 2 === 0 ? theme.palette.primary.main : theme.palette.secondary.main }}>
                            {donation.donorname 
                              ? donation.donorname.charAt(0).toUpperCase() 
                              : typeof donation.donor === 'string' 
                                ? donation.donor.charAt(0).toUpperCase() 
                                : typeof donation.donor === 'object' && donation.donor?.name
                                  ? donation.donor.name.charAt(0).toUpperCase()
                                  : 'D'}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="subtitle2">
                                {donation.donorname 
                                  ? donation.donorname
                                  : typeof donation.donor === 'string' 
                                    ? `Donor ${donation.donor.slice(-4)}` 
                                    : typeof donation.donor === 'object' && donation.donor?.name
                                      ? donation.donor.name
                                      : 'Anonymous'}
                              </Typography>
                              <Typography variant="subtitle2" fontWeight="bold" color="primary">
                                {formatCurrency(donation.amount)}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <React.Fragment>
                              <Typography variant="body2" component="span" color="text.secondary">
                                {donation.method} • {formatDate(donation.date || donation.donationDate)}
                              </Typography>
                              <Box sx={{ mt: 0.5 }}>
                                <Chip 
                                  label={donation.status} 
                                  size="small"
                                  sx={{
                                    backgroundColor: donation.status?.toLowerCase() === 'completed' 
                                      ? alpha(theme.palette.success.main, 0.1)
                                      : donation.status?.toLowerCase() === 'pending'
                                        ? alpha(theme.palette.warning.main, 0.1)
                                        : alpha(theme.palette.error.main, 0.1),
                                    color: donation.status?.toLowerCase() === 'completed' 
                                      ? theme.palette.success.main
                                      : donation.status?.toLowerCase() === 'pending'
                                        ? theme.palette.warning.main
                                        : theme.palette.error.main,
                                    fontWeight: 'medium',
                                    borderRadius: '4px',
                                  }}
                                />
                              </Box>
                            </React.Fragment>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
              
            <Grid item xs={12} md={6}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight="medium">
                    Top Donors
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <List sx={{ width: '100%' }}>
                    {analyticsData.topDonors.map((donor, index) => (
                      <ListItem 
                        key={index}
                        alignItems="flex-start"
                        sx={{ 
                          mb: 1, 
                          borderRadius: 2,
                          '&:hover': { 
                            backgroundColor: alpha(theme.palette.primary.main, 0.04),
                          },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ 
                            bgcolor: index === 0 
                              ? theme.palette.warning.main 
                              : index === 1 
                                ? theme.palette.secondary.main 
                                : theme.palette.primary.main 
                          }}>
                            {index + 1}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="subtitle2">
                                {donor.name || `Donor ${donor.id.slice(-4)}`}
                              </Typography>
                              <Typography variant="subtitle2" fontWeight="bold" color="primary">
                                {formatCurrency(donor.totalAmount)}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Typography variant="body2" component="span" color="text.secondary">
                              {donor.count} {donor.count === 1 ? 'donation' : 'donations'} • Average: {formatCurrency(donor.totalAmount / donor.count)}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )
      ) : showCampaigns ? (
        // Campaigns View
        <>
          <Box sx={{ mb: 4 }}>
              <TextField
                fullWidth
              placeholder="Search campaigns..."
                variant="outlined"
                value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                    <SearchIcon sx={{ color: theme.palette.text.secondary }} />
                    </InputAdornment>
                  ),
                  sx: {
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.background.paper, 0.6),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.background.paper, 0.8),
                  },
                }
              }}
              sx={{ mb: 3 }}
            />
          </Box>

          {campaignsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress />
            </Box>
          ) : campaigns.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom color="textSecondary">
                No campaigns found
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Create your first donation campaign to start raising funds for your cause.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {campaigns.map((campaign, index) => {
                // Handle both object structures - direct object or nested in donation_card
                const campaignData = campaign.donation_card || campaign;
                
                return (
                  <Grid item xs={12} sm={6} md={4} key={campaign._id || index}>
                    <CampaignCard campaign={campaign} />
            </Grid>
                );
              })}
            </Grid>
          )}
        </>
      ) : (
        // Donations View - Keep the existing code
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                placeholder="Search donations..."
                size="small"
                variant="outlined"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
                sx={{ mr: 2, width: 250 }}
              />
              <IconButton>
                  <FilterListIcon />
                </IconButton>
              </Box>
          </Box>
        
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
            <Tab label="All Donations" />
            <Tab label="Completed" />
            <Tab label="Pending" />
          </Tabs>
        </Paper>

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
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('donor.name')}>
                  Donor
                  {sortField === 'donor.name' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('amount')}>
                  Amount
                  {sortField === 'amount' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('date')}>
                  Date
                  {sortField === 'date' && (
                    sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} /> : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5, color: theme.palette.primary.main }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleSort('campaign')}>
                  Campaign
                  {sortField === 'campaign' && (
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
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : donations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No donations found
                </TableCell>
              </TableRow>
            ) : (
                  donations.map((donation, index) => (
                <TableRow 
                      key={donation._id || index}
                  sx={{ 
                    '&:hover': { 
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                      transition: 'background-color 0.2s ease',
                    },
                    cursor: 'pointer',
                  }}
                      onClick={() => handleDonationClick(donation._id || index)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {donation.donor?.avatar ? (
                        <Box
                          component="img"
                          src={donation.donor.avatar}
                          alt={donation.donor.name}
                          sx={{ width: 32, height: 32, borderRadius: '50%', mr: 1 }}
                        />
                      ) : (
                        <Box
                          sx={{ 
                            width: 32, 
                            height: 32, 
                            borderRadius: '50%', 
                            mr: 1, 
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: theme.palette.primary.main,
                            fontWeight: 'bold',
                          }}
                        >
                              {donation.donorname ? donation.donorname.charAt(0).toUpperCase() : 
                                typeof donation.donor === 'string' ? donation.donor.charAt(0).toUpperCase() : 'D'}
                        </Box>
                      )}
                      <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {donation.donorname || (donation.donor?.name ? donation.donor.name : 
                               typeof donation.donor === 'string' ? `Donor ${donation.donor.slice(-4)}` : 'Anonymous')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {donation.donor?.email || (donation.description ? donation.description.slice(0, 30) + (donation.description.length > 30 ? '...' : '') : 'No details')}
                            </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium" color={donation.amount > 5000 ? theme.palette.success.main : 'inherit'}>
                      {formatCurrency(donation.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                        <Typography variant="body2">{formatDate(donation.date || donation.donationDate)}</Typography>
                  </TableCell>
                  <TableCell>
                        <Typography variant="body2">{donation.campaign || (donation.cause ? `Cause ID: ${donation.cause.slice(-5)}` : 'General')}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={donation.status} 
                      size="small"
                      sx={{
                            backgroundColor: donation.status?.toLowerCase() === 'completed' 
                          ? alpha(theme.palette.success.main, 0.1)
                              : donation.status?.toLowerCase() === 'pending'
                                ? alpha(theme.palette.warning.main, 0.1)
                                : donation.status?.toLowerCase() === 'failed'
                                  ? alpha(theme.palette.error.main, 0.1)
                                  : alpha(theme.palette.info.main, 0.1),
                            color: donation.status?.toLowerCase() === 'completed' 
                          ? theme.palette.success.main
                              : donation.status?.toLowerCase() === 'pending'
                                ? theme.palette.warning.main
                                : donation.status?.toLowerCase() === 'failed'
                                  ? theme.palette.error.main
                                  : theme.palette.info.main,
                        fontWeight: 'medium',
                        borderRadius: '6px',
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalDonations}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
        </>
      )}

      {/* Create Donation Campaign Modal */}
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="create-donation-campaign-modal"
      >
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '90%', sm: '80%', md: '60%' },
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
          maxHeight: '90vh',
          overflow: 'auto'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography 
              variant="h5" 
              component="h2"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.secondary.main} 80%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 'bold'
              }}
            >
              Create Donation Campaign
            </Typography>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          <Divider sx={{ mb: 3 }} />
          
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Campaign Preview Card */}
              <Grid item xs={12}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: 2,
                    border: `1px dashed ${alpha(theme.palette.primary.main, 0.5)}`,
                    backgroundColor: alpha(theme.palette.primary.main, 0.03)
                  }}
                >
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom color={theme.palette.primary.main}>
                    Campaign Preview
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Box
                        sx={{
                          height: 150,
                          backgroundColor: alpha(theme.palette.grey[500], 0.1),
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          border: `1px solid ${alpha(theme.palette.grey[500], 0.2)}`
                        }}
                      >
                        {campaignData.Image_URL ? (
                          <img
                            src={campaignData.Image_URL}
                            alt="Campaign"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Campaign Image Preview
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <Typography variant="h6" fontWeight="bold">
                        {campaignData.NGO_Name || 'NGO Name'}
                      </Typography>
                      
                      <Box sx={{ mt: 1, mb: 1 }}>
                        <Chip 
                          label={campaignData.Category} 
                          size="small" 
                          sx={{ 
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                            fontWeight: 'medium'
                          }} 
                        />
                      </Box>
                      
                      <Typography variant="body2" sx={{ mt: 1, mb: 1 }}>
                        {campaignData.Description || 'Campaign description will appear here...'}
                      </Typography>
                      
                      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" fontWeight="medium">
                          Target: {formatCurrency(campaignData.Target_Amount)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Raised: {formatCurrency(campaignData.Raised_Amount)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
              
              {/* Form Fields */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Campaign Details
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Campaign Image URL"
                  name="Image_URL"
                  value={campaignData.Image_URL}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  helperText={errors.Image_URL || "URL to the campaign image (JPG, PNG, or WebP format recommended)"}
                  error={!!errors.Image_URL}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>🖼️</Box>
                      </InputAdornment>
                    ),
                  }}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: alpha(theme.palette.primary.main, 0.5),
                      },
                    },
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="NGO Name"
                  name="NGO_Name"
                  value={campaignData.NGO_Name}
                  onChange={handleInputChange}
                  error={!!errors.NGO_Name}
                  helperText={errors.NGO_Name || "Your organization's name as it will appear on the campaign"}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>🏢</Box>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Campaign Description"
                  name="Description"
                  value={campaignData.Description}
                  onChange={handleInputChange}
                  multiline
                  rows={4}
                  error={!!errors.Description}
                  helperText={errors.Description || `${campaignData.Description.length}/500 characters (Be compelling and concise)`}
                  required
                  placeholder="Describe your campaign's purpose, goals, and impact..."
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>📝</Box>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="Category"
                    value={campaignData.Category}
                    onChange={handleInputChange}
                    label="Category"
                    sx={{
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(theme.palette.primary.main, 0.5),
                      },
                    }}
                  >
                    <MenuItem value="General">General</MenuItem>
                    <MenuItem value="Education">Education</MenuItem>
                    <MenuItem value="Healthcare">Healthcare</MenuItem>
                    <MenuItem value="Environment">Environment</MenuItem>
                    <MenuItem value="Disaster Relief">Disaster Relief</MenuItem>
                    <MenuItem value="Animal Welfare">Animal Welfare</MenuItem>
                    <MenuItem value="Children">Children</MenuItem>
                    <MenuItem value="Women Empowerment">Women Empowerment</MenuItem>
                    <MenuItem value="Elderly Care">Elderly Care</MenuItem>
                    <MenuItem value="Others">Others</MenuItem>
                  </Select>
                  <FormHelperText>Select the most relevant category for your campaign</FormHelperText>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Target Amount (₹)"
                  name="Target_Amount"
                  type="number"
                  value={campaignData.Target_Amount}
                  onChange={handleInputChange}
                  placeholder="50000"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                  helperText="Set a realistic fundraising goal"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Donation Link"
                  name="Donation_Link"
                  value={campaignData.Donation_Link}
                  onChange={handleInputChange}
                  error={!!errors.Donation_Link}
                  helperText={errors.Donation_Link || "Direct link where donors can contribute to this campaign"}
                  placeholder="https://yourdonationpage.com/campaign"
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>🔗</Box>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mt: 1 }}>
                  Contact Information
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Email"
                  name="Contact.Email"
                  type="email"
                  value={campaignData.Contact.Email}
                  onChange={handleInputChange}
                  placeholder="contact@yourorganization.org"
                  helperText="Email where donors can reach you"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>✉️</Box>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Phone"
                  name="Contact.Phone"
                  value={campaignData.Contact.Phone}
                  onChange={handleInputChange}
                  placeholder="+91 9876543210"
                  helperText="Phone number for campaign inquiries"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: theme.palette.primary.main, fontSize: 20 }}>📞</Box>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12} sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  <Button 
                    variant="outlined" 
                    onClick={handleCloseModal}
                    sx={{
                      borderRadius: '8px',
                      px: 3,
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    type="submit"
                    sx={{
                      borderRadius: '8px',
                      px: 3,
                      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                      '&:hover': {
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
                      }
                    }}
                  >
                    Create Campaign
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </Container>
  );
};

export default Donations; 