import User from '../models/user.model.js';
import Post from '../models/post.model.js';
import Reply from '../models/reply.model.js';
import Community from '../models/community.model.js';
import cloudinary from '../config/cloudinary.config.js';

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user stats
    const postCount = await Post.countDocuments({ author: user._id, status: 'published' });
    const replyCount = await Reply.countDocuments({ author: user._id, status: 'published' });
    const communityCount = await Community.countDocuments({ creator: user._id });

    // Get recent posts
    const recentPosts = await Post.find({ author: user._id, status: 'published' })
      .populate('community', 'name displayName')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title createdAt voteScore replyCount');

    res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        stats: {
          posts: postCount,
          replies: replyCount,
          communities: communityCount
        },
        recentPosts
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user stats
    const postCount = await Post.countDocuments({ author: user._id, status: 'published' });
    const replyCount = await Reply.countDocuments({ author: user._id, status: 'published' });
    const communityCount = await Community.countDocuments({ creator: user._id });

    // Get bookmarked posts
    const bookmarkedPosts = await Post.find({ 'bookmarks.user': user._id })
      .populate('author', 'username profilePicture')
      .populate('community', 'name displayName')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title createdAt voteScore replyCount');

    res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        stats: {
          posts: postCount,
          replies: replyCount,
          communities: communityCount
        },
        bookmarkedPosts
      }
    });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      username: req.body.username,
      bio: req.body.bio,
      location: req.body.location,
      website: req.body.website,
      preferences: req.body.preferences
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    }).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile update'
    });
  }
};

// @desc    Upload profile picture
// @route   POST /api/users/me/avatar
// @access  Private
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const user = await User.findById(req.user.id);

    // Delete old profile picture if exists
    if (user.profilePicture) {
      // Extract public_id from URL and delete from Cloudinary
      const publicId = user.profilePicture.split('/').pop().split('.')[0];
      try {
        await cloudinary.uploader.destroy(`forum/${publicId}`);
      } catch (error) {
        console.error('Error deleting old avatar:', error);
      }
    }

    // Update user with new profile picture
    user.profilePicture = req.file.path;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile picture updated successfully',
      profilePicture: user.profilePicture
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during avatar upload'
    });
  }
};

// @desc    Get user posts
// @route   GET /api/users/:id/posts
// @access  Public
export const getUserPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ author: req.params.id, status: 'published' })
      .populate('author', 'username profilePicture reputation')
      .populate('community', 'name displayName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('title content createdAt voteScore replyCount views tags type');

    const total = await Post.countDocuments({ author: req.params.id, status: 'published' });

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user replies
// @route   GET /api/users/:id/replies
// @access  Public
export const getUserReplies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const replies = await Reply.find({ author: req.params.id, status: 'published' })
      .populate('author', 'username profilePicture reputation')
      .populate('post', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('content createdAt voteScore');

    const total = await Reply.countDocuments({ author: req.params.id, status: 'published' });

    res.status(200).json({
      success: true,
      replies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user replies error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Public
export const searchUsers = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    })
    .select('username profilePicture bio reputation createdAt')
    .sort({ reputation: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await User.countDocuments({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    });

    res.status(200).json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Deactivate account
// @route   DELETE /api/users/me
// @access  Private
export const deactivateAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Deactivate account instead of deleting
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
