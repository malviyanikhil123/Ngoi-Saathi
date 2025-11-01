import express from 'express';
import { adminLogin } from '../Controller/Admin_Controller.js';
import { quickApproveNGO, quickRejectNGO } from '../Controller/NGO_Auth_Controller.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Public admin routes (no middleware)
router.post('/login', adminLogin);

// Quick action routes for approving/rejecting NGOs directly from email
router.get('/quick-approve/:ngoId/:token', quickApproveNGO);
router.get('/quick-reject/:ngoId/:token', quickRejectNGO);

// Protected admin routes will be added here

export default router;