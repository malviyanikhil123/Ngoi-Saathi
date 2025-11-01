import express from 'express';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  updateEventStatus,
  addAgendaItem,
  addSponsor,
  addRegistration,
  getUpcomingEvents,
  getOngoingEvents,
  getPastEvents,
  addEventFeedback
} from '../Controller/NGO_Event_Controller.js';
import { protect, isVerified } from '../Utils/ngoAuthMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);
router.use(isVerified);

// Event routes
router.get('/events', getAllEvents);
router.get('/events/upcoming', getUpcomingEvents);
router.get('/events/ongoing', getOngoingEvents);
router.get('/events/past', getPastEvents);
router.get('/events/:id', getEventById);
router.post('/events', createEvent);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);
router.patch('/events/:id/status', updateEventStatus);
router.post('/events/:id/agenda', addAgendaItem);
router.post('/events/:id/sponsors', addSponsor);
router.post('/events/:id/registrations', addRegistration);
router.post('/events/:id/feedback', addEventFeedback);

export default router; 