import React, { useState, useEffect } from 'react';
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
  CardActions,
  CardHeader,
  Avatar,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Tabs,
  Tab,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  Tooltip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  MonetizationOn as MonetizationOnIcon,
  People as PeopleIcon,
  Event as EventIcon,
  Inventory as InventoryIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Campaign as CampaignIcon,
  CalendarToday as CalendarTodayIcon,
  VolunteerActivism as VolunteerActivismIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Add as AddIcon,
  Assessment as AssessmentIcon,
  Description as DescriptionIcon,
  NavigateNext as NavigateNextIcon,
  PersonAdd as PersonAddIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Info as InfoIcon,
  Close as CloseIcon,
  AccessTime as AccessTimeIcon,
  LocationOn as LocationOnIcon
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useTheme, alpha } from '@mui/material/styles';
import UnderDevelopmentModal from '../components/UnderDevelopmentModal';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [ngoData, setNgoData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [activeVolunteers, setActiveVolunteers] = useState([]);
  const [recentDonations, setRecentDonations] = useState([]);
  const [activeCampaigns, setActiveCampaigns] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [featureName, setFeatureName] = useState('');
  const [anchorElSettings, setAnchorElSettings] = useState(null);
  const [totalDonationAmount, setTotalDonationAmount] = useState(0);
  const [ongoingEventsCount, setOngoingEventsCount] = useState(0);
  const [currentRunningEvents, setCurrentRunningEvents] = useState([]);
  const [openRunningEventsModal, setOpenRunningEventsModal] = useState(false);
  const [totalEventsCount, setTotalEventsCount] = useState(0);
  const [totalResourcesCount, setTotalResourcesCount] = useState(0);
  const [pendingResourcesCount, setPendingResourcesCount] = useState(0);
  const navigate = useNavigate();
  const theme = useTheme();

  // Enhanced fetchDonationHistory to also store donation count and current month's data
  const fetchDonationHistory = async (token) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donations-by-registration`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data && response.data.success) {
        const totalAmount = response.data.totalAmount || 0;
        setTotalDonationAmount(totalAmount);
        
        // Get current month data for display
        const currentDate = new Date();
        const currentMonthName = currentDate.toLocaleString('default', { month: 'short' });
        const currentYear = currentDate.getFullYear();
        const currentMonthKey = `${currentMonthName} ${currentYear}`;
        
        // Find the current month's donations
        let currentMonthAmount = 0;
        let currentMonthCount = 0;
        
        if (response.data.monthlyDonations && response.data.monthlyDonations.length > 0) {
          const currentMonthData = response.data.monthlyDonations.find(
            m => m.month === currentMonthName && m.year === currentYear
          );
          
          if (currentMonthData) {
            currentMonthAmount = currentMonthData.amount;
            currentMonthCount = currentMonthData.count;
          }
        }
        
        // Update analytics data with the donation counts and current month info
        setAnalyticsData(prevData => {
          if (!prevData) {
            return {
              donationStats: { 
                totalAmount,
                totalDonations: response.data.count || 0,
                currentMonthAmount,
                currentMonthCount,
                monthlyAverage: response.data.monthlyDonations ? 
                  response.data.monthlyDonations.reduce((acc, m) => acc + m.amount, 0) / 
                  Math.max(response.data.monthlyDonations.length, 1) : 0,
                recentChange: 0,
                monthlyDonationsChart: response.data.monthlyDonations || []
              },
              volunteerStats: { totalCount: 0, activeCount: 0, hoursLogged: 0 },
              eventStats: { totalCount: 0, upcomingCount: 0, attendeeCount: 0 },
              impactStats: { beneficiariesReached: 0, projectsCompleted: 0, communitiesServed: 0, volunteerHours: 0 },
              donationTrends: Array(6).fill().map((_, i) => ({ month: i+1, amount: 0 })),
              resourceStats: { 
                totalCount: 0, 
                fulfilledCount: 0, 
                pendingCount: 0,
                monthlyStats: Array(6).fill().map((_, i) => {
                  const date = new Date();
                  date.setMonth(date.getMonth() - i);
                  return {
                    month: date.toLocaleString('default', { month: 'short' }),
                    year: date.getFullYear(),
                    total: 0,
                    fulfilled: 0,
                    pending: 0
                  };
                })
              }
            };
          }
          
          return {
            ...prevData,
            donationStats: {
              ...prevData.donationStats,
              totalAmount,
              totalDonations: response.data.count || 0,
              currentMonthAmount,
              currentMonthCount
            }
          };
        });
        
        return {
          totalAmount,
          count: response.data.count || 0,
          currentMonthAmount,
          currentMonthCount
        };
      }
      return {
        totalAmount: 0,
        count: 0,
        currentMonthAmount: 0,
        currentMonthCount: 0
      };
    } catch (error) {
      console.error('Error fetching donation history:', error);
      return {
        totalAmount: 0,
        count: 0,
        currentMonthAmount: 0,
        currentMonthCount: 0
      };
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    
    if (!token) {
      navigate('/');
      return;
    }
    
    // Fetch events directly from NGO_Event model
    const fetchEventsFromModel = async () => {
      try {
        const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
        const registrationNumber = ngoInfo.registrationNumber;
        
        if (!registrationNumber) {
          console.error('NGO registration number not found in local storage');
          return;
        }
        
        console.log('Fetching events directly from NGO_Event model for registration number:', registrationNumber);
        
        // Try multiple endpoints to find the one that works
        let events = [];
        let succeeded = false;
        
        // Try endpoint 1: NGO controller events endpoint
        try {
          console.log('Trying NGO events controller endpoint');
          const response1 = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/events`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          console.log('Response from NGO events controller:', response1.data);
          
          // Check if we got events
          if (Array.isArray(response1.data) && response1.data.length > 0) {
            events = response1.data;
            succeeded = true;
          } else if (response1.data && response1.data.events && Array.isArray(response1.data.events) && response1.data.events.length > 0) {
            events = response1.data.events;
            succeeded = true;
          }
        } catch (error1) {
          console.error('Error fetching from NGO events controller:', error1);
        }
        
        // Try endpoint 2: Direct NGO_Event_Controller endpoint
        if (!succeeded) {
          try {
            console.log('Trying direct NGO_Event_Controller endpoint');
            const response2 = await axios.get(`${import.meta.env.VITE_API_URL}/api/events`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            
            console.log('Response from direct event controller:', response2.data);
            
            // Check if we got events
            if (Array.isArray(response2.data) && response2.data.length > 0) {
              events = response2.data;
              succeeded = true;
            } else if (response2.data && response2.data.events && Array.isArray(response2.data.events) && response2.data.events.length > 0) {
              events = response2.data.events;
              succeeded = true;
            }
          } catch (error2) {
            console.error('Error fetching from direct event controller:', error2);
          }
        }
        
        // Try endpoint 3: MongoDB direct access
        if (!succeeded) {
          try {
            console.log('Trying MongoDB direct access');
            const response3 = await axios.get(`${import.meta.env.VITE_API_URL}/api/mongodb/events`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            
            console.log('Response from MongoDB direct access:', response3.data);
            
            // Check if we got events
            if (Array.isArray(response3.data) && response3.data.length > 0) {
              events = response3.data;
              succeeded = true;
            } else if (response3.data && response3.data.events && Array.isArray(response3.data.events) && response3.data.events.length > 0) {
              events = response3.data.events;
              succeeded = true;
            }
          } catch (error3) {
            console.error('Error fetching from MongoDB direct access:', error3);
          }
        }
        
        // Try endpoint 4: Custom query endpoint for NGO_Event
        if (!succeeded) {
          try {
            console.log('Trying custom NGO event query endpoint by registration number');
            const response4 = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-auth/events/${registrationNumber}`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            
            console.log('Response from custom NGO event query:', response4.data);
            
            // Check if we got events
            if (Array.isArray(response4.data) && response4.data.length > 0) {
              events = response4.data;
              succeeded = true;
            } else if (response4.data && response4.data.events && Array.isArray(response4.data.events) && response4.data.events.length > 0) {
              events = response4.data.events;
              succeeded = true;
            }
          } catch (error4) {
            console.error('Error fetching from custom NGO event query:', error4);
          }
        }
        
        // If we have events, filter by registration number
        if (events.length > 0) {
          // Filter to only include events for this NGO
          const ngoEvents = events.filter(event => event.registrationNumber === registrationNumber);
          
          console.log(`Found ${ngoEvents.length} events out of ${events.length} total for NGO registration number ${registrationNumber}`);
          
          if (ngoEvents.length > 0) {
            setTotalEventsCount(ngoEvents.length);
            
            // Get current date for comparison
            const currentDate = new Date();
            
            // Filter for currently running events
            const currentlyRunning = ngoEvents.filter(event => {
              // Parse dates for comparison
              const startDate = new Date(event.startDate);
              const endDate = new Date(event.endDate);
              
              // Event is currently running if current date is between start and end dates
              return currentDate >= startDate && currentDate <= endDate;
            });
            
            console.log(`Found ${currentlyRunning.length} currently running events`);
            setOngoingEventsCount(currentlyRunning.length);
            setCurrentRunningEvents(currentlyRunning);
            
            // Update analytics data with event counts
            setAnalyticsData(prevData => {
              if (!prevData) return null;
              
              return {
                ...prevData,
                eventStats: {
                  ...prevData.eventStats,
                  totalCount: ngoEvents.length,
                  ongoingCount: currentlyRunning.length,
                  currentlyRunningEvents: currentlyRunning
                }
              };
            });
            
            return; // Successfully processed events, no need to fall back
          }
        }
        
        // If we get here, we need to fall back to original method
        throw new Error('Could not retrieve events from any endpoint');
      } catch (error) {
        console.error('Error fetching events from model:', error);
        // Fall back to the original fetch method if this fails
        fetchOngoingEvents();
      }
    };
    
    // Try the direct model fetch first, fallback to fetchOngoingEvents
    fetchEventsFromModel().catch(() => fetchOngoingEvents());
    
    const fetchOngoingEvents = async () => {
      try {
        const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
        const registrationNumber = ngoInfo.registrationNumber;
        
        if (!registrationNumber) {
          console.error('NGO registration number not found in local storage');
          return;
        }
        
        console.log('Fetching events for NGO registration number:', registrationNumber);
        
        // Fetch all events
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/events`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('API response for events:', response.data);
        
        let events = [];
        
        // Process response based on format
        if (Array.isArray(response.data)) {
          console.log('Response is an array with', response.data.length, 'events');
          events = response.data;
        } else if (response.data && response.data.events && Array.isArray(response.data.events)) {
          console.log('Response contains events property with', response.data.events.length, 'events');
          events = response.data.events;
        } else {
          console.log('Response format unknown:', response.data);
          // Try fetching from a different endpoint or with a different method
          try {
            console.log('Attempting to fetch events from direct endpoint');
            const directResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/events`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            console.log('Direct API response:', directResponse.data);
            
            if (Array.isArray(directResponse.data)) {
              events = directResponse.data;
            } else if (directResponse.data && directResponse.data.events && Array.isArray(directResponse.data.events)) {
              events = directResponse.data.events;
            }
          } catch (directError) {
            console.error('Error fetching from direct endpoint:', directError);
          }
        }
        
        // If events array is still empty, try one more approach with MongoDB direct access
        if (events.length === 0) {
          try {
            console.log('Attempting to fetch from MongoDB direct endpoint');
            const mongoResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/mongodb/events`);
            console.log('MongoDB direct response:', mongoResponse.data);
            
            if (Array.isArray(mongoResponse.data)) {
              events = mongoResponse.data;
            } else if (mongoResponse.data && mongoResponse.data.events && Array.isArray(mongoResponse.data.events)) {
              events = mongoResponse.data.events;
            }
          } catch (mongoError) {
            console.error('Error fetching from MongoDB direct endpoint:', mongoError);
          }
        }
        
        console.log('Total events retrieved before filtering:', events.length);
        console.log('Sample event data:', events.length > 0 ? events[0] : 'No events');
        
        // Filter by NGO registration number
        const ngoEvents = events.filter(event => {
          console.log('Comparing event reg number:', event.registrationNumber, 'with NGO reg number:', registrationNumber);
          return event.registrationNumber === registrationNumber;
        });
        
        console.log('NGO events after filtering by registration number:', ngoEvents.length);
        
        // Set total events count
        setTotalEventsCount(ngoEvents.length);
        
        // Get current date for comparison
        const currentDate = new Date();
        
        // Filter by date range (event is currently running)
        const currentlyRunning = ngoEvents.filter(event => {
          // Parse dates for comparison
          const startDate = new Date(event.startDate);
          const endDate = new Date(event.endDate);
          
          // Event is currently running if:
          // 1. Current date is after or equal to start date
          // 2. Current date is before or equal to end date
          return currentDate >= startDate && currentDate <= endDate;
        });
        
        console.log(`Found ${currentlyRunning.length} currently running events out of ${ngoEvents.length} total events for NGO with registration number ${registrationNumber}`);
        setOngoingEventsCount(currentlyRunning.length);
        setCurrentRunningEvents(currentlyRunning);
        
        // Update analytics data with event counts
        setAnalyticsData(prevData => {
          if (!prevData) return null;
          
          return {
            ...prevData,
            eventStats: {
              ...prevData.eventStats,
              totalCount: ngoEvents.length,
              ongoingCount: currentlyRunning.length,
              currentlyRunningEvents: currentlyRunning
            }
          };
        });
      } catch (error) {
        console.error('Error fetching ongoing events:', error);
        console.error('Error details:', error.response || error.message || error);
        
        // Last resort - try a direct collection query
        try {
          console.log('Attempting last resort direct collection query');
          const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
          const registrationNumber = ngoInfo.registrationNumber;
          
          if (!registrationNumber) {
            console.error('NGO registration number not found for last resort query');
            return;
          }
          
          // Use a very direct approach to query the database
          const directResponse = await axios.post(`${import.meta.env.VITE_API_URL}/api/direct-query`, {
            collection: 'NGO_Event',
            query: { registrationNumber },
            token
          }, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          console.log('Direct collection query response:', directResponse.data);
          
          if (directResponse.data && Array.isArray(directResponse.data.results)) {
            const events = directResponse.data.results;
            setTotalEventsCount(events.length);
            
            // Get current date for comparison
            const currentDate = new Date();
            
            // Filter for currently running events
            const currentlyRunning = events.filter(event => {
              // Parse dates for comparison
              const startDate = new Date(event.startDate);
              const endDate = new Date(event.endDate);
              
              // Event is currently running if current date is between start and end dates
              return currentDate >= startDate && currentDate <= endDate;
            });
            
            console.log(`[Last resort] Found ${currentlyRunning.length} currently running events out of ${events.length}`);
            setOngoingEventsCount(currentlyRunning.length);
            setCurrentRunningEvents(currentlyRunning);
          }
        } catch (lastResortError) {
          console.error('Even last resort query failed:', lastResortError);
        }
      }
    };
    
    // Fetch resources data
    fetchResources();
    
    const fetchData = async () => {
        setLoading(true);
        
      try {
        // Fetch NGO profile data
        const profileResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setNgoData(profileResponse.data);
        
        // Fetch donation history to get total donation amount
        const donationData = await fetchDonationHistory(token);
        
        // Update analyticsData with the total donation amount
        setAnalyticsData(prevData => {
          if (!prevData) {
            return {
              donationStats: { 
                totalAmount: donationData.totalAmount || 0,
                totalDonations: donationData.count || 0,
                currentMonthAmount: donationData.currentMonthAmount || 0,
                currentMonthCount: donationData.currentMonthCount || 0,
                monthlyAverage: 0, 
                recentChange: 0,
                monthlyDonationsChart: []
              },
              volunteerStats: { totalCount: 0, activeCount: 0, hoursLogged: 0 },
              eventStats: { totalCount: 0, upcomingCount: 0, attendeeCount: 0 },
              impactStats: { beneficiariesReached: 0, projectsCompleted: 0, communitiesServed: 0, volunteerHours: 0 },
              donationTrends: Array(6).fill().map((_, i) => ({ month: i+1, amount: 0 })),
              resourceStats: { 
                totalCount: 0, 
                fulfilledCount: 0, 
                pendingCount: 0,
                monthlyStats: Array(6).fill().map((_, i) => {
                  const date = new Date();
                  date.setMonth(date.getMonth() - i);
                  return {
                    month: date.toLocaleString('default', { month: 'short' }),
                    year: date.getFullYear(),
                    total: 0,
                    fulfilled: 0,
                    pending: 0
                  };
                })
              }
            };
          }
          
          return {
            ...prevData,
            donationStats: {
              ...prevData.donationStats,
              totalAmount: donationData.totalAmount || 0,
              totalDonations: donationData.count || 0,
              currentMonthAmount: donationData.currentMonthAmount || 0,
              currentMonthCount: donationData.currentMonthCount || 0
            }
          };
        });
      } catch (error) {
        console.error('Error fetching profile data:', error);
        toast.error('Failed to load profile data.');
      }
        
      try {
        // Fetch donation analytics by registration number
        const donationAnalyticsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donation-analytics`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('Donation analytics data:', donationAnalyticsResponse.data);
        
        // Get donations by registration number
        const donationsByRegResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/donations-by-registration`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('Donations by registration number:', donationsByRegResponse.data);
        
        // Calculate total amount manually from the donations array as a fallback
        let manualTotalAmount = 0;
        if (donationsByRegResponse.data && donationsByRegResponse.data.donations) {
          donationsByRegResponse.data.donations.forEach(donation => {
            manualTotalAmount += Number(donation.amount) || 0;
          });
          console.log('Manually calculated total amount:', manualTotalAmount);
        }
        
        // Extract the NGO registration number from the response
        const ngoRegistrationNumber = donationsByRegResponse.data.registrationNumber || 
                                     (localStorage.getItem('ngoInfo') ? 
                                      JSON.parse(localStorage.getItem('ngoInfo')).registrationNumber : 
                                      null);
        
        console.log('NGO Registration Number:', ngoRegistrationNumber);
        
        // Format donations by payment method for debugging
        if (donationAnalyticsResponse.data && donationAnalyticsResponse.data.donationsByMethod) {
          console.log('Donations by method:', donationAnalyticsResponse.data.donationsByMethod);
        }
        
        // Try to calculate analytics, but don't let it stop other operations if it fails
        try {
          console.log('Calculating analytics...');
          await axios.post(`${import.meta.env.VITE_API_URL}/ngo-dashboard/analytics/calculate`, {}, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          console.log('Analytics calculation completed');
        } catch (calcError) {
          console.error('Error calculating analytics, continuing with available data:', calcError);
          // Non-blocking error, continue with what we have
        }
        
        // Add error handling when fetching analytics data
        try {
          // Try to fetch resource analytics
          let resourceAnalyticsResponse;
          try {
            resourceAnalyticsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/analytics/resources`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            console.log('Resource analytics data:', resourceAnalyticsResponse.data);
          } catch (resourceError) {
            console.error('Error fetching resource analytics:', resourceError);
            resourceAnalyticsResponse = { data: { totalResources: 0, fulfilledResources: 0, pendingResources: 0 } };
          }
          
          // Merge the data into analytics using the existing and fallback data
          const updatedAnalytics = {
            donationStats: { 
              totalAmount: donationsByRegResponse.data?.totalAmount || manualTotalAmount || donationAnalyticsResponse.data.totalAmount || 0, 
              totalDonations: donationsByRegResponse.data?.donations?.length || donationAnalyticsResponse.data.totalDonations || 0,
              currentMonthAmount: donationsByRegResponse.data?.currentMonthAmount || 0,
              currentMonthCount: donationsByRegResponse.data?.currentMonthCount || 0,
              monthlyAverage: 0, 
              recentChange: 0,
              monthlyDonationsChart: donationAnalyticsResponse.data.monthlyDonationsChart || []
            },
            registrationNumber: donationsByRegResponse.data.registrationNumber,
            recentDonations: donationsByRegResponse.data.donations?.slice(0, 5) || [],
            // Keep other analytics data
            volunteerStats: { totalCount: 0, activeCount: 0, hoursLogged: 0 },
            eventStats: { totalCount: 0, upcomingCount: 0, attendeeCount: 0 },
            impactStats: { beneficiariesReached: 0, projectsCompleted: 0, communitiesServed: 0, volunteerHours: 0 },
            donationTrends: donationAnalyticsResponse.data.monthlyDonationsChart || Array(6).fill().map((_, i) => ({ month: i+1, amount: 0 })),
            resourceStats: { 
              totalCount: resourceAnalyticsResponse.data?.totalResources || 0, 
              fulfilledCount: resourceAnalyticsResponse.data?.fulfilledResources || 0, 
              pendingCount: resourceAnalyticsResponse.data?.pendingResources || 0,
              monthlyStats: resourceAnalyticsResponse.data?.monthlyStats || Array(6).fill().map((_, i) => {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                return {
                  month: date.toLocaleString('default', { month: 'short' }),
                  year: date.getFullYear(),
                  total: 0,
                  fulfilled: 0,
                  pending: 0
                };
              })
            }
          };
          
          setAnalyticsData(updatedAnalytics);
          
          // Also update recent donations from the same data
          setRecentDonations(donationsByRegResponse.data.donations?.slice(0, 5) || []);
        } catch (error) {
          console.error('Error fetching analytics data:', error);
          // Create fallback analytics data with the donation data we already have
          setAnalyticsData({
            donationStats: { 
              totalAmount: totalDonationAmount || 0, 
              totalDonations: 0,
              currentMonthAmount: 0,
              currentMonthCount: 0,
              monthlyAverage: 0, 
              recentChange: 0,
              monthlyDonationsChart: Array(6).fill().map((_, i) => {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                return {
                  month: date.toLocaleString('default', { month: 'short' }),
                  year: date.getFullYear(),
                  amount: 0,
                  count: 0
                };
              })
            },
            volunteerStats: { totalCount: 0, activeCount: 0, hoursLogged: 0 },
            eventStats: { totalCount: 0, upcomingCount: 0, attendeeCount: 0 },
            impactStats: { beneficiariesReached: 0, projectsCompleted: 0, communitiesServed: 0, volunteerHours: 0 },
            donationTrends: Array(6).fill().map((_, i) => ({ month: i+1, amount: 0 })),
            resourceStats: { 
              totalCount: 0, 
              previousTotalCount: 0,
              fulfilledCount: 0,
              pendingCount: 0,
              monthlyStats: Array(6).fill().map((_, i) => {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                return {
                  month: date.toLocaleString('default', { month: 'short' }),
                  year: date.getFullYear(),
                  total: 0,
                  fulfilled: 0,
                  pending: 0
                };
              })
            }
          });
        }
        
        try {
          // Fetch upcoming events
          const eventsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/events/upcoming`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          setUpcomingEvents(eventsResponse.data.slice(0, 5)); // Get first 5 events
        } catch (error) {
          console.error('Error fetching events data:', error);
          // Instead of returning empty array, let's set some placeholder data
          setUpcomingEvents([
            { 
              title: 'No upcoming events found', 
              description: 'Events will appear here once created', 
              startDate: new Date(),
              location: { address: { city: '' } }
            }
          ]);
        }
        
        try {
          // Fetch active volunteers
          const volunteersResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/volunteers/status/Active`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          setActiveVolunteers(volunteersResponse.data.slice(0, 5)); // Get first 5 volunteers
        } catch (error) {
          console.error('Error fetching volunteers data:', error);
          // Set placeholder data
          setActiveVolunteers([
            { 
              name: 'No active volunteers found', 
              email: 'Volunteers will appear here once registered',
              skills: []
            }
          ]);
        }
        
        try {
          // Fetch active campaigns
          const campaignsResponse = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/campaigns/status/Active`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          setActiveCampaigns(campaignsResponse.data.slice(0, 5)); // Get first 5 campaigns
        } catch (error) {
          console.error('Error fetching campaigns data:', error);
          // Set placeholder data
          setActiveCampaigns([
            { 
              title: 'No active campaigns found', 
              description: 'Campaigns will appear here once created',
              targetAmount: 0,
              raisedAmount: 0
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        // Create fallback analytics data with the donation data we already have
        setAnalyticsData({
          donationStats: { 
            totalAmount: totalDonationAmount || 0, 
            totalDonations: 0,
            currentMonthAmount: 0,
            currentMonthCount: 0,
            monthlyAverage: 0, 
            recentChange: 0,
            monthlyDonationsChart: Array(6).fill().map((_, i) => {
              const date = new Date();
              date.setMonth(date.getMonth() - i);
              return {
                month: date.toLocaleString('default', { month: 'short' }),
                year: date.getFullYear(),
                amount: 0,
                count: 0
              };
            })
          },
          volunteerStats: { totalCount: 0, activeCount: 0, hoursLogged: 0 },
          eventStats: { totalCount: 0, upcomingCount: 0, attendeeCount: 0 },
          impactStats: { beneficiariesReached: 0, projectsCompleted: 0, communitiesServed: 0, volunteerHours: 0 },
          donationTrends: Array(6).fill().map((_, i) => ({ month: i+1, amount: 0 })),
          resourceStats: { 
            totalCount: 0, 
            previousTotalCount: 0,
            fulfilledCount: 0,
            pendingCount: 0,
            monthlyStats: Array(6).fill().map((_, i) => {
              const date = new Date();
              date.setMonth(date.getMonth() - i);
              return {
                month: date.toLocaleString('default', { month: 'short' }),
                year: date.getFullYear(),
                total: 0,
                fulfilled: 0,
                pending: 0
              };
            })
          }
        });
      }
      
      setLoading(false);
    };

    fetchData();
  }, [navigate]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSettingsClick = (event) => {
    setAnchorElSettings(event.currentTarget);
  };

  const handleSettingsClose = () => {
    setAnchorElSettings(null);
  };

  const handleProfileClick = () => {
    navigate('/profile');
    handleSettingsClose();
  };

  const handleLogout = () => {
    localStorage.removeItem('ngoToken');
    localStorage.removeItem('ngoInfo');
    navigate('/');
    toast.success('Logged out successfully');
    handleSettingsClose();
  };

  const handleFeatureClick = (path, featureName) => {
    // First navigate to the page
    navigate(path);
    
    // Then show the modal
    setFeatureName(featureName);
    setIsModalOpen(true);
  };

  // Handle modal close - just close the modal, navigation is handled by the modal itself
  const handleModalClose = () => {
    setIsModalOpen(false);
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
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Calculate percentage change
  const calculateChange = (current, previous) => {
    if (!previous) return 100;
    return ((current - previous) / previous) * 100;
  };

  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Handle opening the running events modal
  const handleOpenRunningEventsModal = () => {
    setOpenRunningEventsModal(true);
  };

  // Handle closing the running events modal
  const handleCloseRunningEventsModal = () => {
    setOpenRunningEventsModal(false);
  };

  // Navigate to event details
  const handleViewEvent = (eventId) => {
    navigate(`/events/${eventId}`);
    handleCloseRunningEventsModal();
  };

  // Fetch resources from NGO_Resource model
  const fetchResources = async () => {
    try {
      const token = localStorage.getItem('ngoToken');
      const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
      const registrationNumber = ngoInfo.registrationNumber;
      
      console.log('Fetching resources for NGO with registration number:', registrationNumber);
      
      if (!registrationNumber) {
        console.error('No registration number found');
        return;
      }
      
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      
      // Try fetching resources from the NGO_Resource model endpoint
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/ngo-resources`, config);
      
      console.log('Resource API response:', response.data);
      
      if (response.data) {
        // Filter resources based on the NGO's registration number
        const resources = Array.isArray(response.data) 
          ? response.data 
          : (response.data.resources || []);
          
        const ngoResources = resources.filter(resource => 
          resource.registrationNumber === registrationNumber
        );
        
        console.log('Filtered resources by registration number:', registrationNumber);
        console.log('Resource objects found:', ngoResources);
        
        const total = ngoResources.length;
        const pending = ngoResources.filter(resource => 
          resource.status === 'Pending' || resource.status === 'Partially Fulfilled'
        ).length;
        
        console.log(`Found ${total} resources, ${pending} are pending`);
        
        setTotalResourcesCount(total);
        setPendingResourcesCount(pending);
      }
    } catch (error) {
      console.error('Error fetching resources from model:', error);
      
      try {
        // Fallback: try alternative endpoint
        const token = localStorage.getItem('ngoToken');
        const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
        const registrationNumber = ngoInfo.registrationNumber;
        
        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };
        
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/resources`, config);
        
        console.log('Fallback resource API response:', response.data);
        
        if (response.data) {
          // Filter resources based on the NGO's registration number
          const resources = Array.isArray(response.data) 
            ? response.data 
            : (response.data.resources || []);
            
          const ngoResources = resources.filter(resource => 
            resource.registrationNumber === registrationNumber
          );
          
          console.log('Fallback filtered resources by registration number:', registrationNumber);
          console.log('Fallback resource objects found:', ngoResources);
          
          const total = ngoResources.length;
          const pending = ngoResources.filter(resource => 
            resource.status === 'Pending' || resource.status === 'Partially Fulfilled'
          ).length;
          
          console.log(`Found ${total} resources from fallback, ${pending} are pending`);
          
          setTotalResourcesCount(total);
          setPendingResourcesCount(pending);
        }
      } catch (fallbackError) {
        console.error('Error fetching resources from fallback:', fallbackError);
        toast.error('Failed to fetch resources');
        
        // One more attempt with direct MongoDB query
        try {
          console.log('Attempting direct MongoDB query for resources');
          const token = localStorage.getItem('ngoToken');
          const ngoInfo = JSON.parse(localStorage.getItem('ngoInfo') || '{}');
          const registrationNumber = ngoInfo.registrationNumber;
          
          // Use a very direct approach to query the database
          const directResponse = await axios.post(`${import.meta.env.VITE_API_URL}/api/direct-query`, {
            collection: 'NGO_Resource',
            query: { registrationNumber },
            token
          }, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          console.log('Direct collection query response for resources:', directResponse.data);
          
          if (directResponse.data && Array.isArray(directResponse.data.results)) {
            const resources = directResponse.data.results;
            
            console.log(`[Last resort] Found ${resources.length} resources by direct query`);
            
            // Count total resources
            setTotalResourcesCount(resources.length);
            
            // Count pending resources
            const pendingResources = resources.filter(resource => 
              resource.status === 'Pending' || resource.status === 'Partially Fulfilled'
            );
            setPendingResourcesCount(pendingResources.length);
            
            console.log(`[Last resort] Found ${pendingResources.length} pending resources out of ${resources.length}`);
          }
        } catch (directQueryError) {
          console.error('Even direct query for resources failed:', directQueryError);
        }
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress size={60} thickness={4} />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Dashboard Header */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 4,
          pb: 2,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
        }}
      >
        <Box>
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
          NGO Dashboard
        </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontStyle: 'italic',
              '& span': {
                color: theme.palette.primary.main,
                fontWeight: 600,
                fontStyle: 'normal',
              }
            }}
          >
            Welcome back, <span>{ngoData?.name || 'NGO'}</span>! Here's your overview for today.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<SettingsIcon />}
            onClick={handleSettingsClick}
            aria-controls="settings-menu"
            aria-haspopup="true"
            sx={{ 
              mr: 2,
              borderRadius: '10px',
              borderWidth: '2px',
              '&:hover': {
                borderWidth: '2px',
              }
            }}
          >
            NGO Settings
        </Button>
          <Menu
            id="settings-menu"
            anchorEl={anchorElSettings}
            keepMounted
            open={Boolean(anchorElSettings)}
            onClose={handleSettingsClose}
            PaperProps={{
              elevation: 3,
              sx: {
                minWidth: 200,
                borderRadius: 2,
                mt: 1,
                overflow: 'visible',
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={handleProfileClick}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Profile" />
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* NGO Profile Summary */}
        <Grid item xs={12}>
          <Paper 
            sx={{ 
              p: 0, 
              overflow: 'hidden',
              backgroundImage: `linear-gradient(to right, ${alpha(theme.palette.primary.light, 0.1)}, ${alpha(theme.palette.background.paper, 0.7)})`,
              position: 'relative',
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                width: '100%', 
                height: '100%', 
                opacity: 0.05,
                backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")',
                zIndex: 0 
              }} 
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3, position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar 
              src={ngoData?.logo} 
              alt={ngoData?.name} 
                  sx={{ 
                    width: 90, 
                    height: 90, 
                    mr: 3,
                    border: `4px solid ${theme.palette.background.paper}`,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
            />
            <Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                {ngoData?.name || 'NGO Name'}
              </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Chip 
                      label={`Reg. No: ${ngoData?.registrationNumber || 'N/A'}`} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                    <Chip 
                      label={`${ngoData?.address?.city || 'City'}, ${ngoData?.address?.state || 'State'}`} 
                      size="small" 
                      color="secondary" 
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                    <Chip 
                      label={ngoData?.category || 'NGO Category'} 
                      size="small" 
                      color="info" 
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                  </Box>
                  <Box sx={{ 
                    mt: 1.5, 
                    p: 1, 
                    borderRadius: 1, 
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                    display: 'inline-block'
                  }}>
                    <Typography variant="body2" color="primary.main">
                      <strong>Important:</strong> Your NGO Registration Number is or YOur NGOID<strong>{ngoData?.registrationNumber}</strong>
                    </Typography>
                </Box>
              </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Key Metrics Section */}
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
            Key Metrics
          </Typography>
          
          <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 12px 20px rgba(0,0,0,0.1)',
                  },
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
                    height: '5px', 
                    bgcolor: '#0088FE',
                  }} 
                />
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: alpha('#0088FE', 0.1), color: '#0088FE', mr: 2 }}>
                  <MonetizationOnIcon />
                </Avatar>
                    <Typography variant="h6" fontWeight="600">Total Donations</Typography>
              </Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                {formatCurrency(totalDonationAmount || analyticsData?.donationStats?.totalAmount || 0)}
              </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                      From {analyticsData?.donationStats?.totalDonations || 0} contributors
                    </Typography>
                    
                    {/* Current Month's Donations */}
                    <Box sx={{ mt: 2, p: 1, borderRadius: 1, bgcolor: alpha('#0088FE', 0.1) }}>
                      <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>This Month:</span> 
                        <span>{formatCurrency(analyticsData?.donationStats?.currentMonthAmount || 0)}</span>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {analyticsData?.donationStats?.currentMonthCount || 0} donations received
                      </Typography>
                    </Box>
                  </Box>
              </CardContent>
              </Card>
            </Grid>

        <Grid item xs={12} md={4}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 12px 20px rgba(0,0,0,0.1)',
                  },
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
                    height: '5px', 
                    bgcolor: '#00C49F',
                  }} 
                />
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: alpha('#00C49F', 0.1), color: '#00C49F', mr: 2 }}>
                      <InventoryIcon />
                    </Avatar>
                    <Typography variant="h6" fontWeight="600">Resources</Typography>
                  </Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {totalResourcesCount}
                  </Typography>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mt: 1,
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha('#10b981', 0.1),
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                      Total resources
                    </Typography>
                  </Box>
                  
                  {/* Pending Resources Count */}
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mt: 1,
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha('#00C49F', 0.1),
                    }}
                  >
                    <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <span>Currently Active:</span> 
                      <span style={{ fontWeight: 'bold', color: '#00C49F' }}>{pendingResourcesCount}</span>
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 12px 20px rgba(0,0,0,0.1)',
                  },
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer'
                }}
                onClick={handleOpenRunningEventsModal}
              >
                <Box 
                  sx={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    width: '100%', 
                    height: '5px', 
                    bgcolor: '#FF8042',
                  }} 
                />
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: alpha('#FF8042', 0.1), color: '#FF8042', mr: 2 }}>
                      <EventIcon />
                    </Avatar>
                    <Typography variant="h6" fontWeight="600">Events</Typography>
                  </Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {totalEventsCount}
                  </Typography>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mt: 1,
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha('#10b981', 0.1),
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                      Total events
                    </Typography>
                  </Box>
                  
                  {/* Ongoing Events Count */}
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mt: 1,
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha('#FF8042', 0.1),
                    }}
                  >
                    <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <span>Currently Running:</span> 
                      <span style={{ fontWeight: 'bold', color: '#FF8042' }}>{ongoingEventsCount}</span>
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* Quick Actions */}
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
            Quick Actions
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Update Profile
                    </Typography>
              <Typography variant="body2" color="textSecondary">
                Update your NGO's information, contact details, and more.
                    </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" color="primary" onClick={() => navigate('/profile')}>
                Edit Profile
              </Button>
            </CardActions>
          </Card>
        </Grid>

                        <Grid item xs={12} md={3}>
          <Card>
                            <CardContent>
              <Typography variant="h6" gutterBottom>
                Donation Management
                              </Typography>
              <Typography variant="body2" color="textSecondary">
                Manage donation campaigns and view donation history.
                    </Typography>
                            </CardContent>
            <CardActions>
              <Button size="small" color="primary" onClick={() => navigate('/donations')}>
                View Donations
                      </Button>
            </CardActions>
                          </Card>
                        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Volunteer Management
                      </Typography>
              <Typography variant="body2" color="textSecondary">
                Manage volunteer profiles, assignments, and track hours.
                      </Typography>
            </CardContent>
            <CardActions>
                              <Button 
                                size="small" 
                              color="primary" 
                onClick={() => handleFeatureClick('/volunteers', 'Volunteer Management')}
                            >
                Manage Volunteers
                            </Button>
            </CardActions>
          </Card>
        </Grid>

            <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Resource Management
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Manage resources, inventories, and distribution schedules.
              </Typography>
            </CardContent>
            <CardActions>
              <Button 
                size="small" 
                color="primary" 
                onClick={() => handleFeatureClick('/resources', 'Resource Management')}
              >
                Manage Resources
              </Button>
            </CardActions>
          </Card>
        </Grid>

            <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Reports & Analytics
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Access detailed reports and analytics for your NGO.
              </Typography>
            </CardContent>
            <CardActions>
              <Button 
                size="small" 
                color="primary" 
                onClick={() => handleFeatureClick('/reports', 'Reports & Analytics')}
              >
                View Reports
              </Button>
            </CardActions>
          </Card>
        </Grid>
          </Grid>
        </Box>
      </Grid>
      
      {/* Add the UnderDevelopmentModal */}
      <UnderDevelopmentModal 
        isOpen={isModalOpen} 
        onClose={handleModalClose} 
        featureName={featureName}
      />
      
      {/* Add Running Events Modal */}
      <Dialog
        open={openRunningEventsModal}
        onClose={handleCloseRunningEventsModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: alpha(theme.palette.primary.main, 0.05)
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventIcon sx={{ color: theme.palette.primary.main }} />
            <Typography variant="h6" component="span">
              Currently Running Events
            </Typography>
          </Box>
          <IconButton 
            edge="end" 
            color="inherit" 
            onClick={handleCloseRunningEventsModal}
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 2 }}>
          {currentRunningEvents.length > 0 ? (
            <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
              {currentRunningEvents.map((event, index) => (
                <React.Fragment key={event._id || index}>
                  <ListItem 
                    alignItems="flex-start"
                    secondaryAction={
                      <Button 
                        variant="outlined" 
                        size="small"
                        onClick={() => handleViewEvent(event._id)}
                      >
                        View Details
                      </Button>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar 
                        src={event.images?.coverImage} 
                        alt={event.title}
                        variant="rounded"
                        sx={{ width: 60, height: 60, mr: 1 }}
                      >
                        <EventIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" fontWeight="bold">
                          {event.title}
                        </Typography>
                      }
                      secondary={
                        <React.Fragment>
                          <Typography variant="body2" component="span" color="text.primary">
                            {event.shortDescription || event.description?.substring(0, 100) + '...'}
                          </Typography>
                          <Box sx={{ mt: 1, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <Chip 
                              icon={<CalendarTodayIcon fontSize="small" />} 
                              label={`${formatDate(event.startDate)} - ${formatDate(event.endDate)}`} 
                              size="small" 
                              variant="outlined" 
                            />
                            <Chip 
                              icon={<AccessTimeIcon fontSize="small" />} 
                              label={`${event.startTime} - ${event.endTime}`} 
                              size="small" 
                              variant="outlined" 
                            />
                            <Chip 
                              icon={<LocationOnIcon fontSize="small" />} 
                              label={event.location?.type || 'Physical'} 
                              size="small" 
                              variant="outlined" 
                            />
                          </Box>
                        </React.Fragment>
                      }
                    />
                  </ListItem>
                  {index < currentRunningEvents.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Box sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: 2, 
              textAlign: 'center'
            }}>
              <InfoIcon sx={{ fontSize: 60, color: alpha(theme.palette.primary.main, 0.3) }} />
              <Typography variant="h6">No Events Currently Running</Typography>
              <Typography variant="body2" color="text.secondary">
                Currently there are no events running for your NGO. You can create new events from the Events page.
              </Typography>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={() => navigate('/events')}
                startIcon={<AddIcon />}
                sx={{ mt: 1 }}
              >
                Create New Event
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRunningEventsModal}>Close</Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => navigate('/events')}
            startIcon={<EventIcon />}
          >
            View All Events
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard; 