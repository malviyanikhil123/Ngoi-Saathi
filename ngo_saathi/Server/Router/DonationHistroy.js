import express from "express"
import DonationController from '../Controller/DonationHistroy.js';

const {
    createDonation,
    getAllDonations,
    getDonationById,
    updateDonation,
    deleteDonation
} = DonationController;


const router = express.Router();

// Create a new donation
router.post('/', createDonation);

// Get all donations
router.get('/', getAllDonations);

// Get a single donation by ID
router.get('/:id', getDonationById);

// Update a donation by ID
router.put('/:id', updateDonation);

// Delete a donation by ID
router.delete('/:id', deleteDonation);

export default router;
