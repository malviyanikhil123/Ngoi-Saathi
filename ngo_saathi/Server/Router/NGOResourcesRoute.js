import express from 'express';
import {
  getAllResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  updateResourceStatus,
  updateReceivedQuantity,
  addResourceDonor,
  getResourcesByStatus,
  getResourcesByPriority,
  getResourcesByCategory
} from '../Controller/NGO_Resource_Controller.js';
import { protect, isVerified } from '../Utils/ngoAuthMiddleware.js';

const router = express.Router();

// Protected routes - all require authentication
router.use(protect);
router.use(isVerified);

// Get all resources for the authenticated NGO
router.get('/', getAllResources);

// Get resources by status, priority, category
router.get('/by-status/:status', getResourcesByStatus);
router.get('/by-priority/:priority', getResourcesByPriority);
router.get('/by-category/:category', getResourcesByCategory);

// Create a new resource
router.post('/', createResource);

// Get, update, delete a specific resource
router.get('/:id', getResourceById);
router.put('/:id', updateResource);
router.delete('/:id', deleteResource);

// Update resource status
router.put('/:id/status', updateResourceStatus);

// Update received quantity
router.put('/:id/received', updateReceivedQuantity);

// Add donor to resource
router.post('/:id/donors', addResourceDonor);

// Mark as fulfilled (convenience endpoint)
router.put('/:id/fulfill', (req, res) => {
  req.body.status = 'Fulfilled';
  updateResourceStatus(req, res);
});

export default router; 