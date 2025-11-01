import mongoose from "mongoose";

const ngoEventSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Auth',
    required: true
  },
  registrationNumber: {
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
      "Fundraiser",
      "Awareness",
      "Community Service",
      "Workshop",
      "Training",
      "Conference",
      "Volunteer Drive",
      "Others"
    ]
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Physical', 'Virtual', 'Hybrid'],
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String
    },
    virtualLink: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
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
    enum: ['Draft', 'Scheduled', 'Ongoing', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  capacity: {
    type: Number,
    min: 0
  },
  registrations: {
    count: {
      type: Number,
      default: 0
    },
    list: [{
      name: String,
      email: String,
      phone: String,
      registrationDate: {
        type: Date,
        default: Date.now
      },
      attended: {
        type: Boolean,
        default: false
      }
    }]
  },
  volunteers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Volunteer'
  }],
  agenda: [{
    time: String,
    title: String,
    description: String,
    speaker: String
  }],
  sponsors: [{
    name: String,
    logo: String,
    website: String,
    contributionType: String
  }],
  resources: [{
    name: String,
    type: String,
    link: String
  }],
  feedback: [{
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    submittedBy: String,
    submittedDate: {
      type: Date,
      default: Date.now
    }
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
ngoEventSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const NGOEvent = mongoose.model("NGO_Event", ngoEventSchema);

export default NGOEvent; 