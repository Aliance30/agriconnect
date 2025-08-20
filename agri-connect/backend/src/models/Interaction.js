const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    commentText: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interaction', interactionSchema);

