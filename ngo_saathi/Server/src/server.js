import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import userSignupRoute from '../Router/User_Credentials_route.js'; // Assume this is for signup
import HomePageRoute from "../Router/HomePageRoute.js"
import ContactPageRoute from "../Router/ContactPageRoute.js"
import DonatePageRoute from "../Router/DonationPageRoute.js"
import NGODetails from "../Router/NGODetailsRoute.js";
import DonationHistroy from "../Router/DonationHistroy.js"
import AuthRoute from "../Router/AuthRoute.js";
import NGOAuthRoute from "../Router/NGOAuthRoute.js";
import NGODashboardRoute from "../Router/NGODashboardRoute.js";
import NGOResourcesRoute from "../Router/NGOResourcesRoute.js";
import NGOEventRoute from "../Router/NGOEventRoute.js";
import adminRouter from "../Router/AdminRoutes.js";
import DonationHistory from "../Models/DonationHistroy.js";
import { DonationCard } from '../Models/Donate_Page.js';
import NGOEvent from "../Models/NGO_Event.js";
import jwt from "jsonwebtoken";
import NGOAuth from "../Models/NGO_Auth.js";

// Get directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const modelsDirectory = path.join(__dirname, '..', 'Models');

dotenv.config(); // This is correct for loading environment variables

