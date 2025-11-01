import express from 'express';
import * as Public_API_Controller from '../Controller/Public_API_Controller.js';
import NGOEvent from '../Models/NGO_Event.js';
import NGOResource from '../Models/NGO_Resource.js';

const router = express.Router();

// Public routes - no authentication required
router.get('/events/:registrationNumber', Public_API_Controller.getPublicEvents);
router.get('/resources/:registrationNumber', Public_API_Controller.getPublicResources);

// Direct database query routes - no filtering
router.get('/ngo-events/:registrationNumber', Public_API_Controller.getNGOEvents);
router.get('/ngo-resources/:registrationNumber', Public_API_Controller.getNGOResources);

// Debug route - get all events in the database (for testing only)
router.get('/debug/all-events', async (req, res) => {
  try {
    const events = await NGOEvent.find({}).sort({ createdAt: -1 });
    console.log(`Debug: Found ${events.length} total events in database`);
    
    // Get unique registration numbers
    const registrationNumbers = [...new Set(events.map(event => event.registrationNumber))];
    console.log(`Debug: NGOs with events: ${registrationNumbers.join(', ')}`);
    
    res.status(200).json({
      count: events.length,
      registrationNumbers,
      events
    });
  } catch (error) {
    console.error('Error in debug route:', error);
    res.status(500).json({ error: error.message });
  }
});

// Debug route - get all resources in the database (for testing only)
router.get('/debug/all-resources', async (req, res) => {
  try {
    const resources = await NGOResource.find({}).sort({ createdAt: -1 });
    console.log(`Debug: Found ${resources.length} total resources in database`);
    
    // Get unique registration numbers
    const registrationNumbers = [...new Set(resources.map(resource => resource.registrationNumber))];
    console.log(`Debug: NGOs with resources: ${registrationNumbers.join(', ')}`);
    
    res.status(200).json({
      count: resources.length,
      registrationNumbers,
      resources
    });
  } catch (error) {
    console.error('Error in debug route:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router; 