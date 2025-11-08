import Reply from '../models/reply.model.js';
import Post from '../models/post.model.js';
import User from '../models/user.model.js';
import Community from '../models/community.model.js';
import cloudinary from '../config/cloudinary.config.js';

// @desc    Get replies for a post
// @route   GET /api/replies/post/:postId
// @access  Public
export const getPostReplies = async (req, res) => {
  try {
    const { postId } = req.params;
    const { sort = 'newest', page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Build sort option
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: 1 };
        break;
      case 'oldest':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
        sortOption = { voteScore: -1, createdAt: 1 };
        break;
      default:
        sortOption = { createdAt: 1 };
    }

    // Get top-level replies (no parent)
    const replies = await Reply.find({
      post: postId,
      parentReply: null,
      status: 'published'
    })
    .populate('author', 'username profilePicture reputation')
    .populate('mentions', 'username')
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

    // Get nested replies for each top-level reply
    for (let reply of replies) {
      reply.replies = await Reply.getRepliesTree(postId, reply._id);
    }

    // Add user-specific data if authenticated
    if (req.user) {
      const addUserData = (replyList) => {
        replyList.forEach(reply => {
          reply.userVote = reply.hasUserVoted(req.user.id);
          if (reply.replies && reply.replies.length > 0) {
            addUserData(reply.replies);
          }
        });
      };
      addUserData(replies);
    }

    const total = await Reply.countDocuments({
      post: postId,
      parentReply: null,
      status: 'published'
    });

    res.status(200).json({
      success: true,
      replies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get post replies error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single reply
// @route   GET /api/replies/:id
// @access  Public
export const getReply = async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id)
      .populate('author', 'username profilePicture reputation')
      .populate('post', 'title')
      .populate('parentReply')
      .populate('mentions', 'username');

    if (!reply || reply.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    // Add user-specific data if authenticated
    if (req.user) {
      reply.userVote = reply.hasUserVoted(req.user.id);
    }

    res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    console.error('Get reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new reply
// @route   POST /api/replies
// @access  Private
export const createReply = async (req, res) => {
  try {
    const { content, post, parentReply, isAnonymous } = req.body;

    // Check if post exists
    const postDoc = await Post.findById(post);
    if (!postDoc) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    if (postDoc.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reply to this post'
      });
    }

    // Check if post is locked
    if (postDoc.isLocked) {
      return res.status(400).json({
        success: false,
        message: 'This post is locked and cannot be replied to'
      });
    }

    // Check if parent reply exists (for nested replies)
    if (parentReply) {
      const parentReplyDoc = await Reply.findById(parentReply);
      if (!parentReplyDoc || parentReplyDoc.status !== 'published') {
        return res.status(404).json({
          success: false,
          message: 'Parent reply not found'
        });
      }
    }

    // Check community settings
    const community = await Community.findById(postDoc.community);
    if (community && !community.settings.allowReplies) {
      return res.status(403).json({
        success: false,
        message: 'This community does not allow replies'
      });
    }

    // Extract mentions from content
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      const username = match[1];
      const user = await User.findOne({ username });
      if (user) {
        mentions.push(user._id);
      }
    }

    // Prepare reply data
    const replyData = {
      content,
      author: req.user.id,
      post,
      parentReply: parentReply || null,
      mentions,
      isAnonymous: isAnonymous || false
    };

    // Handle images if uploaded
    if (req.files && req.files.images) {
      replyData.images = req.files.images.map(file => ({
        url: file.path,
        publicId: file.filename
      }));
    }

    const reply = await Reply.create(replyData);

    // Update post reply count and last reply info
    postDoc.replyCount += 1;
    postDoc.lastReplyAt = new Date();
    postDoc.lastReplyBy = req.user.id;
    await postDoc.save();

    // Update parent reply count if it's a nested reply
    if (parentReply) {
      const parentReplyDoc = await Reply.findById(parentReply);
      parentReplyDoc.replyCount += 1;
      parentReplyDoc.lastReplyAt = new Date();
      await parentReplyDoc.save();
    }

    // Populate the created reply
    await reply.populate([
      { path: 'author', select: 'username profilePicture reputation' },
      { path: 'mentions', select: 'username' }
    ]);

    res.status(201).json({
      success: true,
      reply
    });
  } catch (error) {
    console.error('Create reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during reply creation'
    });
  }
};

