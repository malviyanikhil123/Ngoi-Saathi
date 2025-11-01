import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { fileURLToPath } from 'url';
import path from 'path';
import NGODetails from './Models/NGO_Details.js';
import PublicNGODetails from './Models/Public_NGO_Details.js';
import express from 'express';
import multer from 'multer';
import fs from 'fs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import HomeRouter from './Router/HomePageRoute.js';
import NGORouter from './Router/NGORoutes.js';
import NGOEventRouter from './Router/NGOEventRoute.js';
import PublicAPIRouter from './routes/PublicAPI_Routes.js';
import NGOAuth from './Models/NGO_Auth.js';
import NGOAuthRouter from './Router/NGOAuthRoute.js';
import userRouter from './Router/UserRoutes.js';

// Import auth middlewares
import { ngoAuth } from './Middleware/NGO_Auth.js';
import { adminAuth } from './Middleware/Admin_Auth.js';
import ngoDashboardRouter from './Router/NGODashboardRoutes.js';
import adminRouter from './Router/AdminRoutes.js';

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 7773;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ngo_saathi')
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });

// Configure multer storage for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate a unique filename with timestamp and preserve original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    cb(null, 'img-' + uniqueSuffix + fileExtension);
  }
});

// Create the multer upload instance
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});

// Middleware
app.use(cors());
// Increase JSON payload limit for base64 encoded documents
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Use routes
app.use('/api', userRouter);
app.use('/ngo-auth', NGOAuthRouter);
app.use('/api', NGORouter); // This includes the public-facing NGO profile endpoint
app.use('/ngo-dashboard', ngoAuth, ngoDashboardRouter);
// Use admin routes - don't apply adminAuth middleware to allow quick action links to work
app.use('/admin', adminRouter);
app.use('/api/public', PublicAPIRouter); // Add public API routes

// Set up routes to get NGO details by registration number for the public profile page
// Support both direct endpoint and API prefix for maximum compatibility
app.get('/ngo/:registrationNumber', getNGOByRegistrationNumber);
app.get('/api/ngo/:registrationNumber', getNGOByRegistrationNumber);

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// For ngo documents specifically
app.use('/uploads/ngo_documents', express.static(path.join(__dirname, 'uploads', 'ngo_documents')));

// Also serve files directly from the server root for image paths
app.use(express.static(path.join(__dirname)));

// Add a new public API route for NGO profile image uploads
app.post('/api/ngo-profile/upload-image/:type', upload.single('image'), async (req, res) => {
  try {
    // Get NGO registration number from body
    const { registrationNumber } = req.body;
    
    if (!registrationNumber) {
      return res.status(400).json({ message: 'NGO registration number is required' });
    }
    
    // Verify the NGO exists
    const ngoDetails = await NGODetails.findOne({ registrationNumber });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    
    // Ensure image URL is absolute
    const serverUrl = process.env.SERVER_URL || `http://localhost:${PORT}`;
    const imageUrl = req.file.filename.startsWith('http') 
      ? req.file.filename 
      : `${serverUrl}/uploads/${req.file.filename}`;
    
    const imageType = req.params.type;
    
    // Update the appropriate image field based on type
    switch (imageType) {
      case 'logo':
        ngoDetails.images = {
          ...ngoDetails.images,
          logo: imageUrl
        };
        break;
      case 'card':
        ngoDetails.ngo_card_img = imageUrl;
        break;
      case 'gallery':
        if (!ngoDetails.images) {
          ngoDetails.images = { gallery: [] };
        } else if (!ngoDetails.images.gallery) {
          ngoDetails.images.gallery = [];
        }
        ngoDetails.images.gallery.push(imageUrl);
        break;
      default:
        return res.status(400).json({ message: 'Invalid image type' });
    }
    
    await ngoDetails.save();
    
    // Also update the public NGO profile if it exists
    try {
      const publicNGODetails = await PublicNGODetails.findOne({ registrationNumber });
      
      if (publicNGODetails) {
        switch (imageType) {
          case 'logo':
            publicNGODetails.images = {
              ...publicNGODetails.images,
              logo: imageUrl
            };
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
      }
    } catch (error) {
      console.error('Error updating public NGO profile image:', error);
      // Continue execution even if this fails
    }
    
    res.status(200).json({
      message: 'Image uploaded successfully',
      imageUrl
    });
  } catch (error) {
    console.error('Error in public upload route:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

function getNGOByRegistrationNumber(req, res) {
  try {
    const { registrationNumber } = req.params;
    
    // First try to get from the Public_NGO_Details collection
    PublicNGODetails.findOne({ registrationNumber })
      .then(publicNGO => {
        // If found in public collection, return it
        if (publicNGO) {
          return res.status(200).json(publicNGO);
        }
        
        // If not found in public collection, try the original NGO_Details collection
        return NGODetails.findOne({ registrationNumber })
          .then(ngo => {
            if (!ngo) {
              return res.status(404).json({ message: 'NGO not found' });
            }
            
            // Return from the original collection
            res.status(200).json(ngo);
          });
      })
      .catch(error => {
        console.error('Error fetching NGO:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
      });
  } catch (error) {
    console.error('Error fetching NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Export the app
export default app; 