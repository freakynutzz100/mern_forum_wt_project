import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters long'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Post content is required'],
    trim: true,
    minlength: [10, 'Content must be at least 10 characters long'],
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  community: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true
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
  bookmarks: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    bookmarkedAt: {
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
  lastReplyBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  acceptedReply: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reply',
    default: null
  },
  poll: {
    question: {
      type: String,
      maxlength: [200, 'Poll question cannot exceed 200 characters']
    },
    options: [{
      text: {
        type: String,
        required: true,
        maxlength: [100, 'Poll option cannot exceed 100 characters']
      },
      votes: [{
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        votedAt: {
          type: Date,
          default: Date.now
        }
      }]
    }],
    expiresAt: {
      type: Date,
      default: null
    },
    allowMultiple: {
      type: Boolean,
      default: false
    }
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
  }
}, {
  timestamps: true
});

// Indexes for better performance
postSchema.index({ author: 1 });
postSchema.index({ community: 1 });
postSchema.index({ status: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ 'upvotes.user': 1 });
postSchema.index({ 'downvotes.user': 1 });
postSchema.index({ 'bookmarks.user': 1 });

// Virtual for vote score
postSchema.virtual('voteScore').get(function() {
  return this.upvotes.length - this.downvotes.length;
});

// Virtual for is bookmarked by user (will be populated in controller)
postSchema.virtual('isBookmarked').get(function() {
  return false; // This will be set in the controller based on current user
});

// Virtual for user vote status (will be populated in controller)
postSchema.virtual('userVote').get(function() {
  return null; // This will be set in the controller based on current user
});

// Method to check if user has voted
postSchema.methods.hasUserVoted = function(userId) {
  const hasUpvoted = this.upvotes.some(vote => vote.user.toString() === userId.toString());
  const hasDownvoted = this.downvotes.some(vote => vote.user.toString() === userId.toString());
  
  if (hasUpvoted) return 'upvote';
  if (hasDownvoted) return 'downvote';
  return null;
};

// Method to add vote
postSchema.methods.addVote = function(userId, voteType) {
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
postSchema.methods.removeVote = function(userId) {
  this.upvotes = this.upvotes.filter(vote => vote.user.toString() !== userId.toString());
  this.downvotes = this.downvotes.filter(vote => vote.user.toString() !== userId.toString());
};

// Method to toggle bookmark
postSchema.methods.toggleBookmark = function(userId) {
  const bookmarkIndex = this.bookmarks.findIndex(bookmark => bookmark.user.toString() === userId.toString());
  
  if (bookmarkIndex > -1) {
    this.bookmarks.splice(bookmarkIndex, 1);
    return false; // Removed
  } else {
    this.bookmarks.push({ user: userId });
    return true; // Added
  }
};

// Method to check if bookmarked by user
postSchema.methods.isBookmarkedBy = function(userId) {
  return this.bookmarks.some(bookmark => bookmark.user.toString() === userId.toString());
};

// Ensure virtual fields are serialized
postSchema.set('toJSON', { virtuals: true });

const Post = mongoose.model('Post', postSchema);

export default Post;
