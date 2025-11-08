import express from 'express';
import {
  getCommunities,
  getCommunity,
  createCommunity,
  updateCommunity,
  joinCommunity,
  leaveCommunity,
  getCommunityPosts,
  getCommunityMembers
} from '../controllers/community.controller.js';
import { protect, optionalAuth } from '../middleware/auth.middleware.js';
import { uploadMixed } from '../middleware/upload.middleware.js';
import {
  validateCommunityCreation,
  validateCommunityUpdate,
  validateMongoId,
  validatePagination
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, validatePagination, getCommunities);
router.get('/:id', optionalAuth, validateMongoId, getCommunity);
router.get('/:id/posts', optionalAuth, validateMongoId, validatePagination, getCommunityPosts);
router.get('/:id/members', optionalAuth, validateMongoId, validatePagination, getCommunityMembers);

// Protected routes
router.post('/', protect, uploadMixed([
  { name: 'banner', maxCount: 1 },
  { name: 'icon', maxCount: 1 }
]), validateCommunityCreation, createCommunity);
router.put('/:id', protect, uploadMixed([
  { name: 'banner', maxCount: 1 },
  { name: 'icon', maxCount: 1 }
]), validateCommunityUpdate, updateCommunity);
router.post('/:id/join', protect, validateMongoId, joinCommunity);
router.post('/:id/leave', protect, validateMongoId, leaveCommunity);

export default router;
