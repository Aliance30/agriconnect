const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['cereals', 'vegetables', 'fruits', 'legumes', 'herbs', 'livestock', 'dairy', 'other']
  },
  subcategory: {
    type: String,
    required: true
  },
  producer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    url: String,
    publicId: String, // for Cloudinary
    alt: String
  }],
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true,
      enum: ['kg', 'ton', 'piece', 'liter', 'bag', 'box']
    },
    currency: {
      type: String,
      default: 'EUR'
    },
    negotiable: {
      type: Boolean,
      default: true
    }
  },
  availability: {
    quantity: {
      type: Number,
      required: true
    },
    harvestDate: Date,
    expiryDate: Date,
    availableFrom: Date,
    availableUntil: Date,
    minimumOrder: {
      type: Number,
      default: 1
    }
  },
  quality: {
    grade: {
      type: String,
      enum: ['A', 'B', 'C', 'Premium', 'Standard'],
      default: 'Standard'
    },
    organic: {
      type: Boolean,
      default: false
    },
    certifications: [String],
    freshness: {
      type: String,
      enum: ['fresh', 'processed', 'dried', 'frozen']
    }
  },
  location: {
    farmLocation: String,
    pickupLocation: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  shipping: {
    available: {
      type: Boolean,
      default: true
    },
    cost: Number,
    methods: [String], // ['pickup', 'delivery', 'shipping']
    deliveryRadius: Number // in km
  },
  specifications: {
    size: String,
    weight: String,
    color: String,
    variety: String,
    origin: String
  },
  ratings: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'expired', 'draft'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search functionality
productSchema.index({
  name: 'text',
  description: 'text',
  category: 'text',
  subcategory: 'text'
});

// Index for location-based queries
productSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Product', productSchema);