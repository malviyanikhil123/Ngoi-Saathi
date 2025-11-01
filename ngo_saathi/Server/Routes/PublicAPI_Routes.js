import express from 'express';
import * as PublicAPIController from '../controllers/Public_API_Controller.js';

const router = express.Router();

// Debug routes
router.get('/all-events', PublicAPIController.getAllEvents);
router.get('/all-resources', PublicAPIController.getAllResources);

// Public routes
router.get('/events', PublicAPIController.getPublicEvents);

// NGO specific routes
router.get('/ngo/:registrationNumber/events', PublicAPIController.getNGOEvents);
router.get('/ngo/:registrationNumber/resources', PublicAPIController.getNGOResources);

export default router; 