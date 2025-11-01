import NGOCampaign from '../Models/NGO_Campaign.js';
import NGODetails from '../Models/NGO_Details.js';
import mongoose from 'mongoose';

// Get all campaigns for an NGO
export const getAllCampaigns = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    const campaigns = await NGOCampaign.find({ registrationNumber })
      .sort({ createdAt: -1 });
    
    res.status(200).json(campaigns);
  } catch (error) {
    console.error('Error fetching NGO campaigns:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a single campaign by ID
export const getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    const campaign = await NGOCampaign.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    res.status(200).json(campaign);
  } catch (error) {
    console.error('Error fetching campaign:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new campaign
export const createCampaign = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;
    
    // Create new campaign
    const newCampaign = new NGOCampaign({
      ...req.body,
      ngoId,
      registrationNumber
    });
    
    await newCampaign.save();
    
    res.status(201).json(newCampaign);
  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a campaign
export const updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    const campaign = await NGOCampaign.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    // Update campaign
    Object.assign(campaign, req.body);
    campaign.updatedAt = Date.now();
    
    await campaign.save();
    
    res.status(200).json(campaign);
  } catch (error) {
    console.error('Error updating campaign:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a campaign
export const deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    const campaign = await NGOCampaign.findOneAndDelete({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    res.status(200).json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Error deleting campaign:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get featured campaigns
export const getFeaturedCampaigns = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    const campaigns = await NGOCampaign.find({ 
      registrationNumber,
      featured: true,
      status: 'Active'
    }).sort({ createdAt: -1 });
    
    res.status(200).json(campaigns);
  } catch (error) {
    console.error('Error fetching featured campaigns:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update campaign status
export const updateCampaignStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    if (!['Draft', 'Active', 'Paused', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const campaign = await NGOCampaign.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    // Update status
    campaign.status = status;
    campaign.updatedAt = Date.now();
    
    await campaign.save();
    
    res.status(200).json(campaign);
  } catch (error) {
    console.error('Error updating campaign status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add campaign update
export const addCampaignUpdate = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    
    const campaign = await NGOCampaign.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    // Add update
    const update = {
      title,
      description,
      date: date || Date.now()
    };
    
    campaign.updates.push(update);
    campaign.updatedAt = Date.now();
    
    await campaign.save();
    
    res.status(200).json(campaign);
  } catch (error) {
    console.error('Error adding campaign update:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update raised amount
export const updateRaisedAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, donorCount } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }
    
    if (amount === undefined) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    
    const campaign = await NGOCampaign.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    
    // Update raised amount
    campaign.raisedAmount = amount;
    
    if (donorCount !== undefined) {
      campaign.donorCount = donorCount;
    }
    
    // Check if target reached
    if (campaign.raisedAmount >= campaign.targetAmount && campaign.status === 'Active') {
      campaign.status = 'Completed';
    }
    
    campaign.updatedAt = Date.now();
    
    await campaign.save();
    
    res.status(200).json(campaign);
  } catch (error) {
    console.error('Error updating raised amount:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get campaigns by status
export const getCampaignsByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!['Draft', 'Active', 'Paused', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const campaigns = await NGOCampaign.find({ 
      registrationNumber,
      status
    }).sort({ createdAt: -1 });
    
    res.status(200).json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns by status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 