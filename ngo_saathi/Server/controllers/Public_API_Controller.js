import NGO_Event from '../models/NGO_Event.js';
import NGO_Resource from '../models/NGO_Resource.js';

// Get all events from database (for debugging)
export const getAllEvents = async (req, res) => {
  try {
    // Fetch all events from database without filtering
    const events = await NGO_Event.find({})
      .sort({ createdAt: -1 })
      .limit(100); // Limit to latest 100 events for performance
    
    res.status(200).json({
      success: true,
      events,
      count: events.length,
      message: 'All events retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching all events:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching all events',
      error: error.message
    });
  }
};

// Get public events
export const getPublicEvents = async (req, res) => {
  try {
    // Fetch all public events
    const events = await NGO_Event.find({ isPublic: true })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.status(200).json({
      success: true,
      events,
      count: events.length,
      message: 'Public events retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching public events:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching public events',
      error: error.message
    });
  }
};

// Get events for a specific NGO
export const getNGOEvents = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({
        success: false,
        message: 'NGO registration number is required'
      });
    }
    
    // Fetch events for this specific NGO
    const events = await NGO_Event.find({ registrationNumber })
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      events,
      count: events.length,
      message: `Retrieved ${events.length} events for NGO ${registrationNumber}`
    });
  } catch (error) {
    console.error('Error fetching NGO events:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching NGO events',
      error: error.message
    });
  }
};

// Get all resources from database (for debugging)
export const getAllResources = async (req, res) => {
  try {
    // Fetch all resources from database without filtering
    const resources = await NGO_Resource.find({})
      .sort({ createdAt: -1 })
      .limit(100); // Limit to latest 100 resources for performance
    
    res.status(200).json({
      success: true,
      resources,
      count: resources.length,
      message: 'All resources retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching all resources:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching all resources',
      error: error.message
    });
  }
};

// Get resources for a specific NGO
export const getNGOResources = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({
        success: false,
        message: 'NGO registration number is required'
      });
    }
    
    // Fetch resources for this specific NGO
    const resources = await NGO_Resource.find({ registrationNumber })
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      resources,
      count: resources.length,
      message: `Retrieved ${resources.length} resources for NGO ${registrationNumber}`
    });
  } catch (error) {
    console.error('Error fetching NGO resources:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching NGO resources',
      error: error.message
    });
  }
}; 