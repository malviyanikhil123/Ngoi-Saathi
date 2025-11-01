import mongoose from "mongoose";

const ngoResourceSchema = new mongoose.Schema({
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
  category: {
    type: String,
    required: true,
    enum: [
      'Food and Groceries',
      'Medical Supplies',
      'Clothing and Footwear',
      'Electronics and Devices',
      'Furniture and Appliances',
      'Educational Materials',
      'Stationery and Books',
      'Hygiene Products',
      'Sports Equipment',
      'Construction Materials',
      'Tools and Hardware',
      'Others'
    ]
  },
  description: {
    type: String,
    required: true
  },
  quantity: {
    required: {
      type: Number,
      required: true,
      min: 0
    },
    received: {
      type: Number,
      default: 0,
      min: 0
    },
    unit: {
      type: String,
      required: true
    }
  },
  priority: {
    type: String,
    enum: ['Critical', 'High', 'Medium', 'Low'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'Partially Fulfilled', 'Fulfilled', 'Cancelled'],
    default: 'Pending'
  },
  targetDate: {
    type: Date,
    required: true
  },
  notes: {
    type: String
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

// Calculate remaining quantity before saving
ngoResourceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const NGOResource = mongoose.model("NGO_Resource", ngoResourceSchema);

export default NGOResource; 