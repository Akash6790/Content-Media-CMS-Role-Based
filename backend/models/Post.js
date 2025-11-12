const mongoose = require('mongoose');

/**
 * @openapi
 * components:
 *  schemas:
 *    Post:
 *      type: object
 *      properties:
 *        title:
 *          type: string
 *        body:
 *          type: string
 *        author:
 *          type: string
 */
const CommentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const PostSchema = new mongoose.Schema({
  title: {type:String, required:true},
  body: {type:String, required:true},
  author: {type: mongoose.Schema.Types.ObjectId, ref:'User', required:true},
  image: {
    filename: String,
    originalname: String,
    mimetype: String,
    size: Number,
    url: String
  },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [CommentSchema],
  createdAt: {type:Date, default: Date.now}
});

module.exports = mongoose.model('Post', PostSchema);
