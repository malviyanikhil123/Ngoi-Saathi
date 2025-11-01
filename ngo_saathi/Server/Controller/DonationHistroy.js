import DonationHistory from '../Models/DonationHistroy.js';

// Create a new donation
const createDonation = async (req, res) => {
    try {
        const { donor, amount, method, cause, transactionId, notes, donorname, description, registrationNumber } = req.body;

        // Create a new donation record
        const donation = new DonationHistory({
            donor,
            amount,
            method,
            cause,
            transactionId,
            notes,
            donorname,
            description,
            registrationNumber
        });

        await donation.save();

        res.status(201).json({
            success: true,
            message: 'Donation created successfully',
            donation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating donation',
            error: error.message,
        });
    }
};

// Get all donations
const getAllDonations = async (req, res) => {
    try {
        const donations = await DonationHistory.find().populate('donor').populate('cause');

        res.status(200).json({
            success: true,
            donations,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching donations',
            error: error.message,
        });
    }
};

// Get a single donation by ID
const getDonationById = async (req, res) => {
    try {
        const { id } = req.params;
        const donation = await DonationHistory.findById(id).populate('donor').populate('cause');

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found',
            });
        }

        res.status(200).json({
            success: true,
            donation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching donation',
            error: error.message,
        });
    }
};

// Update a donation by ID
const updateDonation = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = req.body;

        const donation = await DonationHistory.findByIdAndUpdate(id, updatedData, {
            new: true,
            runValidators: true,
        });

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Donation updated successfully',
            donation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating donation',
            error: error.message,
        });
    }
};

// Delete a donation by ID
const deleteDonation = async (req, res) => {
    try {
        const { id } = req.params;

        const donation = await DonationHistory.findByIdAndDelete(id);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Donation deleted successfully',
            donation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting donation',
            error: error.message,
        });
    }
};

export default {
    createDonation,
    getAllDonations,
    getDonationById,
    updateDonation,
    deleteDonation,
};
