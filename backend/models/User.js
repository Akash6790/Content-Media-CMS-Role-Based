const mongoose = require('mongoose');

/**
 * @openapi
 * components:
 *  schemas:
 *    User:
 *      type: object
 *      properties:
 *        name:
 *          type: string
 *        username:
 *          type: string
 *        email:
 *          type: string
 *        age:
 *          type: integer
 *        role:
 *          type: string
 */
const UserSchema = new mongoose.Schema({
  name: {type:String, required:true},
  username: {type:String, required:true, unique:true},
  email: {type:String, required:true, unique:true},
  password: {type:String, required:true},
  age: {type:Number},
  role: {type:String, enum:['user','admin'], default:'user'},
  createdAt: {type:Date, default: Date.now}
});

module.exports = mongoose.model('User', UserSchema);
