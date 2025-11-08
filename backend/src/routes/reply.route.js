import express from 'express';
import {
  getPostReplies,
  getReply,
  createReply,
  updateReply,
  deleteReply,
  voteReply,
  acceptReply
} from '../controllers/reply.controller.js';
import { protect, optionalAuth } from '../middleware/auth.middleware.js';
import { uploadMultiple } from '../middleware/upload.middleware.js';
import {
  validateReplyCreation,
  validateReplyUpdate,
  validateMongoId,
  validatePagination
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/post/:postId', optionalAuth, validateMongoId, validatePagination, getPostReplies);
router.get('/:id', optionalAuth, validateMongoId, getReply);

// Protected routes
router.post('/', protect, uploadMultiple('images', 3), validateReplyCreation, createReply);
router.put('/:id', protect, uploadMultiple('images', 3), validateReplyUpdate, updateReply);
router.delete('/:id', protect, validateMongoId, deleteReply);
router.post('/:id/vote', protect, validateMongoId, voteReply);
router.post('/:id/accept', protect, validateMongoId, acceptReply);

export default router;
