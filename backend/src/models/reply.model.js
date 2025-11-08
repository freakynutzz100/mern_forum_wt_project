import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Reply content is required'],
    trim: true,
    minlength: [1, 'Reply content cannot be empty'],
    maxlength: [5000, 'Reply content cannot exceed 5000 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  parentReply: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reply',
    default: null
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true
    },
    caption: {
      type: String,
      maxlength: [200, 'Image caption cannot exceed 200 characters']
    }
  }],
  status: {
    type: String,
    enum: ['published', 'deleted', 'hidden'],
    default: 'published'
  },
  isAccepted: {
    type: Boolean,
    default: false
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  upvotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  downvotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  replyCount: {
    type: Number,
    default: 0
  },
  lastReplyAt: {
    type: Date,
    default: null
  },
  moderation: {
    isFlagged: {
      type: Boolean,
      default: false
    },
    flaggedBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reason: {
        type: String,
        enum: ['spam', 'inappropriate', 'off-topic', 'duplicate', 'other']
      },
      flaggedAt: {
        type: Date,
        default: Date.now
      }
    }],
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    moderatedAt: {
      type: Date,
      default: null
    },
    moderationReason: {
      type: String,
      default: null
    }
  },
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Indexes for better performance
replySchema.index({ author: 1 });
replySchema.index({ post: 1 });
replySchema.index({ parentReply: 1 });
replySchema.index({ status: 1 });
replySchema.index({ createdAt: 1 });
replySchema.index({ 'upvotes.user': 1 });
replySchema.index({ 'downvotes.user': 1 });
replySchema.index({ mentions: 1 });

// Virtual for vote score
replySchema.virtual('voteScore').get(function() {
  return this.upvotes.length - this.downvotes.length;
});

// Virtual for user vote status (will be populated in controller)
replySchema.virtual('userVote').get(function() {
  return null; // This will be set in the controller based on current user
});

// Method to check if user has voted
replySchema.methods.hasUserVoted = function(userId) {
  const hasUpvoted = this.upvotes.some(vote => vote.user.toString() === userId.toString());
  const hasDownvoted = this.downvotes.some(vote => vote.user.toString() === userId.toString());
  
  if (hasUpvoted) return 'upvote';
  if (hasDownvoted) return 'downvote';
  return null;
};

// Method to add vote
replySchema.methods.addVote = function(userId, voteType) {
  // Remove existing votes
  this.upvotes = this.upvotes.filter(vote => vote.user.toString() !== userId.toString());
  this.downvotes = this.downvotes.filter(vote => vote.user.toString() !== userId.toString());
  
  // Add new vote
  if (voteType === 'upvote') {
    this.upvotes.push({ user: userId });
  } else if (voteType === 'downvote') {
    this.downvotes.push({ user: userId });
  }
};

// Method to remove vote
replySchema.methods.removeVote = function(userId) {
  this.upvotes = this.upvotes.filter(vote => vote.user.toString() !== userId.toString());
  this.downvotes = this.downvotes.filter(vote => vote.user.toString() !== userId.toString());
};

// Method to accept reply (for question posts)
replySchema.methods.accept = function() {
  this.isAccepted = true;
};

// Method to unaccept reply
replySchema.methods.unaccept = function() {
  this.isAccepted = false;
};

// Static method to get replies tree
replySchema.statics.getRepliesTree = async function(postId, parentId = null) {
  const replies = await this.find({ 
    post: postId, 
    parentReply: parentId,
    status: 'published'
  })
  .populate('author', 'username profilePicture reputation')
  .populate('mentions', 'username')
  .sort({ createdAt: 1 });

  // Get nested replies for each reply
  for (let reply of replies) {
    reply.replies = await this.getRepliesTree(postId, reply._id);
  }

  return replies;
};

// Ensure virtual fields are serialized
replySchema.set('toJSON', { virtuals: true });

const Reply = mongoose.model('Reply', replySchema);

export default Reply;
