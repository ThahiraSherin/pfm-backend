const mongoose = require("mongoose");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

//create a schema for user
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide your name '],
        trim: true,
        maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide your Password'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide your Password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // this will not return the password when fetching user data
    },
    currency: {
        type: String,
        required: [true, 'Please provide your currency'],
        default: 'INR',
    },
   
    emailVerified: {
        type: Boolean,
        default: false
    },
    lastLogin: Date,
    emailVerificationToken: String, 
    passwordResetToken: String,
    passwordResetExpires: Date,

}, {timestamps: true});

//Encrypt the password before saving 
userSchema.pre("save", async function(next){
  if (!this.isModified("password")) 
    return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();

      //hash the password using bcrypt
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

   //call next to continue
  next();
});


//Match password
userSchema.methods.matchPassword =  async function (entered) {
  return bcrypt.compare(entered, this.password);
};

userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

//create a model and export it
module.exports = mongoose.model('User', userSchema, 'users');