import mongoose from "mongoose";

const donationHistorySchema = new mongoose.Schema({
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Reference to the user making the donation
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Donation amount must be positive'],
    },
    method: {
      type: String,
      enum: ['Credit Card', 'Debit Card', 'Net Banking', 'UPI', 'Cash', 'Other'],
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    cause: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cause', // Reference to a specific cause (if applicable)
    },
    transactionId: {
      type: String,
      unique: true,
      required: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      trim: true
    },
    donatecardID:{
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
    },
    donorname: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    

  });
  
  const DonationHistory = mongoose.model('Donation_History', donationHistorySchema);

  export default DonationHistory