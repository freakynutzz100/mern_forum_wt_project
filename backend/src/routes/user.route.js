import express from 'express';
import {
  getUserProfile,
  getMyProfile,
  updateProfile,
  uploadAvatar,
  getUserPosts,
  getUserReplies,
  searchUsers,
  deactivateAccount
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import { validateUserUpdate, validateMongoId, validatePagination, validateSearch } from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/search', validateSearch, searchUsers);
router.get('/:id', validateMongoId, getUserProfile);
router.get('/:id/posts', validateMongoId, validatePagination, getUserPosts);
router.get('/:id/replies', validateMongoId, validatePagination, getUserReplies);

// Protected routes
router.get('/me/profile', protect, getMyProfile);
router.put('/me', protect, validateUserUpdate, updateProfile);
router.post('/me/avatar', protect, uploadSingle('image'), uploadAvatar);
router.delete('/me', protect, deactivateAccount);

export default router;
