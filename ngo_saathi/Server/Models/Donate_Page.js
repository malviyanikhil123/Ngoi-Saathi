import mongoose from "mongoose";

const DonationCardSchema = new mongoose.Schema({
    ngoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'NGO_Auth',
        default: null
    },
    registrationNumber: {
        type: String,
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    donateCardID: {
        type: String,
        required: true,
        unique: true
    },
    donation_card: {
        Image_URL: {
            type: String,
            required: true, // Visual representation
        },
        NGO_Name: {
            type: String,
            required: true,
            trim: true,
        },
        Description: {
            type: String,
            required: true,
            maxlength: 500, // Keeps description concise
        },
        Category: {
            type: String,
            default: "General", // Classify NGOs by their purpose
        },
        Target_Amount: {
            type: Number, // Target donation amount
            default: 0,
        },
        Raised_Amount: {
            type: Number, // Donations received so far
            default: 0,
        },
        Donation_Link: {
            type: String,
            required: true, // Link for donations
        },
        Contact: {
            Email: {
                type: String,
            },
            Phone: {
                type: String,
            },
        },
        Created_At: {
            type: Date,
            default: Date.now,
        },
    },
});

const DonationCard = mongoose.model("Donation_Section_cards", DonationCardSchema);

export {DonationCard}