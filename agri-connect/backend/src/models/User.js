const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const roles = ['producer', 'merchant', 'admin'];

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: roles, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    company: { type: String },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    passwordHash: { type: String, required: true },
    locality: { type: String },
    profileBio: { type: String },
    avatarUrl: { type: String },
    likesReceived: { type: Number, default: 0 },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual('grade').get(function () {
  const likes = this.likesReceived || 0;
  if (likes >= 100) return 'A+';
  if (likes >= 50) return 'A';
  if (likes >= 20) return 'B';
  if (likes >= 5) return 'C';
  return 'D';
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);

