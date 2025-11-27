const mongoose = require('mongoose');

const tutorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot be more than 500 characters']
  },
  subjects: [{
    type: String,
    trim: true
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  hourlyRate: {
    type: Number,
    default: 0
  },
  availability: [{
    day: String,
    times: [String]
  }],
  isOnline: {
    type: Boolean,
    default: false
  },
  experience: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'intermediate'
  },
  education: {
    type: String,
    maxlength: [100, 'Education cannot be more than 100 characters']
  },
  specialties: [String],
  completedSessions: {
    type: Number,
    default: 0
  },
  responseTime: {
    type: Number, // in hours
    default: 24
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Tutor', tutorSchema);