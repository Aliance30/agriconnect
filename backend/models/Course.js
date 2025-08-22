const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['video', 'text', 'interactive', 'quiz'],
    required: true
  },
  videoUrl: String,
  duration: Number, // in minutes
  resources: [{
    title: String,
    url: String,
    type: String // pdf, image, link, etc.
  }],
  quiz: {
    questions: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String
    }],
    passingScore: {
      type: Number,
      default: 70
    }
  },
  order: {
    type: Number,
    required: true
  }
});

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  lessons: [lessonSchema],
  order: {
    type: Number,
    required: true
  },
  estimatedDuration: Number // in hours
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  shortDescription: String,
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'crop_management',
      'soil_health',
      'pest_control',
      'irrigation',
      'harvesting',
      'post_harvest',
      'marketing',
      'business_management',
      'sustainable_farming',
      'organic_farming',
      'technology',
      'climate_adaptation'
    ]
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  language: {
    type: String,
    default: 'fr'
  },
  thumbnail: String,
  modules: [moduleSchema],
  prerequisites: [String],
  learningObjectives: [String],
  tags: [String],
  pricing: {
    type: {
      type: String,
      enum: ['free', 'paid', 'premium'],
      default: 'free'
    },
    price: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'EUR'
    }
  },
  enrollment: {
    maxStudents: Number,
    currentStudents: {
      type: Number,
      default: 0
    },
    enrollmentStart: Date,
    enrollmentEnd: Date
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
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  totalDuration: Number, // in hours
  completionCertificate: {
    available: {
      type: Boolean,
      default: true
    },
    template: String,
    requirements: {
      minCompletionRate: {
        type: Number,
        default: 80
      },
      minQuizScore: {
        type: Number,
        default: 70
      }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate total duration before saving
courseSchema.pre('save', function(next) {
  let totalDuration = 0;
  this.modules.forEach(module => {
    if (module.estimatedDuration) {
      totalDuration += module.estimatedDuration;
    }
  });
  this.totalDuration = totalDuration;
  this.updatedAt = Date.now();
  next();
});

// Index for search functionality
courseSchema.index({
  title: 'text',
  description: 'text',
  shortDescription: 'text',
  tags: 'text'
});

module.exports = mongoose.model('Course', courseSchema);