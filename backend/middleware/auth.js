const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({message:'No token provided'});
  }
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(payload.id).select('-password');
    if (!user) return res.status(401).json({message:'User not found'});
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({message:'Invalid token'});
  }
};

const authorize = (roles=[]) => {
  if (typeof roles === 'string') roles = [roles];
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({message:'Not authenticated'});
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({message:'Forbidden - insufficient rights'});
    }
    next();
  }
}

module.exports = {authMiddleware, authorize};
