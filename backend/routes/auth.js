const express = require('express');
const {body, validationResult} = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

/**
 * @route POST /api/v1/auth/register
 * @desc Register user (role can be 'user' or 'admin')
 */
router.post('/register', [
  body('name').notEmpty(),
  body('username').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({min:6}),
  body('role').optional().isIn(['user','admin'])
], async (req,res)=>{
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const {name, username, email, password, age, role} = req.body;
  let existing = await User.findOne({$or:[{email},{username}]});
  if (existing) return res.status(400).json({message:'Email or username already taken'});
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(password, salt);
  const user = new User({name, username, email, password:hashed, age, role: role || 'user'});
  await user.save();
  res.status(201).json({message:'User created'});
});

/**
 * @route POST /api/v1/auth/login
 */
router.post('/login', [
  body('username').notEmpty(),
  body('password').notEmpty()
], async (req,res)=>{
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const {username, password} = req.body;
  const user = await User.findOne({username});
  if (!user) return res.status(400).json({message:'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({message:'Invalid credentials'});
  const token = jwt.sign({id:user._id, role:user.role}, process.env.JWT_SECRET || 'secret', {expiresIn: process.env.JWT_EXPIRES_IN || '7d'});
  res.json({token, user: {id:user._id, name:user.name, email:user.email, username:user.username, role:user.role, age:user.age}});
});

module.exports = router;
