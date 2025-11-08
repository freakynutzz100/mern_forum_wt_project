import Post from '../models/post.model.js';
import Reply from '../models/reply.model.js';
import Community from '../models/community.model.js';
import User from '../models/user.model.js';
import cloudinary from '../config/cloudinary.config.js';

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { community, type, sort = 'newest', search } = req.query;

    // Build query
    let query = { status: 'published' };

    if (community) {
      query.community = community;
    }

    if (type) {
      query.type = type;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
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
        sortOption = { voteScore: -1, replyCount: -1 };
        break;
      case 'trending':
        // Trending: recent posts with high engagement
        sortOption = { 
          voteScore: -1, 
          replyCount: -1,
          createdAt: -1 
        };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const posts = await Post.find(query)
      .populate('author', 'username profilePicture reputation')
      .populate('community', 'name displayName')
      .populate('lastReplyBy', 'username profilePicture')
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
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
export const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username profilePicture reputation badges')
      .populate('community', 'name displayName')
      .populate('lastReplyBy', 'username profilePicture')
      .populate('acceptedReply');

    if (!post || post.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Add user-specific data if authenticated
    if (req.user) {
      post.userVote = post.hasUserVoted(req.user.id);
      post.isBookmarked = post.isBookmarkedBy(req.user.id);
    }

    res.status(200).json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { title, content, community, isAnonymous } = req.body;

    // Check if community exists and user is member
    const communityDoc = await Community.findById(community);
    if (!communityDoc) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      });
    }

    if (!communityDoc.isMember(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You must be a member of this community to post'
      });
    }

    // Check community settings
    if (!communityDoc.settings.allowPosts) {
      return res.status(403).json({
        success: false,
        message: 'This community does not allow posts'
      });
    }

    // Prepare post data
    const postData = {
      title,
      content,
      author: req.user.id,
      community,
      isAnonymous: isAnonymous || false
    };

    // Handle images if uploaded
    if (req.files && req.files.images) {
      postData.images = req.files.images.map(file => ({
        url: file.path,
        publicId: file.filename
      }));
    }

    const post = await Post.create(postData);

    // Update community post count
    communityDoc.postCount += 1;
    await communityDoc.save();

    // Populate the created post
    await post.populate([
      { path: 'author', select: 'username profilePicture reputation' },
      { path: 'community', select: 'name displayName' }
    ]);

    res.status(201).json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during post creation'
    });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post or is moderator
    const community = await Community.findById(post.community);
    const isOwner = post.author.toString() === req.user.id;
    const isModerator = community && community.isModerator(req.user.id);

    if (!isOwner && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }

    // Update fields
    const fieldsToUpdate = {
      title: req.body.title,
      content: req.body.content,
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    // Handle new images if uploaded
    if (req.files && req.files.images) {
      // Delete old images
      if (post.images.length > 0) {
        const publicIds = post.images.map(img => img.publicId);
        try {
          await cloudinary.api.delete_resources(publicIds);
        } catch (error) {
          console.error('Error deleting old images:', error);
        }
      }

      fieldsToUpdate.images = req.files.images.map(file => ({
        url: file.path,
        publicId: file.filename
      }));
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    ).populate([
      { path: 'author', select: 'username profilePicture reputation' },
      { path: 'community', select: 'name displayName' }
    ]);

    res.status(200).json({
      success: true,
      post: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during post update'
    });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post or is moderator
    const community = await Community.findById(post.community);
    const isOwner = post.author.toString() === req.user.id;
    const isModerator = community && community.isModerator(req.user.id);

    if (!isOwner && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    // Delete images from Cloudinary
    if (post.images.length > 0) {
      const publicIds = post.images.map(img => img.publicId);
      try {
        await cloudinary.api.delete_resources(publicIds);
      } catch (error) {
        console.error('Error deleting images:', error);
      }
    }

    // Soft delete - change status to deleted
    post.status = 'deleted';
    await post.save();

    // Update community post count
    if (community) {
      community.postCount = Math.max(0, community.postCount - 1);
      await community.save();
    }

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during post deletion'
    });
  }
};

// @desc    Vote on post
// @route   POST /api/posts/:id/vote
// @access  Private
export const votePost = async (req, res) => {
  try {
    const { voteType } = req.body; // 'upvote', 'downvote', or 'remove'
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    if (post.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Cannot vote on this post'
      });
    }

    // Handle vote
    if (voteType === 'remove') {
      post.removeVote(req.user.id);
    } else if (voteType === 'upvote' || voteType === 'downvote') {
      post.addVote(req.user.id, voteType);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid vote type'
      });
    }

    await post.save();

    res.status(200).json({
      success: true,
      voteScore: post.voteScore,
      userVote: post.hasUserVoted(req.user.id)
    });
  } catch (error) {
    console.error('Vote post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during voting'
    });
  }
};

// @desc    Bookmark post
// @route   POST /api/posts/:id/bookmark
// @access  Private
export const bookmarkPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const isBookmarked = post.toggleBookmark(req.user.id);
    await post.save();

    res.status(200).json({
      success: true,
      isBookmarked
    });
  } catch (error) {
    console.error('Bookmark post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bookmarking'
    });
  }
};

// @desc    Get trending posts
// @route   GET /api/posts/trending
// @access  Public
export const getTrendingPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const timeFrame = req.query.timeframe || 'week'; // day, week, month

    let dateFilter = new Date();
    switch (timeFrame) {
      case 'day':
        dateFilter.setDate(dateFilter.getDate() - 1);
        break;
      case 'week':
        dateFilter.setDate(dateFilter.getDate() - 7);
        break;
      case 'month':
        dateFilter.setMonth(dateFilter.getMonth() - 1);
        break;
    }

    const posts = await Post.find({
      status: 'published',
      createdAt: { $gte: dateFilter }
    })
    .populate('author', 'username profilePicture reputation')
    .populate('community', 'name displayName')
    .sort({ voteScore: -1, replyCount: -1 })
    .limit(limit);

    res.status(200).json({
      success: true,
      posts
    });
  } catch (error) {
    console.error('Get trending posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
