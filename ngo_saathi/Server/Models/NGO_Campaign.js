import mongoose from "mongoose";

const ngoCampaignSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Auth',
    required: true
  },
  registrationNumber: {
    type: String,
    required: true
  },
  donatecardID:{
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 200
  },
  category: {
    type: String,
    required: true,
    enum: [
      "Education",
      "Healthcare",
      "Environment",
      "Animal Welfare",
      "Women Empowerment",
      "Child Welfare",
      "Disaster Relief",
      "Poverty Alleviation",
      "Elderly Care",
      "Others"
    ]
  },
  targetAmount: {
    type: Number,
    required: true,
    min: [0, 'Target amount must be positive']
  },
  raisedAmount: {
    type: Number,
    default: 0,
    min: [0, 'Raised amount must be positive']
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  images: {
    coverImage: {
      type: String,
      required: true
    },
    gallery: {
      type: [String],
      default: []
    }
  },
  status: {
    type: String,
    enum: ['Draft', 'Active', 'Paused', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  donorCount: {
    type: Number,
    default: 0
  },
  updates: [{
    title: String,
    content: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  beneficiaries: {
    count: {
      type: Number,
      default: 0
    },
    description: String
  },
  goals: [{
    title: String,
    description: String,
    targetAmount: Number,
    isCompleted: {
      type: Boolean,
      default: false
    }
  }],
  faqs: [{
    question: String,
    answer: String
  }],
  socialSharing: {
    enabled: {
      type: Boolean,
      default: true
    },
    shareCount: {
      type: Number,
      default: 0
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
ngoCampaignSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const NGOCampaign = mongoose.model("NGO_Campaign", ngoCampaignSchema);

export default NGOCampaign; 