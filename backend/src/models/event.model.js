import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Event title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  endDate: {
    type: Date
  },
  registrationDeadline: {
    type: Date
  },
  location: {
    type: String,
    required: [true, 'Event location is required'],
    trim: true
  },
  mode: {
    type: String,
    enum: ['in-person', 'online', 'hybrid'],
    default: 'in-person',
    lowercase: true
  },
  meetingLink: {
    type: String,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    enum: [
      'conference',
      'workshop',
      'meetup',
      'hackathon',
      'webinar',
      'concert',
      'sports',
      'networking',
      'cultural',
      'other'
    ],
    default: 'other',
    lowercase: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Event capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  isFree: {
    type: Boolean,
    default: true
  },
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    trim: true,
    uppercase: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'published'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'invite-only'],
    default: 'public'
  },
  hasLeaderboard: {
    type: Boolean,
    default: false
  },
  tags: {
    type: [String],
    default: []
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Event creator is required']
  },
  organizerName: {
    type: String,
    required: [true, 'Organizer name is required']
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    name: String,
    email: String,
    organization: String,
    registrationDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['registered', 'attended', 'cancelled'],
      default: 'registered'
    },
    specialRequirements: String
  }],
  image: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Update the updatedAt field on save
eventSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for checking if event is full
eventSchema.virtual('isFull').get(function() {
  return this.participants.length >= this.capacity;
});

// Virtual for checking if event is past
eventSchema.virtual('isPast').get(function() {
  return new Date(this.endDate || this.date) < new Date();
});

// Method to check if a user is registered for this event
eventSchema.methods.isUserRegistered = function(userId) {
  return this.participants.some(participant => 
    participant.userId && participant.userId.toString() === userId.toString()
  );
};

export const Event = mongoose.model('Event', eventSchema);
