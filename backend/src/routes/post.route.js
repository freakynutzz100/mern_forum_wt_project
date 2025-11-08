import express from 'express';
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  votePost,
  bookmarkPost,
  getTrendingPosts
} from '../controllers/post.controller.js';
import { protect, optionalAuth } from '../middleware/auth.middleware.js';
import { uploadMultiple } from '../middleware/upload.middleware.js';
import {
  validatePostCreation,
  validatePostUpdate,
  validateMongoId,
  validatePagination
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, validatePagination, getPosts);
router.get('/trending', optionalAuth, getTrendingPosts);
router.get('/:id', optionalAuth, validateMongoId, getPost);

// Protected routes
router.post('/', protect, uploadMultiple('images', 5), validatePostCreation, createPost);
router.put('/:id', protect, uploadMultiple('images', 5), validatePostUpdate, updatePost);
router.delete('/:id', protect, validateMongoId, deletePost);
router.post('/:id/vote', protect, validateMongoId, votePost);
router.post('/:id/bookmark', protect, validateMongoId, bookmarkPost);

export default router;
