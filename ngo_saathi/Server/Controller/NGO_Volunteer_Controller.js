import NGOVolunteer from '../Models/NGO_Volunteer.js';
import NGOEvent from '../Models/NGO_Event.js';
import mongoose from 'mongoose';

// Get all volunteers for an NGO
export const getAllVolunteers = async (req, res) => {
  try {
    const registrationNumber = req.ngo.registrationNumber;
    
    const volunteers = await NGOVolunteer.find({ registrationNumber })
      .sort({ joinedDate: -1 });
    
    res.status(200).json(volunteers);
  } catch (error) {
    console.error('Error fetching NGO volunteers:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a single volunteer by ID
export const getVolunteerById = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error fetching volunteer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new volunteer
export const createVolunteer = async (req, res) => {
  try {
    const ngoId = req.ngo._id;
    const registrationNumber = req.ngo.registrationNumber;
    
    // Create new volunteer
    const newVolunteer = new NGOVolunteer({
      ...req.body,
      ngoId,
      registrationNumber,
      joinedDate: req.body.joinedDate || Date.now()
    });
    
    await newVolunteer.save();
    
    res.status(201).json(newVolunteer);
  } catch (error) {
    console.error('Error creating volunteer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a volunteer
export const updateVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    // Update volunteer
    Object.assign(volunteer, req.body);
    
    await volunteer.save();
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error updating volunteer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a volunteer
export const deleteVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    const volunteer = await NGOVolunteer.findOneAndDelete({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    res.status(200).json({ message: 'Volunteer deleted successfully' });
  } catch (error) {
    console.error('Error deleting volunteer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update volunteer status
export const updateVolunteerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    if (!['Pending', 'Active', 'Inactive', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    // Update status
    volunteer.status = status;
    
    await volunteer.save();
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error updating volunteer status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add volunteer hours
export const addVolunteerHours = async (req, res) => {
  try {
    const { id } = req.params;
    const { hours, description, date, eventId } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    if (!hours || hours <= 0) {
      return res.status(400).json({ message: 'Valid hours are required' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    // Check if event exists if eventId is provided
    if (eventId) {
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return res.status(400).json({ message: 'Invalid event ID' });
      }
      
      const event = await NGOEvent.findOne({
        _id: eventId,
        registrationNumber
      });
      
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
    }
    
    // Add hours log
    const hoursLog = {
      hours,
      description,
      date: date || Date.now(),
      eventId
    };
    
    volunteer.volunteerHours.logs.push(hoursLog);
    
    // Update total hours
    volunteer.volunteerHours.total += hours;
    
    await volunteer.save();
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error adding volunteer hours:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Assign volunteer to event
export const assignToEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { eventId, role } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    if (!role) {
      return res.status(400).json({ message: 'Role is required' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    const event = await NGOEvent.findOne({
      _id: eventId,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Check if volunteer is already assigned to this event
    const existingAssignment = volunteer.assignedEvents.find(
      assignment => assignment.eventId.toString() === eventId
    );
    
    if (existingAssignment) {
      return res.status(400).json({ message: 'Volunteer already assigned to this event' });
    }
    
    // Add event assignment
    volunteer.assignedEvents.push({
      eventId,
      eventName: event.title,
      role,
      assignedDate: Date.now()
    });
    
    // Add volunteer to event
    event.volunteers.push({
      volunteerId: id,
      volunteerName: volunteer.name,
      role,
      assignedDate: Date.now()
    });
    
    await Promise.all([volunteer.save(), event.save()]);
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error assigning volunteer to event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove volunteer from event
export const removeFromEvent = async (req, res) => {
  try {
    const { id, eventId } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    const event = await NGOEvent.findOne({
      _id: eventId,
      registrationNumber
    });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Remove event from volunteer's assigned events
    volunteer.assignedEvents = volunteer.assignedEvents.filter(
      assignment => assignment.eventId.toString() !== eventId
    );
    
    // Remove volunteer from event's volunteers
    event.volunteers = event.volunteers.filter(
      v => v.volunteerId.toString() !== id
    );
    
    await Promise.all([volunteer.save(), event.save()]);
    
    res.status(200).json({ message: 'Volunteer removed from event successfully' });
  } catch (error) {
    console.error('Error removing volunteer from event:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get volunteers by status
export const getVolunteersByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!['Pending', 'Active', 'Inactive', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const volunteers = await NGOVolunteer.find({ 
      registrationNumber,
      status
    }).sort({ joinedDate: -1 });
    
    res.status(200).json(volunteers);
  } catch (error) {
    console.error('Error fetching volunteers by status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add feedback for volunteer
export const addVolunteerFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const registrationNumber = req.ngo.registrationNumber;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid volunteer ID' });
    }
    
    if (rating === undefined || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Valid rating (1-5) is required' });
    }
    
    const volunteer = await NGOVolunteer.findOne({ 
      _id: id,
      registrationNumber
    });
    
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }
    
    // Add feedback
    volunteer.feedback.push({
      rating,
      comment,
      date: Date.now()
    });
    
    await volunteer.save();
    
    res.status(200).json(volunteer);
  } catch (error) {
    console.error('Error adding volunteer feedback:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 