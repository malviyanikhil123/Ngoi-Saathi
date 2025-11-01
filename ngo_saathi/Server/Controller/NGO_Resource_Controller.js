import NGOResource from '../Models/NGO_Resource.js';
import NGOCampaign from '../Models/NGO_Campaign.js';
import mongoose from 'mongoose';

// Get all resources for an NGO
export const getAllResources = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    const resources = await NGOResource.find({ registrationNumber })
      .sort({ requestDate: -1 });
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching NGO resources:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a single resource by ID
export const getResourceById = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    const resource = await NGOResource.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    res.status(200).json(resource);
  } catch (error) {
    console.error('Error fetching resource:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new resource
export const createResource = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;
    
    ('Creating resource with data:', {
      ...req.body,
      ngoId,
      registrationNumber
    });
    
    // Create new resource
    const newResource = new NGOResource({
      ...req.body,
      ngoId,
      registrationNumber,
      status: 'Pending'
    });
    
    await newResource.save();
    
    ('Resource created successfully:', newResource);
    
    res.status(201).json(newResource);
  } catch (error) {
    console.error('Error creating resource:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Validation Error', 
        errors: validationErrors 
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Duplicate resource found' 
      });
    }
    
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Update a resource
export const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    const resource = await NGOResource.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Check if campaign exists if campaignId is provided
    if (req.body.campaign && req.body.campaign.campaignId) {
      const campaignId = req.body.campaign.campaignId;
      
      if (!mongoose.Types.ObjectId.isValid(campaignId)) {
        return res.status(400).json({ message: 'Invalid campaign ID' });
      }
      
      const campaign = await NGOCampaign.findOne({
        _id: campaignId,
        registrationNumber
      });
      
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' });
      }
      
      // Add campaign name if not provided
      if (!req.body.campaign.campaignName) {
        req.body.campaign.campaignName = campaign.title;
      }
    }
    
    // Update resource
    Object.assign(resource, req.body);
    resource.updatedAt = Date.now();
    
    await resource.save();
    
    res.status(200).json(resource);
  } catch (error) {
    console.error('Error updating resource:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a resource
export const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    const resource = await NGOResource.findOneAndDelete({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Error deleting resource:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update resource status
export const updateResourceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    if (!['Pending', 'Partially Fulfilled', 'Fulfilled', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const resource = await NGOResource.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Update status
    resource.status = status;
    resource.updatedAt = Date.now();
    
    await resource.save();
    
    res.status(200).json(resource);
  } catch (error) {
    console.error('Error updating resource status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update received quantity
export const updateReceivedQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { received } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    if (received === undefined || received < 0) {
      return res.status(400).json({ message: 'Valid received quantity is required' });
    }
    
    const resource = await NGOResource.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Update received quantity
    resource.quantity.received = received;
    
    // Calculate remaining and update status automatically
    // (The pre-save hook in the model will handle this)
    
    resource.updatedAt = Date.now();
    
    await resource.save();
    
    res.status(200).json(resource);
  } catch (error) {
    console.error('Error updating received quantity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add donor to resource
export const addResourceDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, quantity, date, notes } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }
    
    if (!name || quantity === undefined || quantity <= 0) {
      return res.status(400).json({ message: 'Name and valid quantity are required' });
    }
    
    const resource = await NGOResource.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Add donor
    const donor = {
      name,
      email,
      phone,
      quantity,
      date: date || Date.now(),
      notes
    };
    
    resource.donors.push(donor);
    
    // Update received quantity
    resource.quantity.received += quantity;
    
    // Calculate remaining and update status automatically
    // (The pre-save hook in the model will handle this)
    
    resource.updatedAt = Date.now();
    
    await resource.save();
    
    res.status(200).json(resource);
  } catch (error) {
    console.error('Error adding resource donor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get resources by status
export const getResourcesByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!['Pending', 'Partially Fulfilled', 'Fulfilled', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const resources = await NGOResource.find({ 
      registrationNumber,
      status
    }).sort({ requestDate: -1 });
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching resources by status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get resources by priority
export const getResourcesByPriority = async (req, res) => {
  try {
    const { priority } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!['High', 'Medium', 'Low'].includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }
    
    const resources = await NGOResource.find({ 
      registrationNumber,
      priority
    }).sort({ requestDate: -1 });
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching resources by priority:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get resources by category
export const getResourcesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    const resources = await NGOResource.find({ 
      registrationNumber,
      category
    }).sort({ requestDate: -1 });
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching resources by category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 