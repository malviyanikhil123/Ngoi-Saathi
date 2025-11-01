import mongoose from "mongoose";

const publicNGODetailsSchema = new mongoose.Schema({
  ngo_card_img: { type: String },
  name: { type: String, required: true, trim: true },
  registrationNumber: { type: String, required: true, unique: true },
  establishedYear: { type: Number, required: true },

  contactDetails: {
    email: { type: String, required: true },
    phone: { type: String, required: true },
    website: { type: String },
  },

  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    postalCode: { type: String, required: true },
  },

  categories: {
    type: [String],
    required: true,
    enum: [
      "Education",
      "Healthcare",
      "Environment",
      "Animal Welfare",
      "Women Empowerment",
      "Child Welfare",
      "Others",
    ],
  },

  shortdescriptoin: { type: String, required: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 10000000 },
  goals: { type: [String], maxlength: 500 },

  socialMedia: {
    facebook: { type: String },
    twitter: { type: String },
    instagram: { type: String },
    linkedin: { type: String },
  },

  achievements: { type: [Array], maxlength: 500 },

  images: {
    logo: { type: String },
    gallery: { type: [String] },
  },

  donationDetails: {
    targetAmount: { type: Number },
    raisedAmount: { type: Number },
    donationLink: { type: String },
  },

  volunteerOpportunities: {
    isAvailable: { type: Boolean, default: false },
    roles: { type: [String] },
    requirements: { type: String },
    contactEmail: { type: String },
  },

  events: [{
    name: { type: String },
    date: { type: Date },
    description: { type: String },
    location: { type: String },
    imageUrl: { type: String },
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const PublicNGODetails = mongoose.model("Public_NGO_Details", publicNGODetailsSchema);

export default PublicNGODetails; 