import express from 'express';
import {
    searchNGOs,
    getNGOByregistrationNumber,
    createNGO,
    updateNGO,
    deleteNGO,
    getNGOByRegistrationNumber,
} from '../Controller/NGO_Details_controllers.js';

const router = express.Router();

router.get('/getallngos', searchNGOs);
router.get('/:registrationNumber', getNGOByregistrationNumber);
router.post('/', createNGO);
router.put('/registrationNumber', updateNGO);
router.delete('/registrationNumber', deleteNGO);

// Route for getting NGO details by registration number for the public profile page
router.get('/ngo/:registrationNumber', getNGOByRegistrationNumber);

export default router;
