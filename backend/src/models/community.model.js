import mongoose from 'mongoose';

const communitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Community name is required'],
    unique: true,
    trim: true,
    minlength: [2, 'Community name must be at least 2 characters long'],
    maxlength: [50, 'Community name cannot exceed 50 characters'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Community name can only contain letters, numbers, underscores, and hyphens']
  },
  displayName: {
    type: String,
    required: [true, 'Display name is required'],
    trim: true,
    maxlength: [100, 'Display name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  banner: {
    type: String,
    default: null
  },
  icon: {
    type: String,
    default: null
  },
  rules: [{
    title: {
      type: String,
      required: true,
      maxlength: [100, 'Rule title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: true,
      maxlength: [500, 'Rule description cannot exceed 500 characters']
    }
  }],
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    role: {
      type: String,
      enum: ['member', 'moderator', 'admin'],
      default: 'member'
    }
  }],
  memberCount: {
    type: Number,
    default: 0
  },
  postCount: {
    type: Number,
    default: 0
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  settings: {
    allowPosts: {
      type: Boolean,
      default: true
    },
    allowReplies: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    allowImages: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
communitySchema.index({ name: 1 });
communitySchema.index({ creator: 1 });
communitySchema.index({ 'members.user': 1 });
communitySchema.index({ tags: 1 });
communitySchema.index({ isActive: 1 });

// Virtual for member count
communitySchema.virtual('totalMembers').get(function() {
  return this.members.length;
});

// Method to check if user is member
communitySchema.methods.isMember = function(userId) {
  return this.members.some(member => member.user.toString() === userId.toString());
};

// Method to check if user is moderator
communitySchema.methods.isModerator = function(userId) {
  return this.members.some(member => 
    member.user.toString() === userId.toString() && 
    ['moderator', 'admin'].includes(member.role)
  );
};

// Method to add member
communitySchema.methods.addMember = function(userId, role = 'member') {
  if (!this.isMember(userId)) {
    this.members.push({ user: userId, role });
    this.memberCount = this.members.length;
  }
};

// Method to remove member
communitySchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(member => member.user.toString() !== userId.toString());
  this.memberCount = this.members.length;
};

// Method to update member role
communitySchema.methods.updateMemberRole = function(userId, newRole) {
  const member = this.members.find(member => member.user.toString() === userId.toString());
  if (member) {
    member.role = newRole;
  }
};

// Ensure virtual fields are serialized
communitySchema.set('toJSON', { virtuals: true });

const Community = mongoose.model('Community', communitySchema);

export default Community;
