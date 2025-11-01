import NGOAnalytics from '../Models/NGO_Analytics.js';
import NGOAuth from '../Models/NGO_Auth.js';
import NGODetails from '../Models/NGO_Details.js';
import DonationHistory from '../Models/DonationHistroy.js';
import NGOCampaign from '../Models/NGO_Campaign.js';
import NGOVolunteer from '../Models/NGO_Volunteer.js';
import NGOEvent from '../Models/NGO_Event.js';
import NGOResource from '../Models/NGO_Resource.js';

// Get analytics for an NGO
export const getAnalytics = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;

    // Find existing analytics or create new ones
    let analytics = await NGOAnalytics.findOne({ registrationNumber });

    if (!analytics) {
      // Create new analytics record
      analytics = new NGOAnalytics({
        ngoId,
        registrationNumber
      });
      await analytics.save();
    }

    res.status(200).json(analytics);
  } catch (error) {
    console.error('Error fetching NGO analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update analytics for an NGO
export const updateAnalytics = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;

    // Find existing analytics
    let analytics = await NGOAnalytics.findOne({ registrationNumber });

    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }

    // Update analytics with request body
    Object.assign(analytics, req.body);
    analytics.lastUpdated = Date.now();
    
    await analytics.save();

    res.status(200).json(analytics);
  } catch (error) {
    console.error('Error updating NGO analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Calculate and update analytics for an NGO
export const calculateAnalytics = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;

    // Find existing analytics or create new ones
    let analytics = await NGOAnalytics.findOne({ registrationNumber });

    if (!analytics) {
      analytics = new NGOAnalytics({
        ngoId,
        registrationNumber
      });
    }

    // Calculate donation stats
    const donations = await DonationHistory.find({ 
      'ngo.registrationNumber': registrationNumber 
    });
    
    const totalAmount = donations.reduce((sum, donation) => sum + donation.amount, 0);
    const donorCount = new Set(donations.map(donation => donation.donor.toString())).size;
    
    // Calculate monthly donations
    const monthlyDonations = [];
    const donationsByMonth = {};
    
    donations.forEach(donation => {
      const date = new Date(donation.date);
      const month = date.getMonth() + 1; // 1-12
      const year = date.getFullYear();
      const key = `${year}-${month}`;
      
      if (!donationsByMonth[key]) {
        donationsByMonth[key] = 0;
      }
      
      donationsByMonth[key] += donation.amount;
    });
    
    for (const [key, amount] of Object.entries(donationsByMonth)) {
      const [year, month] = key.split('-').map(Number);
      monthlyDonations.push({ month, year, amount });
    }
    
    // Calculate campaign stats
    const campaigns = await NGOCampaign.find({ registrationNumber });
    const campaignCount = campaigns.length;
    
    // Calculate volunteer stats
    const volunteers = await NGOVolunteer.find({ registrationNumber });
    const totalVolunteers = volunteers.length;
    const activeVolunteers = volunteers.filter(v => v.status === 'Active').length;
    
    let volunteerHours = 0;
    const monthlyVolunteerHours = [];
    const volunteerHoursByMonth = {};
    
    volunteers.forEach(volunteer => {
      volunteerHours += volunteer.volunteerHours.total;
      
      volunteer.volunteerHours.logs.forEach(log => {
        const date = new Date(log.date);
        const month = date.getMonth() + 1; // 1-12
        const year = date.getFullYear();
        const key = `${year}-${month}`;
        
        if (!volunteerHoursByMonth[key]) {
          volunteerHoursByMonth[key] = 0;
        }
        
        volunteerHoursByMonth[key] += log.hours;
      });
    });
    
    for (const [key, hours] of Object.entries(volunteerHoursByMonth)) {
      const [year, month] = key.split('-').map(Number);
      monthlyVolunteerHours.push({ month, year, hours });
    }
    
    // Calculate event stats
    const events = await NGOEvent.find({ registrationNumber });
    const totalEvents = events.length;
    const currentDate = new Date();
    
    const upcomingEvents = events.filter(event => new Date(event.startDate) > currentDate).length;
    const pastEvents = events.filter(event => new Date(event.endDate) < currentDate).length;
    
    let totalAttendees = 0;
    events.forEach(event => {
      totalAttendees += event.registrations.count;
    });
    
    // Calculate resource stats
    const resources = await NGOResource.find({ registrationNumber });
    const totalResources = resources.length;
    const fulfilledResources = resources.filter(r => r.status === 'Fulfilled').length;
    const pendingResources = resources.filter(r => r.status === 'Pending' || r.status === 'Partially Fulfilled').length;
    
    // Calculate resource fulfillment rate
    const fulfillmentRate = totalResources > 0 ? (fulfilledResources / totalResources) * 100 : 0;
    
    // Get resource categories breakdown
    const resourceCategories = {};
    resources.forEach(resource => {
      if (!resourceCategories[resource.category]) {
        resourceCategories[resource.category] = 0;
      }
      resourceCategories[resource.category]++;
    });
    
    // Calculate monthly resource statistics for the last 6 months
    const monthlyResourceStats = [];
    const resourceStatsByMonth = {};
    
    // Initialize empty data for the last 6 months
    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // 1-12
      const monthName = date.toLocaleString('default', { month: 'short' });
      const key = `${year}-${month}`;
      
      resourceStatsByMonth[key] = {
        year,
        month: monthName,
        total: 0,
        fulfilled: 0,
        pending: 0
      };
    }
    
    // Fill in data for resources based on created date
    resources.forEach(resource => {
      const createdDate = new Date(resource.createdAt);
      const year = createdDate.getFullYear();
      const month = createdDate.getMonth() + 1; // 1-12
      const key = `${year}-${month}`;
      
      // Check if this month is in our tracking period (last 6 months)
      if (resourceStatsByMonth[key]) {
        resourceStatsByMonth[key].total++;
        
        if (resource.status === 'Fulfilled') {
          resourceStatsByMonth[key].fulfilled++;
        } else {
          resourceStatsByMonth[key].pending++;
        }
      }
    });
    
    // Convert to array and sort by date
    for (const [key, stats] of Object.entries(resourceStatsByMonth)) {
      monthlyResourceStats.push(stats);
    }
    
    // Sort from oldest to newest month
    monthlyResourceStats.sort((a, b) => {
      const aDate = new Date(`${a.year}-${a.month}-01`);
      const bDate = new Date(`${b.year}-${b.month}-01`);
      return aDate - bDate;
    });
    
    // Update analytics
    analytics.donationStats = {
      totalAmount,
      monthlyDonations,
      donorCount,
      campaignCount,
      averageDonation: donorCount > 0 ? totalAmount / donorCount : 0
    };
    
    analytics.volunteerStats = {
      totalVolunteers,
      activeVolunteers,
      volunteerHours,
      monthlyVolunteerHours
    };
    
    analytics.eventStats = {
      totalEvents,
      upcomingEvents,
      pastEvents,
      totalAttendees
    };
    
    analytics.resourceStats = {
      totalResources,
      fulfilledResources,
      pendingResources,
      fulfillmentRate,
      categoryBreakdown: resourceCategories,
      monthlyStats: monthlyResourceStats,
      registrationNumber: registrationNumber
    };
    
    analytics.lastUpdated = Date.now();
    
    await analytics.save();
    
    res.status(200).json(analytics);
  } catch (error) {
    console.error('Error calculating NGO analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get donation analytics
export const getDonationAnalytics = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    // Get analytics
    const analytics = await NGOAnalytics.findOne({ registrationNumber });
    
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    
    res.status(200).json(analytics.donationStats);
  } catch (error) {
    console.error('Error fetching donation analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get volunteer analytics
export const getVolunteerAnalytics = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    // Get analytics
    const analytics = await NGOAnalytics.findOne({ registrationNumber });
    
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    
    res.status(200).json(analytics.volunteerStats);
  } catch (error) {
    console.error('Error fetching volunteer analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get event analytics
export const getEventAnalytics = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    // Get analytics
    const analytics = await NGOAnalytics.findOne({ registrationNumber });
    
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    
    res.status(200).json(analytics.eventStats);
  } catch (error) {
    console.error('Error fetching event analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get resource analytics
export const getResourceAnalytics = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    // Get analytics
    const analytics = await NGOAnalytics.findOne({ registrationNumber });
    
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    
    res.status(200).json(analytics.resourceStats);
  } catch (error) {
    console.error('Error fetching resource analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 