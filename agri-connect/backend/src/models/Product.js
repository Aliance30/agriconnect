const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    producer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    photoUrl: { type: String },
    date: { type: Date, default: Date.now },
    locality: { type: String, required: true },
    likes: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, locality: 1, createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);

