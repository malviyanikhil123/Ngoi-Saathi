import express from 'express';
import { NGO_Auth, NGO_Verify } from '../Middleware/NGO_Auth.js';
import  NGO_Auth_Controller from '../Controller/NGO_Auth_Controller.js';
import * as NGO_Details_Controller from '../Controller/NGO_Details_Controller.js';
import * as NGO_Analytics_Controller from '../Controller/NGO_Analytics_Controller.js';
import * as NGO_Campaign_Controller from '../Controller/NGO_Campaign_Controller.js';
import * as NGO_Volunteer_Controller from '../Controller/NGO_Volunteer_Controller.js';
import * as NGO_Event_Controller from '../Controller/NGO_Event_Controller.js';
import * as NGO_Resource_Controller from '../Controller/NGO_Resource_Controller.js';

const router = express.Router();

// Auth routes
router.post('/register', NGO_Auth_Controller.register);
router.post('/login', NGO_Auth_Controller.login);
router.post('/logout', NGO_Auth, NGO_Auth_Controller.logout);
router.get('/verify', NGO_Verify, NGO_Auth_Controller.verify);
router.post('/forgot-password', NGO_Auth_Controller.forgotPassword);
router.post('/reset-password', NGO_Auth_Controller.resetPassword);
router.post('/change-password', NGO_Auth, NGO_Auth_Controller.changePassword);

// NGO Details routes
router.get('/details', NGO_Auth, NGO_Details_Controller.getNGODetails);
router.put('/details', NGO_Auth, NGO_Details_Controller.updateNGODetails);
router.post('/details/logo', NGO_Auth, NGO_Details_Controller.updateLogo);
router.post('/details/banner', NGO_Auth, NGO_Details_Controller.updateBanner);
router.post('/details/gallery', NGO_Auth, NGO_Details_Controller.addGalleryImage);
router.delete('/details/gallery/:imageId', NGO_Auth, NGO_Details_Controller.removeGalleryImage);
router.post('/details/social-media', NGO_Auth, NGO_Details_Controller.updateSocialMedia);
router.post('/details/achievement', NGO_Auth, NGO_Details_Controller.addAchievement);
router.put('/details/achievement/:id', NGO_Auth, NGO_Details_Controller.updateAchievement);
router.delete('/details/achievement/:id', NGO_Auth, NGO_Details_Controller.deleteAchievement);

// Analytics routes
router.get('/analytics', NGO_Auth, NGO_Analytics_Controller.getAnalytics);
router.put('/analytics', NGO_Auth, NGO_Analytics_Controller.updateAnalytics);
router.post('/analytics/calculate', NGO_Auth, NGO_Analytics_Controller.calculateAnalytics);
router.get('/analytics/donations', NGO_Auth, NGO_Analytics_Controller.getDonationAnalytics);
router.get('/analytics/volunteers', NGO_Auth, NGO_Analytics_Controller.getVolunteerAnalytics);
router.get('/analytics/events', NGO_Auth, NGO_Analytics_Controller.getEventAnalytics);
router.get('/analytics/resources', NGO_Auth, NGO_Analytics_Controller.getResourceAnalytics);

// Campaign routes
router.get('/campaigns', NGO_Auth, NGO_Campaign_Controller.getAllCampaigns);
router.get('/campaigns/:id', NGO_Auth, NGO_Campaign_Controller.getCampaignById);
router.post('/campaigns', NGO_Auth, NGO_Campaign_Controller.createCampaign);
router.put('/campaigns/:id', NGO_Auth, NGO_Campaign_Controller.updateCampaign);
router.delete('/campaigns/:id', NGO_Auth, NGO_Campaign_Controller.deleteCampaign);
router.get('/campaigns/featured', NGO_Auth, NGO_Campaign_Controller.getFeaturedCampaigns);
router.patch('/campaigns/:id/status', NGO_Auth, NGO_Campaign_Controller.updateCampaignStatus);
router.post('/campaigns/:id/update', NGO_Auth, NGO_Campaign_Controller.addCampaignUpdate);
router.patch('/campaigns/:id/raised', NGO_Auth, NGO_Campaign_Controller.updateRaisedAmount);
router.get('/campaigns/status/:status', NGO_Auth, NGO_Campaign_Controller.getCampaignsByStatus);

