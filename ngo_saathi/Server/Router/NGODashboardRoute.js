import express from 'express';
import {
  getNGODashboard,
  updateNGOProfile,
  getNGODonations,
  getNGOEvents,
  addNGOEvent,
  updateNGOEvent,
  deleteNGOEvent,
  uploadImage,
  uploadBase64Image,
  getNGOProfile,
  upload,
  createDonationCampaign,
  getDonationCampaigns,
  getDonationAnalytics,
  getDonationSectionCards,
  getDonationsByRegistrationNumber
} from '../Controller/NGO_Dashboard_Controller.js';
import { protect, isVerified } from '../Utils/ngoAuthMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);
router.use(isVerified);

// Dashboard routes
router.get('/dashboard', getNGODashboard);
router.get('/profile', getNGOProfile);
router.put('/update-profile', updateNGOProfile);
router.post('/upload-image/:type', upload.single('image'), uploadImage);
router.post('/upload-base64-image/:type', uploadBase64Image);
router.get('/donations', getNGODonations);
router.post('/donation-campaigns', createDonationCampaign);
router.get('/donation-campaigns', getDonationCampaigns);
router.get('/donation-analytics', getDonationAnalytics);
router.get('/donations-by-registration', getDonationsByRegistrationNumber);
router.get('/events', getNGOEvents);
router.post('/events', addNGOEvent);
router.put('/events/:eventId', updateNGOEvent);
router.delete('/events/:eventId', deleteNGOEvent);

// Get donation section cards for campaigns view
router.get('/donation-section-cards', getDonationSectionCards);

export default router; 