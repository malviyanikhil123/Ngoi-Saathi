import mongoose from "mongoose";

const ngoAnalyticsSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO_Auth',
    required: true
  },
  registrationNumber: {
    type: String,
    required: true,
    index: true
  },
  donationStats: {
    totalAmount: {
      type: Number,
      default: 0
    },
    monthlyDonations: [{
      month: Number, // 1-12
      year: Number,
      amount: Number
    }],
    donorCount: {
      type: Number,
      default: 0
    },
    campaignCount: {
      type: Number,
      default: 0
    },
    averageDonation: {
      type: Number,
      default: 0
    }
  },
  volunteerStats: {
    totalVolunteers: {
      type: Number,
      default: 0
    },
    activeVolunteers: {
      type: Number,
      default: 0
    },
    volunteerHours: {
      type: Number,
      default: 0
    },
    monthlyVolunteerHours: [{
      month: Number, // 1-12
      year: Number,
      hours: Number
    }]
  },
  eventStats: {
    totalEvents: {
      type: Number,
      default: 0
    },
    upcomingEvents: {
      type: Number,
      default: 0
    },
    pastEvents: {
      type: Number,
      default: 0
    },
    totalAttendees: {
      type: Number,
      default: 0
    }
  },
  beneficiaryStats: {
    totalBeneficiaries: {
      type: Number,
      default: 0
    },
    categoryCounts: {
      type: Map,
      of: Number,
      default: {}
    }
  },
  resourceStats: {
    totalResources: {
      type: Number,
      default: 0
    },
    fulfilledResources: {
      type: Number,
      default: 0
    },
    pendingResources: {
      type: Number,
      default: 0
    },
    fulfillmentRate: {
      type: Number,
      default: 0
    },
    categoryBreakdown: {
      type: Map,
      of: Number,
      default: () => new Map()
    },
    monthlyStats: [
      {
        month: String,
        year: Number,
        total: Number,
        fulfilled: Number,
        pending: Number
      }
    ]
  },
  socialMediaStats: {
    followers: {
      type: Number,
      default: 0
    },
    engagement: {
      type: Number,
      default: 0
    },
    posts: {
      type: Number,
      default: 0
    }
  },
  websiteStats: {
    visits: {
      type: Number,
      default: 0
    },
    uniqueVisitors: {
      type: Number,
      default: 0
    },
    pageViews: {
      type: Number,
      default: 0
    },
    monthlyVisits: [{
      month: Number, // 1-12
      year: Number,
      visits: Number
    }]
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Create index on ngoId to improve query performance
ngoAnalyticsSchema.index({ ngoId: 1 });
ngoAnalyticsSchema.index({ registrationNumber: 1 });

const NGOAnalytics = mongoose.model("NGO_Analytics", ngoAnalyticsSchema);

export default NGOAnalytics; 