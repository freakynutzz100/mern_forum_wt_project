import Community from '../models/community.model.js';
import Post from '../models/post.model.js';
import User from '../models/user.model.js';
import cloudinary from '../config/cloudinary.config.js';

// @desc    Get all communities
// @route   GET /api/communities
// @access  Public
export const getCommunities = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, sort = 'popular' } = req.query;

    // Build query
    let query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'popular':
        sortOption = { memberCount: -1, postCount: -1 };
        break;
      case 'name':
        sortOption = { displayName: 1 };
        break;
      default:
        sortOption = { memberCount: -1, postCount: -1 };
    }

    const communities = await Community.find(query)
      .populate('creator', 'username profilePicture')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    // Add user membership status if authenticated
    if (req.user) {
      communities.forEach(community => {
        community.isMember = community.isMember(req.user.id);
        community.isModerator = community.isModerator(req.user.id);
      });
    }

    const total = await Community.countDocuments(query);

    res.status(200).json({
      success: true,
      communities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get communities error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single community
// @route   GET /api/communities/:id
// @access  Public
export const getCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate('creator', 'username profilePicture reputation')
      .populate('moderators', 'username profilePicture reputation')
      .populate('members.user', 'username profilePicture reputation');

    if (!community || !community.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    // Add user membership status if authenticated
    if (req.user) {
      community.isMember = community.isMember(req.user.id);
      community.isModerator = community.isModerator(req.user.id);
    }

    // Get recent posts
    const recentPosts = await Post.find({ 
      community: community._id, 
      status: 'published' 
    })
    .populate('author', 'username profilePicture reputation')
    .sort({ createdAt: -1 })
    .limit(5)
    .select('title createdAt voteScore replyCount type');

    res.status(200).json({
      success: true,
      community: {
        ...community.toObject(),
        recentPosts
      }
    });
  } catch (error) {
    console.error('Get community error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new community
// @route   POST /api/communities
// @access  Private
export const createCommunity = async (req, res) => {
  try {
    const { name, displayName, description, rules, tags, isPrivate } = req.body;

    // Check if community name already exists
    const existingCommunity = await Community.findOne({ name });
    if (existingCommunity) {
      return res.status(400).json({
        success: false,
        message: 'Community name already exists'
      });
    }

    // Prepare community data
    const communityData = {
      name,
      displayName,
      description,
      creator: req.user.id,
      rules: rules || [],
      tags: tags || [],
      isPrivate: isPrivate || false
    };

    // Handle banner and icon if uploaded
    if (req.files) {
      if (req.files.banner) {
        communityData.banner = req.files.banner[0].path;
      }
      if (req.files.icon) {
        communityData.icon = req.files.icon[0].path;
      }
    }

    const community = await Community.create(communityData);

    // Add creator as admin member
    community.addMember(req.user.id, 'admin');
    community.memberCount = 1;
    await community.save();

    // Populate the created community
    await community.populate([
      { path: 'creator', select: 'username profilePicture reputation' }
    ]);

    res.status(201).json({
      success: true,
      community
    });
  } catch (error) {
    console.error('Create community error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during community creation'
    });
  }
};

// @desc    Update community
// @route   PUT /api/communities/:id
// @access  Private
export const updateCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    // Check if user is creator or moderator
    const isCreator = community.creator.toString() === req.user.id;
    const isModerator = community.isModerator(req.user.id);

    if (!isCreator && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this community'
      });
    }

    // Update fields
    const fieldsToUpdate = {
      displayName: req.body.displayName,
      description: req.body.description,
      rules: req.body.rules,
      tags: req.body.tags,
      isPrivate: req.body.isPrivate,
      settings: req.body.settings
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    // Handle banner and icon updates
    if (req.files) {
      if (req.files.banner) {
        // Delete old banner
        if (community.banner) {
          try {
            const publicId = community.banner.split('/').pop().split('.')[0];
            await cloudinary.uploader.destroy(`forum/${publicId}`);
          } catch (error) {
            console.error('Error deleting old banner:', error);
          }
        }
        fieldsToUpdate.banner = req.files.banner[0].path;
      }
      
      if (req.files.icon) {
        // Delete old icon
        if (community.icon) {
          try {
            const publicId = community.icon.split('/').pop().split('.')[0];
            await cloudinary.uploader.destroy(`forum/${publicId}`);
          } catch (error) {
            console.error('Error deleting old icon:', error);
          }
        }
        fieldsToUpdate.icon = req.files.icon[0].path;
      }
    }

    const updatedCommunity = await Community.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    ).populate([
      { path: 'creator', select: 'username profilePicture reputation' },
      { path: 'moderators', select: 'username profilePicture reputation' }
    ]);

    res.status(200).json({
      success: true,
      community: updatedCommunity
    });
  } catch (error) {
    console.error('Update community error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during community update'
    });
  }
};

// @desc    Join community
// @route   POST /api/communities/:id/join
// @access  Private
export const joinCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    if (!community.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Community is not active'
      });
    }

    if (community.isMember(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this community'
      });
    }

    community.addMember(req.user.id);
    await community.save();

    res.status(200).json({
      success: true,
      message: 'Successfully joined community'
    });
  } catch (error) {
    console.error('Join community error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Leave community
// @route   POST /api/communities/:id/leave
// @access  Private
export const leaveCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    if (!community.isMember(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this community'
      });
    }

    // Check if user is creator
    if (community.creator.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Community creator cannot leave. Transfer ownership or delete community.'
      });
    }

    community.removeMember(req.user.id);
    await community.save();

    res.status(200).json({
      success: true,
      message: 'Successfully left community'
    });
  } catch (error) {
    console.error('Leave community error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get community posts
// @route   GET /api/communities/:id/posts
// @access  Public
export const getCommunityPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { type, sort = 'newest' } = req.query;

    // Build query
    let query = { 
      community: req.params.id, 
      status: 'published' 
    };

    if (type) {
      query.type = type;
    }

    // Build sort
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'popular':
        sortOption = { voteScore: -1, replyCount: -1 };
        break;
      case 'trending':
        sortOption = { voteScore: -1, replyCount: -1, createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const posts = await Post.find(query)
      .populate('author', 'username profilePicture reputation')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    // Add user-specific data if authenticated
    if (req.user) {
      posts.forEach(post => {
        post.userVote = post.hasUserVoted(req.user.id);
        post.isBookmarked = post.isBookmarkedBy(req.user.id);
      });
    }

    const total = await Post.countDocuments(query);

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
    console.error('Get community posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get community members
// @route   GET /api/communities/:id/members
// @access  Public
export const getCommunityMembers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { role } = req.query;

    const community = await Community.findById(req.params.id)
      .populate({
        path: 'members.user',
        select: 'username profilePicture reputation createdAt'
      });

    if (!community) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    let members = community.members;

    // Filter by role if specified
    if (role) {
      members = members.filter(member => member.role === role);
    }

    // Sort members
    members.sort((a, b) => {
      // Sort by role first (admin, moderator, member)
      const roleOrder = { admin: 0, moderator: 1, member: 2 };
      if (roleOrder[a.role] !== roleOrder[b.role]) {
        return roleOrder[a.role] - roleOrder[b.role];
      }
      // Then by join date
      return new Date(a.joinedAt) - new Date(b.joinedAt);
    });

    // Paginate
    const total = members.length;
    const paginatedMembers = members.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      members: paginatedMembers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get community members error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
