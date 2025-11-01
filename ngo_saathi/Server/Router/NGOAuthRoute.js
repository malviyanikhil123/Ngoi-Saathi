import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  registerNGO,
  verifyNGO,
  loginNGO,
  forgotPassword,
  resetPassword,
  getNGOProfile,
  approveNGO,
  rejectNGO,
  getPendingNGOs,
  getApprovedNGOs,
  getRejectedNGOs,
  checkNGOsExist,
  clearAllNGOs,
  quickApproveNGO,
  quickRejectNGO
} from '../Controller/NGO_Auth_Controller.js';
import { protect, isVerified } from '../Utils/ngoAuthMiddleware.js';
import NGOAuth from '../Models/NGO_Auth.js';
import NGODetails from '../Models/NGO_Details.js';

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Routes
// Handle registration with JSON data
router.post('/register', registerNGO);

// Debug routes (for development only)
router.get('/check-ngos-exist', checkNGOsExist);
router.delete('/clear-all-ngos', clearAllNGOs);

// Check if registration number exists
router.get('/check-registration/:registrationNumber', async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    console.log(`Checking if registration number exists: ${registrationNumber}`);
    
    // Check in both collections
    const existsInAuth = await NGOAuth.findOne({ registrationNumber });
    const existsInDetails = await NGODetails.findOne({ registrationNumber });
    
    if (existsInAuth || existsInDetails) {
      return res.status(200).json({ exists: true });
    }
    
    return res.status(200).json({ exists: false });
  } catch (error) {
    console.error('Error checking registration number:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Public routes
router.get('/verify/:token', verifyNGO);
router.post('/login', loginNGO);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Protected routes
router.get('/profile', protect, isVerified, getNGOProfile);

// Admin routes - these would typically have admin middleware
// For now, they're accessible for testing
router.get('/admin/pending', getPendingNGOs);
router.get('/admin/approved', getApprovedNGOs);
router.get('/admin/rejected', getRejectedNGOs);
router.put('/admin/approve/:ngoId', approveNGO);
router.put('/admin/reject/:ngoId', rejectNGO);

export default router; 