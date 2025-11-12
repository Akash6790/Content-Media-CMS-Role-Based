const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const {authMiddleware, authorize} = require('../middleware/auth');

const router = express.Router();

/**
 * Admin routes: requires authentication and admin role
 */

/**
 * @route GET /api/v1/admin/users
 * @desc Get all users (admin only)
 */
router.get('/users', authMiddleware, authorize('admin'), async (req,res)=>{
  const users = await User.find().select('-password');
  res.json(users);
});

/**
 * GET /api/v1/admin/posts
 * Admin can see all posts (same as public but useful for admin UI)
 */
router.get('/posts', authMiddleware, authorize('admin'), async (req,res)=>{
  const posts = await Post.find().populate('author','name username email');
  res.json(posts);
});

/**
 * DELETE /api/v1/admin/users/:id
 */
router.delete('/users/:id', authMiddleware, authorize('admin'), async (req,res)=>{
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({message:'Not found'});
  await Post.deleteMany({author: user._id});
  await user.remove();
  res.json({message:'User and their posts removed'});
});

/**
 * DELETE /api/v1/admin/posts/:id
 */
router.delete('/posts/:id', authMiddleware, authorize('admin'), async (req,res)=>{
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({message:'Not found'});
  await post.remove();
  res.json({message:'Post removed'});
});

module.exports = router;
