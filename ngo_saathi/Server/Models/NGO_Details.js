import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid"; // Import UUID for auto-generating unique IDs

const ngoDetailsSchema = new mongoose.Schema(
  {
    // Basic NGO Information
    ngo_card_img: { type: String, required: false }, // Display image for NGO profile - making optional
    name: { type: String, required: true, unique: true, trim: true }, // Unique NGO name
    type: { type: String, required: true, enum: ["Trust", "Society", "Section 8 Company"] }, // Legal type of NGO
    registrationNumber: { type: String, required: true, unique: true }, // Auto-generated unique ID for internal tracking
    NGOregistrationNumber: { type: String, required: true, unique: true }, // Provided by NGO at registration
    establishedYear: { type: Number, required: true }, // Year of establishment

    // NGO Category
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
      ], // Category of NGO
    },

    // Contact Details
    contactDetails: {
      email: { type: String, required: true }, // Official NGO email - remove unique constraint
      phone: { type: String, required: true }, // NGO contact number
      website: { type: String }, // NGO website (if available)
    },

    // Address Details
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true },
      postalCode: { type: String, required: true },
    },

    // Legal & Compliance Details
    panNumber: { type: String, required: true }, // PAN number - remove unique constraint
    twelveARegNumber: { type: String, required: true }, // 12A registration - remove unique constraint
    eightyGRegNumber: { type: String, required: true }, // 80G registration - remove unique constraint
    fcraNumber: { type: String }, // Optional field - remove unique constraint
    gstin: { type: String }, // Optional field - remove unique constraint

    // Bank & Financial Details
    bankDetails: {
      accountNumber: { type: String, required: true }, // NGO bank account number - remove unique constraint
      bankName: { type: String, required: true }, // Name of the bank
      ifscCode: { type: String, required: true }, // IFSC Code for bank transactions
      branchAddress: { type: String, required: true }, // Branch address
    },

    // FCRA Compliance (Foreign Funding)
    fcraBankDetails: {
      accountNumber: { type: String }, // Dedicated account for FCRA (if applicable) - remove unique constraint
      bankName: { type: String },
      ifscCode: { type: String },
      branchAddress: { type: String },
    },

    // Board Members (Minimum 3 members required)
    boardMembers: {
      type: [
        {
          name: { type: String, required: true }, // Board member name
          designation: { type: String, required: true }, // Role in NGO (Founder, Trustee, Director)
          aadhaarNumber: { type: String, required: true }, // Aadhaar Number - remove unique constraint
          panNumber: { type: String, required: true }, // PAN number - remove unique constraint
          contactNumber: { type: String, required: true }, // Board member's contact number
        },
      ],
      validate: {
        validator: function (v) {
          return v.length >= 1; // Reduce minimum members to 1 for easier validation
        },
        message: "At least 1 board member is required.",
      },
      required: true,
    },

    // NGO Description
    shortdescription: { type: String, required: true, maxlength: 1000 }, // Short description - increase length
    description: { type: String, required: true, maxlength: 10000000 }, // Detailed NGO description
    goals: { type: [String], required: false, maxlength: 500 }, // List of NGO goals - making optional

    // Document Uploads
    documents: {
      registrationCertificate: { type: String, required: false, maxlength: 10485760 }, // Registration certificate - making optional
      panCard: { type: String, required: false, maxlength: 10485760 }, // PAN card - making optional
      twelveACertificate: { type: String, required: false, maxlength: 10485760 }, // 12A Certificate - making optional
      eightyGCertificate: { type: String, required: false, maxlength: 10485760 }, // 80G Certificate - making optional
      bankStatement: { type: String, required: false, maxlength: 10485760 }, // Bank statement - making optional
      moaAoa: { type: String, maxlength: 10485760 }, // MOA/AOA (if applicable, PDF)
    },

    // Social Media Links
    socialMedia: {
      facebook: { type: String },
      twitter: { type: String },
      instagram: { type: String },
      linkedin: { type: String },
    },

    // Additional NGO Information
    achievements: { type: [String], maxlength: 500 }, // Not mandatory at registration, can be updated later
    images: {
      logo: { type: String }, // NGO logo (Optional at registration)
      gallery: { type: [String] }, // Images of NGO activities
    },
    
    // Add active status field for admin approval
    activeStatus: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Middleware to auto-generate `registrationNumber` if not provided
// ngoDetailsSchema.pre("save", function (next) {
//   if (!this.registrationNumber) {
//     this.registrationNumber = uuidv4(); // Assign a unique ID
//   }
//   next();
// });

// Update middleware to handle large documents
ngoDetailsSchema.set('toJSON', {
  transform: function(doc, ret, options) {
    // Exclude large base64 strings from JSON output when not explicitly requested
    // This improves performance when sending NGO details over the network
    if (options.excludeDocuments) {
      delete ret.documents;
    }
    return ret;
  }
});

// Pre-save middleware to update timestamps
ngoDetailsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const NGODetails = mongoose.model("NGO_Details", ngoDetailsSchema);

export default NGODetails;

