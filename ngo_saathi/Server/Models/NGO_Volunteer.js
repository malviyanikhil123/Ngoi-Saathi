import mongoose from "mongoose";

const ngoVolunteerSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Auth',
    required: true
  },
  registrationNumber: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer not to say']
  },
  skills: {
    type: [String],
    default: []
  },
  interests: {
    type: [String],
    default: []
  },
  availability: {
    weekdays: {
      type: Boolean,
      default: false
    },
    weekends: {
      type: Boolean,
      default: false
    },
    mornings: {
      type: Boolean,
      default: false
    },
    afternoons: {
      type: Boolean,
      default: false
    },
    evenings: {
      type: Boolean,
      default: false
    }
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Pending'],
    default: 'Pending'
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  volunteerHours: {
    total: {
      type: Number,
      default: 0
    },
    logs: [{
      date: Date,
      hours: Number,
      activity: String,
      description: String
    }]
  },
  assignedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Event'
  }],
  notes: {
    type: String
  },
  documents: {
    idProof: String,
    resume: String,
    otherDocuments: [String]
  },
  feedback: [{
    date: Date,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String
  }],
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
ngoVolunteerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const NGOVolunteer = mongoose.model("NGO_Volunteer", ngoVolunteerSchema);

export default NGOVolunteer; 