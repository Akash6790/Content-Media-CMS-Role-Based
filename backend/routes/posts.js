const express = require('express');
const {body, validationResult} = require('express-validator');
const Post = require('../models/Post');
const {authMiddleware} = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// setup multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = file.fieldname + '-' + Date.now() + ext;
    cb(null, name);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

/**
 * GET /posts
 */
router.get('/', async (req,res)=>{
  const posts = await Post.find().populate('author', 'name username email').populate('comments.user', 'name username');
  res.json(posts);
});

/**
 * POST /posts
 * multipart/form-data: fields title, body and optional file field 'image'
 */
router.post('/', authMiddleware, upload.single('image'), [
  body('title').notEmpty(),
  body('body').notEmpty()
], async (req,res)=>{
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const {title, body:content} = req.body;
  const postData = { title, body: content, author: req.user._id };

  if (req.file) {
    postData.image = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`
    };
  }

  const post = new Post(postData);
  await post.save();
  await post.populate('author', 'name username email');
  res.status(201).json(post);
});

/**
 * GET /posts/:id
 */
router.get('/:id', async (req,res)=>{
  const post = await Post.findById(req.params.id).populate('author','name username email').populate('comments.user','name username');
  if (!post) return res.status(404).json({message:'Not found'});
  res.json(post);
});

/**
 * PUT /posts/:id
 * Accepts multipart/form-data to allow replacing image
 */
router.put('/:id', authMiddleware, upload.single('image'), async (req,res)=>{
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({message:'Not found'});
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({message:'Forbidden'});
  }

  post.title = req.body.title || post.title;
  post.body = req.body.body || post.body;

  if (req.file) {
    // remove old file if exists
    if (post.image && post.image.filename) {
      const oldPath = path.join(__dirname, '..', 'uploads', post.image.filename);
      fs.unlink(oldPath, ()=>{});
    }
    post.image = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`
    };
  }

  await post.save();
  await post.populate('author','name username email');
  res.json(post);
});

/**
 * DELETE /posts/:id
 */
router.delete('/:id', authMiddleware, async (req,res)=>{
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({message:'Not found'});
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({message:'Forbidden'});
  }
  // delete file if exists
  if (post.image && post.image.filename) {
    const p = path.join(__dirname, '..', 'uploads', post.image.filename);
    fs.unlink(p, ()=>{});
  }
  await post.remove();
  res.json({message:'Deleted'});
});

/**
 * POST /posts/:id/like  (toggle like/unlike)
 */
router.post('/:id/like', authMiddleware, async (req,res)=>{
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({message:'Not found'});
  const uid = req.user._id;
  const idx = post.likes.findIndex(l => l.toString() === uid.toString());
  if (idx === -1) {
    post.likes.push(uid);
  } else {
    post.likes.splice(idx,1);
  }
  await post.save();
  res.json({likes: post.likes.length, liked: idx === -1});
});

/**
 * POST /posts/:id/comments
 */
router.post('/:id/comments', authMiddleware, [
  body('text').notEmpty()
], async (req,res)=>{
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({message:'Not found'});
  const comment = { user: req.user._id, text: req.body.text };
  post.comments.push(comment);
  await post.save();
  await post.populate('comments.user', 'name username');
  res.status(201).json(post.comments);
});

/**
 * DELETE /posts/:postId/comments/:commentId
 * owner of comment or admin can delete
 */
router.delete('/:postId/comments/:commentId', authMiddleware, async (req,res)=>{
  const post = await Post.findById(req.params.postId);
  if (!post) return res.status(404).json({message:'Not found'});
  const comment = post.comments.id(req.params.commentId);
  if (!comment) return res.status(404).json({message:'Comment not found'});
  if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({message:'Forbidden'});
  }
  comment.remove();
  await post.save();
  res.json({message:'Comment deleted'});
});

/**
 * GET /posts/:id/download  (download image)
 */
router.get('/:id/download', async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post || !post.image || !post.image.filename) return res.status(404).json({ message: 'File not found' });
  const filePath = path.join(__dirname, '..', 'uploads', post.image.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });
  res.download(filePath, post.image.originalname);
});

module.exports = router;
