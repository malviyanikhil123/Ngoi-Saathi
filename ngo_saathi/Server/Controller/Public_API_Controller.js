import NGOEvent from '../Models/NGO_Event.js';
import NGOResource from '../Models/NGO_Resource.js';

// Get public events for a specific NGO by registration number
export const getPublicEvents = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({ message: 'Registration number is required' });
    }
    
    // Find events for this NGO
    const events = await NGOEvent.find({ 
      registrationNumber,
      // Only return events that are scheduled, ongoing, or completed (not drafts or cancelled)
      status: { $in: ['Scheduled', 'Ongoing', 'Completed'] }
    })
    .sort({ startDate: -1 })
    .select('-registrations.list'); // Exclude personal registration data for privacy
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching public events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get public resources for a specific NGO by registration number
export const getPublicResources = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({ message: 'Registration number is required' });
    }
    
    // Find resources for this NGO that are pending or partially fulfilled
    const resources = await NGOResource.find({ 
      registrationNumber,
      status: { $in: ['Pending', 'Partially Fulfilled'] }
    })
    .sort({ priority: 1, targetDate: 1 }) // Sort by priority first, then target date
    .select('-ngoId'); // Exclude internal fields
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching public resources:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Direct database query for NGO events
export const getNGOEvents = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({ message: 'Registration number is required' });
    }
    
    console.log(`Fetching all events for NGO with registration number: ${registrationNumber}`);
    
    // Find all events for this NGO with no filtering
    const events = await NGOEvent.find({ registrationNumber })
      .sort({ startDate: -1, createdAt: -1 })
      .select('-registrations.list');
    
    console.log(`Found ${events.length} events for registration number ${registrationNumber}`);
    
    // If no events found, log more details to help debugging
    if (events.length === 0) {
      // Check if the NGO exists with this registration number
      const allEvents = await NGOEvent.find({});
      console.log(`Total events in database: ${allEvents.length}`);
      
      if (allEvents.length > 0) {
        const registrationNumbers = [...new Set(allEvents.map(event => event.registrationNumber))];
        console.log(`Available registration numbers with events: ${registrationNumbers.join(', ')}`);
      }
    }
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching NGO events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Direct database query for NGO resources
export const getNGOResources = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    if (!registrationNumber) {
      return res.status(400).json({ message: 'Registration number is required' });
    }
    
    // Find all resources for this NGO with no filtering
    const resources = await NGOResource.find({ registrationNumber })
      .sort({ createdAt: -1 })
      .select('-ngoId');
    
    res.status(200).json(resources);
  } catch (error) {
    console.error('Error fetching NGO resources:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 