// @desc    Update reply
// @route   PUT /api/replies/:id
// @access  Private
export const updateReply = async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id);

    if (!reply) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    // Check if user owns the reply
    if (reply.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this reply'
      });
    }

    // Extract mentions from content
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(req.body.content)) !== null) {
      const username = match[1];
      const user = await User.findOne({ username });
      if (user) {
        mentions.push(user._id);
      }
    }

    // Update fields
    const fieldsToUpdate = {
      content: req.body.content,
      mentions
    };

    // Handle new images if uploaded
    if (req.files && req.files.images) {
      // Delete old images
      if (reply.images.length > 0) {
        const publicIds = reply.images.map(img => img.publicId);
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

    const updatedReply = await Reply.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    ).populate([
      { path: 'author', select: 'username profilePicture reputation' },
      { path: 'mentions', select: 'username' }
    ]);

    res.status(200).json({
      success: true,
      reply: updatedReply
    });
  } catch (error) {
    console.error('Update reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during reply update'
    });
  }
};

// @desc    Delete reply
// @route   DELETE /api/replies/:id
// @access  Private
export const deleteReply = async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id);

    if (!reply) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    // Check if user owns the reply or is moderator
    const post = await Post.findById(reply.post);
    const community = await Community.findById(post.community);
    const isOwner = reply.author.toString() === req.user.id;
    const isModerator = community && community.isModerator(req.user.id);

    if (!isOwner && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this reply'
      });
    }

    // Delete images from Cloudinary
    if (reply.images.length > 0) {
      const publicIds = reply.images.map(img => img.publicId);
      try {
        await cloudinary.api.delete_resources(publicIds);
      } catch (error) {
        console.error('Error deleting images:', error);
      }
    }

    // Soft delete - change status to deleted
    reply.status = 'deleted';
    await reply.save();

    // Update post reply count
    if (post) {
      post.replyCount = Math.max(0, post.replyCount - 1);
      await post.save();
    }

    // Update parent reply count if it's a nested reply
    if (reply.parentReply) {
      const parentReply = await Reply.findById(reply.parentReply);
      if (parentReply) {
        parentReply.replyCount = Math.max(0, parentReply.replyCount - 1);
        await parentReply.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Reply deleted successfully'
    });
  } catch (error) {
    console.error('Delete reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during reply deletion'
    });
  }
};

// @desc    Vote on reply
// @route   POST /api/replies/:id/vote
// @access  Private
export const voteReply = async (req, res) => {
  try {
    const { voteType } = req.body; // 'upvote', 'downvote', or 'remove'
    const reply = await Reply.findById(req.params.id);

    if (!reply) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    if (reply.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Cannot vote on this reply'
      });
    }

    // Handle vote
    if (voteType === 'remove') {
      reply.removeVote(req.user.id);
    } else if (voteType === 'upvote' || voteType === 'downvote') {
      reply.addVote(req.user.id, voteType);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid vote type'
      });
    }

    await reply.save();

    res.status(200).json({
      success: true,
      voteScore: reply.voteScore,
      userVote: reply.hasUserVoted(req.user.id)
    });
  } catch (error) {
    console.error('Vote reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during voting'
    });
  }
};

// @desc    Accept reply (for question posts)
// @route   POST /api/replies/:id/accept
// @access  Private
export const acceptReply = async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id);

    if (!reply) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    // Check if user owns the post
    const post = await Post.findById(reply.post);
    if (!post || post.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the post author can accept replies'
      });
    }

    // Check if post is a question
    if (post.type !== 'question') {
      return res.status(400).json({
        success: false,
        message: 'Only question posts can have accepted replies'
      });
    }

    // Unaccept any previously accepted reply
    if (post.acceptedReply) {
      const previousAccepted = await Reply.findById(post.acceptedReply);
      if (previousAccepted) {
        previousAccepted.unaccept();
        await previousAccepted.save();
      }
    }

    // Accept this reply
    reply.accept();
    await reply.save();

    // Update post with accepted reply
    post.acceptedReply = reply._id;
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Reply accepted successfully'
    });
  } catch (error) {
    console.error('Accept reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