const app = express();
app.use(cors());
app.use(express.json({ limit: '150mb' })); // This is correct for parsing JSON body
app.use(express.urlencoded({ limit: '150mb', extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

const Port = process.env.port_no || 4001; // This is correct for getting port number from environment variable
const mongodburl = process.env.mongo_db_url;

// Function to import all model files to ensure schemas are registered
async function importModelFiles() {
  try {
    const modelFiles = fs.readdirSync(modelsDirectory).filter(file => 
      file.endsWith('.js') && !file.startsWith('.')
    );
    
    ('Initializing collections from model files:', modelFiles);
    
    // Dynamically import all model files to ensure schemas are registered
    for (const file of modelFiles) {
      try {
        await import(`../Models/${file}`);
      } catch (error) {
        console.error(`Error importing model from ${file}:`, error);
      }
    }
    
    // Log all registered models
    const modelNames = mongoose.modelNames();
    ('All registered models:', modelNames);
    
  } catch (error) {
    console.error('Error reading models directory:', error);
  }
}

const connectdb = async () => { // This is correct for connecting to MongoDB
  try {
    await mongoose.connect(mongodburl, {});
    ("MongoDB connected successfully");
    
    // Import all model files to ensure schemas are registered
    await importModelFiles();
    
    // Log all collections in the database
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(col => col.name);
    ('Existing collections in database:', collectionNames);
    
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
  }
};

// User authentication routes
app.use("/", userSignupRoute); // for handling user signup and login
app.use("/", AuthRoute); // for handling clerk auth

app.use("/", HomePageRoute) // for handling home page
app.use("/", ContactPageRoute); // for handling contact page

app.use("/", DonatePageRoute); // for handling donation page
app.use("/", DonationHistroy); // for handling donation history

app.use("/ngo", NGODetails); // for handling NGO details

// NGO Panel Routes
app.use("/ngo-auth", NGOAuthRoute); // for NGO authentication
app.use("/ngo-dashboard", NGODashboardRoute); // for NGO dashboard
app.use("/api/resources", NGOResourcesRoute); // for NGO resources
app.use("/ngo", NGOEventRoute); // for handling NGO events

// Admin routes - don't apply adminAuth middleware to allow quick action links to work
app.use('/admin', adminRouter);

// Allow direct access to donation histories from MongoDB
app.get('/api/mongodb/donation-histories', async (req, res) => {
  try {
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    let filter = {};
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number
            filter = { registrationNumber: ngoAuth.registrationNumber };
            (`Filtering donation histories for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    const donationHistories = await DonationHistory.find(filter).sort({ date: -1 });
    (`Found ${donationHistories.length} donation histories with filter:`, filter);
    res.json(donationHistories);
  } catch (error) {
    console.error('Error fetching donation histories from MongoDB:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Allow direct access to donation cards from MongoDB
app.get('/api/mongodb/donation-cards', async (req, res) => {
  try {
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    let filter = {};
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number instead of ID
            filter = { registrationNumber: ngoAuth.registrationNumber };
            (`Filtering donation cards for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    const donationCards = await DonationCard.find(filter);
    
    if (!donationCards || donationCards.length === 0) {
      return res.json([]);
    }
    
    (`Found ${donationCards.length} donation cards with filter:`, filter);
    res.json(donationCards);
  } catch (error) {
    console.error('Error fetching donation cards from MongoDB:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Allow direct access to donation section cards from MongoDB
app.get('/api/mongodb/donation-section-cards', async (req, res) => {
  try {
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    let filter = {};
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number instead of ID
            filter = { registrationNumber: ngoAuth.registrationNumber };
            (`Filtering donation section cards for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    // Include both active and inactive cards but filtered by NGO if authenticated
    const sectionCards = await DonationCard.find(filter);
    
    if (!sectionCards || sectionCards.length === 0) {
      return res.json([]);
    }
    
    // Log data for debugging
    (`Found ${sectionCards.length} donation section cards with filter:`, filter);
    
    res.json(sectionCards);
  } catch (error) {
    console.error('Error fetching donation section cards from MongoDB:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Allow direct access to events from MongoDB
app.get('/api/mongodb/events', async (req, res) => {
  try {
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    let filter = {};
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number instead of ID
            filter = { registrationNumber: ngoAuth.registrationNumber };
            (`Filtering events for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    const events = await NGOEvent.find(filter).sort({ startDate: -1 });
    
    if (!events || events.length === 0) {
      return res.json([]);
    }
    
    // Log data for debugging
    (`Found ${events.length} events with filter:`, filter);
    
    res.json(events);
  } catch (error) {
    console.error('Error fetching events from MongoDB:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Allow direct access to upcoming events from MongoDB
app.get('/api/mongodb/events/upcoming', async (req, res) => {
  try {
    const currentDate = new Date();
    
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    let filter = { 
      startDate: { $gt: currentDate },
      status: { $in: ['Scheduled', 'Draft'] }
    };
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Add NGO registration number filter instead of ID
            filter.registrationNumber = ngoAuth.registrationNumber;
            (`Filtering upcoming events for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue with basic filter if token is invalid
      }
    }
    
    const events = await NGOEvent.find(filter).sort({ startDate: 1 });
    
    if (!events || events.length === 0) {
      return res.json([]);
    }
    
    (`Found ${events.length} upcoming events with filter:`, filter);
    res.json(events);
  } catch (error) {
    console.error('Error fetching upcoming events from MongoDB:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Direct access to JSON data files for the NGO Panel
app.get('/api/donation-history', async (req, res) => {
  try {
    const donationHistoryPath = path.join(__dirname, '../Data/Donation_History.json');
    
    if (!fs.existsSync(donationHistoryPath)) {
      return res.status(404).json({ message: 'Donation history file not found.' });
    }
    
    const fileData = fs.readFileSync(donationHistoryPath, 'utf8');
    if (!fileData || fileData.trim() === '') {
      return res.status(404).json({ message: 'Donation history file is empty.' });
    }
    
    let donationHistoryData = JSON.parse(fileData);
    
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number
            donationHistoryData = donationHistoryData.filter(donation => 
              donation.registrationNumber === ngoAuth.registrationNumber
            );
            (`Filtering JSON donation history for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    (`Found ${donationHistoryData.length} JSON donation history records`);
    res.json(donationHistoryData);
  } catch (error) {
    console.error('Error fetching donation history:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/donation-cards', async (req, res) => {
  try {
    const donationCardsPath = path.join(__dirname, '../Data/Donate_Card.json');
    
    if (!fs.existsSync(donationCardsPath)) {
      return res.status(404).json({ message: 'Donation cards file not found.' });
    }
    
    const fileData = fs.readFileSync(donationCardsPath, 'utf8');
    if (!fileData || fileData.trim() === '') {
      return res.status(404).json({ message: 'Donation cards file is empty.' });
    }
    
    let donationCardsData = JSON.parse(fileData);
    
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      try {
        // Verify token and get NGO ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.id) {
          const ngoAuth = await NGOAuth.findById(decoded.id);
          if (ngoAuth) {
            // Filter by NGO registration number
            donationCardsData = donationCardsData.filter(card => 
              card.registrationNumber === ngoAuth.registrationNumber
            );
            (`Filtering JSON donation cards for NGO: ${ngoAuth.registrationNumber}`);
          }
        }
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        // Continue without filtering if token is invalid
      }
    }
    
    (`Found ${donationCardsData.length} JSON donation cards`);
    res.json({ donationCards: donationCardsData });
  } catch (error) {
    console.error('Error fetching donation cards:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create a test event (for development only)
app.post('/api/test/create-event', async (req, res) => {
  try {
    // Create a sample event
    const newEvent = new NGOEvent({
      ngoId: "65fadae80495dfef441ce22e", // Replace with an actual NGO ID from your database
      registrationNumber: "NGO123456",
      title: "Sample Fundraising Event",
      description: "This is a sample fundraising event to support children's education. Join us for a day of fun activities, auctions, and entertainment while contributing to a worthy cause.",
      shortDescription: "Join us for a day of fun and fundraising for children's education.",
      category: "Fundraiser",
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), // 3 hours after start
      startTime: "10:00",
      endTime: "13:00",
      location: {
        type: "Physical",
        address: {
          street: "123 Main Street",
          city: "Mumbai",
          state: "Maharashtra",
          country: "India",
          postalCode: "400001"
        },
        coordinates: {
          latitude: 19.0760,
          longitude: 72.8777
        }
      },
      images: {
        coverImage: "https://source.unsplash.com/random/1200x630/?fundraiser",
        gallery: [
          "https://source.unsplash.com/random/800x600/?charity",
          "https://source.unsplash.com/random/800x600/?education"
        ]
      },
      status: "Scheduled",
      featured: true,
      capacity: 100,
      agenda: [
        {
          time: "10:00",
          title: "Welcome Speech",
          description: "Opening remarks by the NGO Director",
          speaker: "Dr. Sharma"
        },
        {
          time: "11:00",
          title: "Fun Activities",
          description: "Interactive games and activities for attendees",
          speaker: "Event Team"
        },
        {
          time: "12:00",
          title: "Auction",
          description: "Charity auction of donated items",
          speaker: "Ms. Patel"
        }
      ],
      sponsors: [
        {
          name: "ABC Corporation",
          logo: "https://source.unsplash.com/random/200x100/?logo",
          website: "https://example.com",
          contributionType: "Financial"
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await newEvent.save();
    ('Test event created successfully:', newEvent._id);
    
    res.status(201).json({
      message: 'Test event created successfully',
      event: newEvent
    });
  } catch (error) {
    console.error('Error creating test event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.listen(Port, async () => {
  (`Server is listening on port ${Port}`);
  await connectdb();
});
