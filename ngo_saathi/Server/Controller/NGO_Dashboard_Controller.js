import mongoose from 'mongoose';
import NGODetails from '../Models/NGO_Details.js';
import NGOAuth from '../Models/NGO_Auth.js';
import DonationHistory from '../Models/DonationHistroy.js';
import {DonationCard} from '../Models/Donate_Page.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import PublicNGODetails from '../Models/Public_NGO_Details.js';
import jwt from 'jsonwebtoken';
import NGOEvent from '../Models/NGO_Event.js';

// Get directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueFilename = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueFilename);
  }
});

export const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Get NGO Dashboard Data
export const getNGODashboard = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id).select('-password');
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    // Get NGO details
    const ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    // Get donation history
    const donations = await DonationHistory.find({ 
      ngoRegistrationNumber: ngoAuth.registrationNumber 
    }).sort({ donationDate: -1 });

    // Calculate total donations
    const totalDonations = donations.reduce((total, donation) => total + donation.amount, 0);

    // Calculate recent donations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentDonations = donations.filter(
      donation => new Date(donation.donationDate) >= thirtyDaysAgo
    );
    
    const recentDonationsTotal = recentDonations.reduce(
      (total, donation) => total + donation.amount, 0
    );

    // Get donation statistics by month (for the last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const last6MonthsDonations = donations.filter(
      donation => new Date(donation.donationDate) >= sixMonthsAgo
    );

    const donationsByMonth = {};
    
    last6MonthsDonations.forEach(donation => {
      const date = new Date(donation.donationDate);
      const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
      
      if (!donationsByMonth[monthYear]) {
        donationsByMonth[monthYear] = 0;
      }
      
      donationsByMonth[monthYear] += donation.amount;
    });

    // Format for chart display
    const donationChartData = Object.keys(donationsByMonth).map(key => ({
      month: key,
      amount: donationsByMonth[key]
    }));

    res.status(200).json({
      ngo: {
        name: ngoDetails.name,
        registrationNumber: ngoDetails.registrationNumber,
        establishedYear: ngoDetails.establishedYear,
        categories: ngoDetails.categories,
        contactDetails: ngoDetails.contactDetails,
        address: ngoDetails.address,
      },
      donationStats: {
        totalDonations,
        recentDonationsTotal,
        donationCount: donations.length,
        recentDonationCount: recentDonations.length,
        donationChartData
      },
      recentDonations: recentDonations.slice(0, 5) // Get only the 5 most recent donations
    });
  } catch (error) {
    console.error('Error getting NGO dashboard:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update NGO Profile
export const updateNGOProfile = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    const updatableFields = [
      'name',
      'ngo_card_img',
      'establishedYear',
      'contactDetails',
      'address',
      'categories',
      'shortdescriptoin',
      'description',
      'goals',
      'socialMedia',
      'achievements',
      'images',
      'donationDetails',
      'volunteerOpportunities',
      'events',
      'physicalRequirements',
      'donation_card'
    ];

    // Update only allowed fields
    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        ngoDetails[field] = req.body[field];
      }
    }

    // Update the updatedAt field
    ngoDetails.updatedAt = Date.now();

    await ngoDetails.save();

    // After successfully updating the NGO profile in the panel,
    // also update the corresponding public NGO record
    // This ensures the changes appear on the public-facing NGO profile page
    try {
      // Find the corresponding NGO in the public-facing database
      const publicNGODetails = await PublicNGODetails.findOne({
        registrationNumber: ngoAuth.registrationNumber
      });

      if (publicNGODetails) {
        // Update the same fields in the public record
        for (const field of updatableFields) {
          if (req.body[field] !== undefined) {
            publicNGODetails[field] = req.body[field];
          }
        }
        publicNGODetails.updatedAt = Date.now();
        await publicNGODetails.save();
        ('Public NGO profile updated successfully');
      } else {
        ('Public NGO record not found, creating a new one');
        // If no public record exists, create one with all the relevant details
        const newPublicNGO = new PublicNGODetails({
          ...ngoDetails.toObject(),
          registrationNumber: ngoAuth.registrationNumber
        });
        await newPublicNGO.save();
      }
    } catch (error) {
      console.error('Error updating public NGO profile:', error);
      // Don't fail the whole operation if this part fails
      // Just log it for now
    }

    res.status(200).json({
      message: 'NGO profile updated successfully',
      ngoDetails
    });
  } catch (error) {
    console.error('Error updating NGO profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Upload Image
export const uploadImage = async (req, res) => {
  try {
    let ngoAuth;
    
    // Check if request is from authenticated NGO or public page with token
    if (req.ngo && req.ngo.id) {
      ngoAuth = await NGOAuth.findById(req.ngo.id);
    } else if (req.query.token) {
      // Verify the token from query params
      try {
        const decoded = jwt.verify(req.query.token, process.env.JWT_SECRET);
        ngoAuth = await NGOAuth.findById(decoded.id);
      } catch (tokenError) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
    } else {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided.' });
    }

    // Ensure image URL is absolute by prepending server URL if necessary
    const serverUrl = process.env.SERVER_URL || 'http://localhost:7773';
    const imageUrl = req.file.path ? 
      `${serverUrl}/${req.file.path.replace(/\\/g, '/')}` : 
      `${serverUrl}/uploads/${req.file.filename}`;
    
    const imageType = req.params.type;
    (`Uploading image type: ${imageType}, URL: ${imageUrl}`);

    // Update the appropriate image field based on type
    switch (imageType) {
      case 'logo':
        if (!ngoDetails.images) {
          ngoDetails.images = {};
        }
        ngoDetails.images.logo = imageUrl;
        (`Updated logo image: ${imageUrl}`);
        break;
      case 'card':
        ngoDetails.ngo_card_img = imageUrl;
        (`Updated card image: ${imageUrl}`);
        break;
      case 'gallery':
        if (!ngoDetails.images) {
          ngoDetails.images = { gallery: [] };
        } else if (!ngoDetails.images.gallery) {
          ngoDetails.images.gallery = [];
        }
        ngoDetails.images.gallery.push(imageUrl);
        (`Added gallery image: ${imageUrl}`);
        break;
      default:
        return res.status(400).json({ message: 'Invalid image type.' });
    }

    // Save the updated NGO details
    await ngoDetails.save();
    (`Saved updated NGO details for ${ngoAuth.registrationNumber}`);

    // Also update the public NGO profile to ensure synchronization
    try {
      const publicNGODetails = await PublicNGODetails.findOne({
        registrationNumber: ngoAuth.registrationNumber
      });

      if (publicNGODetails) {
        switch (imageType) {
          case 'logo':
            if (!publicNGODetails.images) {
              publicNGODetails.images = {};
            }
            publicNGODetails.images.logo = imageUrl;
            break;
          case 'card':
            publicNGODetails.ngo_card_img = imageUrl;
            break;
          case 'gallery':
            if (!publicNGODetails.images) {
              publicNGODetails.images = { gallery: [] };
            } else if (!publicNGODetails.images.gallery) {
              publicNGODetails.images.gallery = [];
            }
            publicNGODetails.images.gallery.push(imageUrl);
            break;
        }
        
        publicNGODetails.updatedAt = Date.now();
        await publicNGODetails.save();
        ('Public NGO profile image updated successfully');
      } else {
        ('No public NGO profile found to update');
      }
    } catch (error) {
      console.error('Error updating public NGO profile image:', error);
      // Don't fail the whole operation if this part fails
    }

    res.status(200).json({
      message: 'Image uploaded successfully',
      imageUrl
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get NGO Profile
export const getNGOProfile = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }
    
    let ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }
    
    // Add server URL to image paths if needed - only for non-base64 images
    const serverUrl = process.env.SERVER_URL || 'http://localhost:7773';
    
    // Process logo image if it exists and is not base64
    if (ngoDetails.images && ngoDetails.images.logo && 
        !ngoDetails.images.logo.startsWith('data:image/') && 
        !ngoDetails.images.logo.startsWith('http')) {
      ngoDetails.images.logo = `${serverUrl}/${ngoDetails.images.logo.replace(/\\/g, '/')}`;
    }
    
    // Process card image if it exists and is not base64
    if (ngoDetails.ngo_card_img && 
        !ngoDetails.ngo_card_img.startsWith('data:image/') && 
        !ngoDetails.ngo_card_img.startsWith('http')) {
      ngoDetails.ngo_card_img = `${serverUrl}/${ngoDetails.ngo_card_img.replace(/\\/g, '/')}`;
    }
    
    // Process gallery images if they exist and are not base64
    if (ngoDetails.images && ngoDetails.images.gallery && ngoDetails.images.gallery.length > 0) {
      ngoDetails.images.gallery = ngoDetails.images.gallery.map(img => {
        if (!img.startsWith('data:image/') && !img.startsWith('http')) {
          return `${serverUrl}/${img.replace(/\\/g, '/')}`;
        }
        return img;
      });
    }
    
    res.status(200).json(ngoDetails);
  } catch (error) {
    console.error('Error getting NGO profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get NGO Donations
export const getNGODonations = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get donations with pagination
    const donations = await DonationHistory.find({ 
      ngoRegistrationNumber: ngoAuth.registrationNumber 
    })
    .sort({ donationDate: -1 })
    .skip(skip)
    .limit(limit);

    // Get total count for pagination
    const totalDonations = await DonationHistory.countDocuments({ 
      ngoRegistrationNumber: ngoAuth.registrationNumber 
    });

    res.status(200).json({
      donations,
      pagination: {
        totalDonations,
        totalPages: Math.ceil(totalDonations / limit),
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    console.error('Error getting NGO donations:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get NGO Events
export const getNGOEvents = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    // Get events and sort by date
    const events = ngoDetails.events || [];
    events.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({ events });
  } catch (error) {
    console.error('Error getting NGO events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add NGO Event
export const addNGOEvent = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    ("Received event data:", JSON.stringify(req.body, null, 2));
    
    // This is the new format coming from the frontend
    const { 
      title, description, shortDescription, category, 
      startDate, endDate, startTime, endTime, 
      location, images, capacity, status 
    } = req.body;
    
    // Create new event using the NGO_Event model
    const newEvent = new NGOEvent({
      ngoId: req.ngo.id,
      registrationNumber: ngoAuth.registrationNumber,
      title,
      description,
      shortDescription,
      category,
      startDate,
      endDate, 
      startTime,
      endTime,
      location,
      images,
      capacity,
      status: status || 'Draft',
      createdAt: Date.now()
    });
    
    await newEvent.save();
    
    res.status(201).json({
      message: 'Event created successfully',
      event: newEvent
    });

  } catch (error) {
    console.error('Error adding NGO event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update NGO Event
export const updateNGOEvent = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    const { eventId } = req.params;
    const { name, date, description, location } = req.body;

    // Find event by ID
    if (!ngoDetails.events || !ngoDetails.events.length) {
      return res.status(404).json({ message: 'No events found.' });
    }

    const eventIndex = ngoDetails.events.findIndex(
      event => event._id.toString() === eventId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Update event
    if (name) ngoDetails.events[eventIndex].name = name;
    if (date) ngoDetails.events[eventIndex].date = new Date(date);
    if (description) ngoDetails.events[eventIndex].description = description;
    if (location) ngoDetails.events[eventIndex].location = location;

    ngoDetails.updatedAt = Date.now();
    await ngoDetails.save();

    res.status(200).json({
      message: 'Event updated successfully',
      event: ngoDetails.events[eventIndex]
    });
  } catch (error) {
    console.error('Error updating NGO event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete NGO Event
export const deleteNGOEvent = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    const { eventId } = req.params;

    // Find event by ID
    if (!ngoDetails.events || !ngoDetails.events.length) {
      return res.status(404).json({ message: 'No events found.' });
    }

    const eventIndex = ngoDetails.events.findIndex(
      event => event._id.toString() === eventId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Remove event
    ngoDetails.events.splice(eventIndex, 1);
    ngoDetails.updatedAt = Date.now();

    await ngoDetails.save();

    res.status(200).json({
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting NGO event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create Donation Campaign
export const createDonationCampaign = async (req, res) => {
  try {
    const { donation_card } = req.body;
    
    if (!donation_card) {
      return res.status(400).json({ message: 'Donation card data is required' });
    }
    
    // Get NGO info
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    
    // Generate a unique donateCardID
    const timestamp = Date.now();
    const timestampStr = timestamp.toString();
    const last6Digits = timestampStr.slice(-6);
    const randomDigits = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    // Create a specific format: DC-[NGO reg number first 4 chars]-[timestamp last 6 digits]-[random 4 digits]
    const ngoIdentifier = ngoAuth.registrationNumber.replace(/\s+/g, '').slice(0, 4).toUpperCase();
    const donateCardID = `DC-${ngoIdentifier}-${last6Digits}-${randomDigits}`;
    
    // Create new donation card with donateCardID
    const newDonationCard = new DonationCard({
      ngoId: ngoAuth._id,
      registrationNumber: ngoAuth.registrationNumber,
      isActive: true,
      donateCardID: donateCardID, // Add the donateCardID
      donation_card: {
        ...donation_card,
        Created_At: new Date(),
        donateCardID: donateCardID // Also add it to donation_card
      }
    });
    
    await newDonationCard.save();
    
    // Save to the Donate_Card.json file
    try {
      // Path to the donation cards data file
      const donateCardFilePath = path.join(__dirname, '../Data/Donate_Card.json');
      
      // Read the existing data
      let donateCardsData = [];
      if (fs.existsSync(donateCardFilePath)) {
        const fileData = fs.readFileSync(donateCardFilePath, 'utf8');
        donateCardsData = JSON.parse(fileData);
      }
      
      // Add the new donation card
      donateCardsData.push({
        ngoId: ngoAuth._id.toString(),
        registrationNumber: ngoAuth.registrationNumber,
        isActive: true,
        donateCardID: donateCardID, // Add the donateCardID
        donation_card: {
          ...donation_card,
          donateCardID: donateCardID, // Add the donateCardID
          Created_At: new Date()
        }
      });
      
      // Write the updated data back to the file
      fs.writeFileSync(donateCardFilePath, JSON.stringify(donateCardsData, null, 2), 'utf8');
      ('Donation campaign added to Donate_Card.json successfully');
    } catch (fileError) {
      console.error('Error saving to Donate_Card.json:', fileError);
      // Continue with the response even if the file operation fails
    }
    
    res.status(201).json({ 
      message: 'Donation campaign created successfully',
      campaign: newDonationCard,
      donateCardID: donateCardID // Include the donateCardID in the response
    });
    
  } catch (error) {
    console.error('Error creating donation campaign:', error);
    res.status(500).json({ 
      message: 'Failed to create donation campaign', 
      error: error.message 
    });
  }
};

// Get Donation Campaigns
export const getDonationCampaigns = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    
    // Get campaigns for this NGO only using registration number for consistency
    const campaigns = await DonationCard.find({ 
      registrationNumber: ngoAuth.registrationNumber,
      isActive: true
    }).sort({ 'donation_card.Created_At': -1 });
    
    res.status(200).json({
      message: 'Donation campaigns retrieved successfully',
      campaigns
    });
    
  } catch (error) {
    console.error('Error getting donation campaigns:', error);
    res.status(500).json({ 
      message: 'Failed to retrieve donation campaigns', 
      error: error.message 
    });
  }
};

// Get Donation Analytics
export const getDonationAnalytics = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    // Get NGO's registration number
    const registrationNumber = ngoAuth.registrationNumber;
    
    (`Fetching donation analytics for NGO with registration number: ${registrationNumber}`);
    
    // Get donation history from MongoDB with more flexible field matching
    const donationHistoryData = await DonationHistory.find({ 
      $or: [
        { registrationNumber: registrationNumber },
        { ngoRegistrationNumber: registrationNumber },
        { 'ngo.registrationNumber': registrationNumber }
      ]
    }).sort({ date: -1 });
    
    (`Found ${donationHistoryData.length} donations for registration number ${registrationNumber}`);
    
    if (!donationHistoryData || donationHistoryData.length === 0) {
      return res.status(200).json({
        totalDonations: 0,
        totalAmount: 0,
        donationsByStatus: {
          Completed: 0,
          Pending: 0,
          Failed: 0,
          Refunded: 0
        },
        donationsByMethod: {
          'Credit Card': 0,
          'Debit Card': 0,
          'UPI': 0,
          'Net Banking': 0,
          'PayPal': 0,
          'Other': 0
        },
        monthlyDonationsChart: [],
        topDonors: [],
        latestDonations: []
      });
    }
    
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
    
    // Calculate total donations and amount with detailed logging
    const totalDonations = donationHistoryData.length;
    let totalAmount = 0;
    
    // Track amounts by payment method for debugging
    const methodAmounts = {
      'Credit Card': 0,
      'Debit Card': 0,
      'UPI': 0,
      'Net Banking': 0,
      'PayPal': 0,
      'Other': 0
    };
    
    // Detailed logging for each donation
    donationHistoryData.forEach((donation, index) => {
      const amount = Number(donation.amount) || 0;
      totalAmount += amount;
      
      // Track amount by method
      if (donation.method && methodAmounts[donation.method] !== undefined) {
        methodAmounts[donation.method] += amount;
      } else {
        methodAmounts['Other'] += amount;
      }
      
      (`Donation ${index + 1}: ID=${donation._id}, Amount=${amount}, Status=${donation.status}, Method=${donation.method || 'Unknown'}`);
    });
    
    (`Total donations: ${totalDonations}, Calculated total amount: ${totalAmount}`);
    ('Amount by payment method:', JSON.stringify(methodAmounts, null, 2));
    
    // Process donations by status and method
    donationHistoryData.forEach(donation => {
      // Count by status
      if (donation.status && donationsByStatus[donation.status] !== undefined) {
        donationsByStatus[donation.status]++;
      }
      
      // Count by method
      if (donation.method && donationsByMethod[donation.method] !== undefined) {
        donationsByMethod[donation.method]++;
      } else {
        donationsByMethod['Other']++;
      }
    });
    
    // Get donations for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    // Initialize monthly data
    const months = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = d.toLocaleString('default', { month: 'short' });
      months.unshift({ month: monthName, year: d.getFullYear(), amount: 0, count: 0 });
    }
    
    // Calculate monthly donations
    const monthlyDonations = {};
    months.forEach(month => {
      monthlyDonations[month.month] = { amount: 0, count: 0 };
    });
    
    donationHistoryData.forEach(donation => {
      const donationDate = new Date(donation.date);
      
      // Skip if donation is older than 6 months
      if (donationDate < sixMonthsAgo) return;
      
      const monthName = donationDate.toLocaleString('default', { month: 'short' });
      
      if (monthlyDonations[monthName]) {
        monthlyDonations[monthName].amount += donation.amount;
        monthlyDonations[monthName].count++;
      }
    });
    
    // Format monthly data for chart
    const monthlyDonationsChart = months.map(month => ({
      month: month.month,
      amount: monthlyDonations[month.month].amount,
      count: monthlyDonations[month.month].count
    }));
    
    // Calculate top donors
    const donorMap = new Map();
    
    donationHistoryData.forEach(donation => {
      const donorId = donation.donor.toString();
      const donorName = donation.donorname || `Donor ${donorId.slice(-4)}`;
      
      if (!donorMap.has(donorId)) {
        donorMap.set(donorId, { 
          id: donorId, 
          name: donorName,
          totalAmount: 0, 
          count: 0 
        });
      }
      
      const donorData = donorMap.get(donorId);
      donorData.totalAmount += donation.amount;
      donorData.count++;
    });
    
    // Convert to array and sort by total amount
    const topDonors = Array.from(donorMap.values())
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10); // Get top 10 donors
    
    // Get latest donations
    const latestDonations = donationHistoryData.slice(0, 5); // Already sorted by date in the query
    
    // Return analytics
    res.status(200).json({
      totalDonations,
      totalAmount,
      donationsByStatus,
      donationsByMethod,
      monthlyDonationsChart,
      topDonors,
      latestDonations,
      registrationNumber // Return the registration number for confirmation
    });
    
  } catch (error) {
    console.error('Error getting donation analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Donation Section Cards for campaigns view
export const getDonationSectionCards = async (req, res) => {
  try {
    // Check if NGO is authenticated
    if (!req.ngo || !req.ngo.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    if (!ngoAuth) {
      return res.status(404).json({
        success: false,
        message: 'NGO not found'
      });
    }
    
    // Get donation cards for this specific NGO only using registration number
    const sectionCards = await DonationCard.find({ registrationNumber: ngoAuth.registrationNumber });
    
    (`NGO Dashboard: Found ${sectionCards.length} donation section cards for NGO ${ngoAuth.registrationNumber}`);
    
    res.status(200).json({
      success: true,
      campaigns: sectionCards
    });
    
  } catch (error) {
    console.error('Error getting donation section cards:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Donations by Registration Number
export const getDonationsByRegistrationNumber = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    // Get NGO's registration number
    const registrationNumber = ngoAuth.registrationNumber;
    
    (`Fetching donations for NGO with registration number: ${registrationNumber}`);
    
    // Get donation history from MongoDB filtered by registration number
    const donations = await DonationHistory.find({ 
      $or: [
        { registrationNumber: registrationNumber },
        { ngoRegistrationNumber: registrationNumber },
        { 'ngo.registrationNumber': registrationNumber }
      ]
    }).sort({ date: -1 });
    
    (`Found ${donations.length} donations for registration number ${registrationNumber}`);
    
    // Detailed logging for each donation
    let calculatedTotalAmount = 0;
    donations.forEach((donation, index) => {
      const amount = Number(donation.amount) || 0;
      calculatedTotalAmount += amount;
      (`Donation ${index + 1}: ID=${donation._id}, Amount=${amount}, Status=${donation.status || 'Unknown'}, Method=${donation.method || 'Unknown'}`);
    });
    
    // Calculate monthly donation amounts for the last 6 months
    const lastSixMonths = [];
    const currentDate = new Date();
    
    // Generate array of last 6 months
    for (let i = 0; i < 6; i++) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      lastSixMonths.push({
        monthYear: monthYear,
        month: date.toLocaleString('default', { month: 'short' }),
        year: date.getFullYear(),
        amount: 0,
        count: 0
      });
    }
    
    // Calculate monthly totals
    donations.forEach(donation => {
      const donationDate = new Date(donation.date);
      const donationMonthYear = donationDate.toLocaleString('default', { month: 'short', year: 'numeric' });
      
      const monthEntry = lastSixMonths.find(m => m.monthYear === donationMonthYear);
      if (monthEntry) {
        monthEntry.amount += Number(donation.amount) || 0;
        monthEntry.count += 1;
      }
    });
    
    // Calculate current month total
    const currentMonth = new Date().toLocaleString('default', { month: 'short', year: 'numeric' });
    const currentMonthData = lastSixMonths.find(m => m.monthYear === currentMonth) || { amount: 0, count: 0 };
    
    (`Found ${donations.length} donations for registration number ${registrationNumber}, Total Amount: ${calculatedTotalAmount}`);
    (`Monthly donations:`, lastSixMonths);
    
    res.status(200).json({
      success: true,
      count: donations.length,
      registrationNumber,
      totalAmount: calculatedTotalAmount,
      donations,
      monthlyDonations: lastSixMonths,
      currentMonthAmount: currentMonthData.amount
    });
    
  } catch (error) {
    console.error('Error getting donations by registration number:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Upload Base64 Image
export const uploadBase64Image = async (req, res) => {
  try {
    let ngoAuth;
    
    // Check if request is from authenticated NGO
    if (req.ngo && req.ngo.id) {
      ngoAuth = await NGOAuth.findById(req.ngo.id);
    } else {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    const ngoDetails = await NGODetails.findOne({ 
      registrationNumber: ngoAuth.registrationNumber 
    });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    const { image, fileName, fileType } = req.body;

    // Check if image is a valid base64 string
    if (!image || typeof image !== 'string' || !image.includes('base64')) {
      return res.status(400).json({ message: 'Valid base64 image is required.' });
    }
    
    // Check image size (approximately - base64 is ~33% larger than binary)
    // Increase to 5MB max
    const base64Data = image.split(',')[1] || image;
    const sizeInBytes = Math.ceil((base64Data.length * 3) / 4);
    const sizeInMB = sizeInBytes / (1024 * 1024);
    
    if (sizeInMB > 5) {
      return res.status(400).json({ message: 'Image size exceeds 5MB limit. Please upload a smaller image or compress it.' });
    }

    const imageType = req.params.type;
    (`Uploading base64 ${imageType} image for NGO ${ngoAuth.registrationNumber}`);

    // Update the appropriate image field based on type
    switch (imageType) {
      case 'logo':
        if (!ngoDetails.images) {
          ngoDetails.images = {};
        }
        ngoDetails.images.logo = image;
        (`Updated logo image as base64`);
        break;
      case 'card':
        ngoDetails.ngo_card_img = image;
        (`Updated card image as base64`);
        break;
      case 'gallery':
        if (!ngoDetails.images) {
          ngoDetails.images = { gallery: [] };
        } else if (!ngoDetails.images.gallery) {
          ngoDetails.images.gallery = [];
        }
        ngoDetails.images.gallery.push(image);
        (`Added gallery image as base64`);
        break;
      default:
        return res.status(400).json({ message: 'Invalid image type.' });
    }

    // Save the updated NGO details
    await ngoDetails.save();
    (`Saved updated NGO details with base64 images for ${ngoAuth.registrationNumber}`);

    // Also update the public NGO profile to ensure synchronization
    try {
      const publicNGODetails = await PublicNGODetails.findOne({
        registrationNumber: ngoAuth.registrationNumber
      });

      if (publicNGODetails) {
        switch (imageType) {
          case 'logo':
            if (!publicNGODetails.images) {
              publicNGODetails.images = {};
            }
            publicNGODetails.images.logo = image;
            break;
          case 'card':
            publicNGODetails.ngo_card_img = image;
            break;
          case 'gallery':
            if (!publicNGODetails.images) {
              publicNGODetails.images = { gallery: [] };
            } else if (!publicNGODetails.images.gallery) {
              publicNGODetails.images.gallery = [];
            }
            publicNGODetails.images.gallery.push(image);
            break;
        }
        
        publicNGODetails.updatedAt = Date.now();
        await publicNGODetails.save();
        ('Public NGO profile base64 image updated successfully');
      } else {
        ('No public NGO profile found to update');
      }
    } catch (error) {
      console.error('Error updating public NGO profile base64 image:', error);
      // Don't fail the whole operation if this part fails
    }

    res.status(200).json({
      message: 'Base64 image uploaded successfully',
      imageUrl: image
    });
  } catch (error) {
    console.error('Error uploading base64 image:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};