// Volunteer routes
router.get('/volunteers', NGO_Auth, NGO_Volunteer_Controller.getAllVolunteers);
router.get('/volunteers/:id', NGO_Auth, NGO_Volunteer_Controller.getVolunteerById);
router.post('/volunteers', NGO_Auth, NGO_Volunteer_Controller.createVolunteer);
router.put('/volunteers/:id', NGO_Auth, NGO_Volunteer_Controller.updateVolunteer);
router.delete('/volunteers/:id', NGO_Auth, NGO_Volunteer_Controller.deleteVolunteer);
router.patch('/volunteers/:id/status', NGO_Auth, NGO_Volunteer_Controller.updateVolunteerStatus);
router.post('/volunteers/:id/hours', NGO_Auth, NGO_Volunteer_Controller.addVolunteerHours);
router.post('/volunteers/:id/assign', NGO_Auth, NGO_Volunteer_Controller.assignToEvent);
router.delete('/volunteers/:id/events/:eventId', NGO_Auth, NGO_Volunteer_Controller.removeFromEvent);
router.get('/volunteers/status/:status', NGO_Auth, NGO_Volunteer_Controller.getVolunteersByStatus);
router.post('/volunteers/:id/feedback', NGO_Auth, NGO_Volunteer_Controller.addVolunteerFeedback);

// Event routes
router.get('/events', NGO_Auth, NGO_Event_Controller.getAllEvents);
router.get('/events/:id', NGO_Auth, NGO_Event_Controller.getEventById);
router.post('/events', NGO_Auth, NGO_Event_Controller.createEvent);
router.put('/events/:id', NGO_Auth, NGO_Event_Controller.updateEvent);
router.delete('/events/:id', NGO_Auth, NGO_Event_Controller.deleteEvent);
router.patch('/events/:id/status', NGO_Auth, NGO_Event_Controller.updateEventStatus);
router.post('/events/:id/agenda', NGO_Auth, NGO_Event_Controller.addAgendaItem);
router.post('/events/:id/sponsor', NGO_Auth, NGO_Event_Controller.addSponsor);
router.post('/events/:id/registration', NGO_Auth, NGO_Event_Controller.addRegistration);
router.get('/events/upcoming', NGO_Auth, NGO_Event_Controller.getUpcomingEvents);
router.get('/events/ongoing', NGO_Auth, NGO_Event_Controller.getOngoingEvents);
router.get('/events/past', NGO_Auth, NGO_Event_Controller.getPastEvents);
router.post('/events/:id/feedback', NGO_Auth, NGO_Event_Controller.addEventFeedback);

// Resource routes
router.get('/resources', NGO_Auth, NGO_Resource_Controller.getAllResources);
router.get('/resources/:id', NGO_Auth, NGO_Resource_Controller.getResourceById);
router.post('/resources', NGO_Auth, NGO_Resource_Controller.createResource);
router.put('/resources/:id', NGO_Auth, NGO_Resource_Controller.updateResource);
router.delete('/resources/:id', NGO_Auth, NGO_Resource_Controller.deleteResource);
router.patch('/resources/:id/status', NGO_Auth, NGO_Resource_Controller.updateResourceStatus);
router.patch('/resources/:id/received', NGO_Auth, NGO_Resource_Controller.updateReceivedQuantity);
router.post('/resources/:id/donor', NGO_Auth, NGO_Resource_Controller.addResourceDonor);
router.get('/resources/status/:status', NGO_Auth, NGO_Resource_Controller.getResourcesByStatus);
router.get('/resources/priority/:priority', NGO_Auth, NGO_Resource_Controller.getResourcesByPriority);
router.get('/resources/category/:category', NGO_Auth, NGO_Resource_Controller.getResourcesByCategory);

export default router; 