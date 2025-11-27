const mongoose = require('mongoose');

const supportPostSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: [true, 'Please add a topic'],
    trim: true,
    maxlength: [100, 'Topic cannot be more than 100 characters']
  },
  message: {
    type: String,
    required: [true, 'Please add a message'],
    maxlength: [1000, 'Message cannot be more than 1000 characters']
  },
  replies: [{
    message: {
      type: String,
      required: true,
      maxlength: [500, 'Reply cannot be more than 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isAnonymous: {
    type: Boolean,
    default: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  tags: [String],
  viewCount: {
    type: Number,
    default: 0
  },
  replyCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Update reply count when replies are modified
supportPostSchema.pre('save', function(next) {
  this.replyCount = this.replies.length;
  next();
});

module.exports = mongoose.model('SupportPost', supportPostSchema);