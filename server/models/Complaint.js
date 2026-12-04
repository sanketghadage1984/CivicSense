import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remark: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
});

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      enum: [
        'Garbage & Sanitation',
        'Roads & Potholes',
        'Water Supply',
        'Drainage & Sewage',
        'Electricity',
        'Street Lighting',
        'Parks & Recreation',
        'Noise Pollution',
        'Other',
      ],
      required: [true, 'Category is required'],
    },
    images: [
      {
        url: { type: String },
        publicId: { type: String },
      },
    ],
    locationName: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
    },
    location: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
    latitude: { type: Number },
    longitude: { type: Number },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Under Review', 'Resolved', 'Rejected', 'Closed'],
      default: 'Pending',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedDepartment: {
      type: String,
      enum: [
        'Sanitation',
        'Roads & Infrastructure',
        'Water Supply',
        'Drainage',
        'Electricity',
        'General Administration',
        '',
      ],
      default: '',
    },
    adminRemarks: {
      type: String,
      default: '',
    },
    resolutionImages: [
      {
        url: { type: String },
        publicId: { type: String },
      },
    ],
    supporters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    supportCount: {
      type: Number,
      default: 0,
    },
    statusHistory: [statusHistorySchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Geospatial index
complaintSchema.index({ location: '2dsphere' });

// Compound indexes for common queries
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ userId: 1, createdAt: -1 });

// Full-text search index
complaintSchema.index({ title: 'text', description: 'text' });

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
