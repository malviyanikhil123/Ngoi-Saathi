import NGOEvent from '../Models/NGO_Event.js';
import NGOVolunteer from '../Models/NGO_Volunteer.js';
import mongoose from 'mongoose';

// Get all events for an NGO
export const getAllEvents = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    const events = await NGOEvent.find({ registrationNumber })
      .sort({ startDate: -1 });
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching NGO events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a single event by ID
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new event
export const createEvent = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;
    
    // Create new event
    const newEvent = new NGOEvent({
      ...req.body,
      ngoId,
      registrationNumber,
      createdAt: Date.now()
    });
    
    await newEvent.save();
    
    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update an event
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Update event
    Object.assign(event, req.body);
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete an event
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    const event = await NGOEvent.findOneAndDelete({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Remove event from volunteers' assigned events
    await NGOVolunteer.updateMany(
      { 'assignedEvents.eventId': id },
      { $pull: { assignedEvents: { eventId: id } } }
    );
    
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update event status
export const updateEventStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!['Draft', 'Scheduled', 'Ongoing', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Update status
    event.status = status;
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error updating event status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add event agenda item
export const addAgendaItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, startTime, endTime, speaker } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!title || !startTime || !endTime) {
      return res.status(400).json({ message: 'Title, start time, and end time are required' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Add agenda item
    const agendaItem = {
      title,
      description,
      startTime,
      endTime,
      speaker
    };
    
    event.agenda.push(agendaItem);
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error adding agenda item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add event sponsor
export const addSponsor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, logo, website, contributionType, amount } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!name || !contributionType) {
      return res.status(400).json({ message: 'Name and contribution type are required' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Add sponsor
    const sponsor = {
      name,
      logo,
      website,
      contributionType,
      amount
    };
    
    event.sponsors.push(sponsor);
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error adding sponsor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add event registration
export const addRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, additionalInfo } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Check if capacity is reached
    if (event.capacity && event.registrations.count >= event.capacity) {
      return res.status(400).json({ message: 'Event capacity reached' });
    }
    
    // Check if email already registered
    const existingRegistration = event.registrations.attendees.find(
      attendee => attendee.email === email
    );
    
    if (existingRegistration) {
      return res.status(400).json({ message: 'Email already registered for this event' });
    }
    
    // Add registration
    const registration = {
      name,
      email,
      phone,
      additionalInfo,
      registrationDate: Date.now()
    };
    
    event.registrations.attendees.push(registration);
    event.registrations.count += 1;
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error adding registration:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get upcoming events
export const getUpcomingEvents = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    const currentDate = new Date();
    
    const events = await NGOEvent.find({ 
      registrationNumber,
      startDate: { $gt: currentDate },
      status: { $in: ['Scheduled', 'Draft'] }
    }).sort({ startDate: 1 });
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get ongoing events
export const getOngoingEvents = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    const currentDate = new Date();
    
    const events = await NGOEvent.find({ 
      registrationNumber,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
      status: 'Ongoing'
    }).sort({ startDate: 1 });
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching ongoing events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get past events
export const getPastEvents = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    const currentDate = new Date();
    
    const events = await NGOEvent.find({ 
      registrationNumber,
      endDate: { $lt: currentDate },
      status: 'Completed'
    }).sort({ endDate: -1 });
    
    res.status(200).json(events);
  } catch (error) {
    console.error('Error fetching past events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add event feedback
export const addEventFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, rating, comment } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!name || !email || rating === undefined) {
      return res.status(400).json({ message: 'Name, email, and rating are required' });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    
    const event = await NGOEvent.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Add feedback
    const feedback = {
      name,
      email,
      rating,
      comment,
      date: Date.now()
    };
    
    event.feedback.push(feedback);
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.status(200).json(event);
  } catch (error) {
    console.error('Error adding event feedback:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 