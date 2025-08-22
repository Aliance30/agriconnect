const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  timeSpent: {
    type: Number,
    default: 0
  }, // in minutes
  quizAttempts: [{
    score: Number,
    answers: [Number],
    attemptedAt: {
      type: Date,
      default: Date.now
    }
  }],
  bestQuizScore: {
    type: Number,
    default: 0
  }
});

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped', 'suspended'],
    default: 'active'
  },
  progress: [progressSchema],
  completionRate: {
    type: Number,
    default: 0
  },
  overallScore: {
    type: Number,
    default: 0
  },
  totalTimeSpent: {
    type: Number,
    default: 0
  }, // in minutes
  lastAccessedAt: Date,
  completedAt: Date,
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateIssuedAt: Date,
  certificateId: String,
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    ratedAt: Date
  },
  notes: [{
    lessonId: mongoose.Schema.Types.ObjectId,
    note: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  bookmarks: [{
    lessonId: mongoose.Schema.Types.ObjectId,
    timestamp: Number, // for video bookmarks
    note: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
});

// Calculate completion rate before saving
enrollmentSchema.pre('save', function(next) {
  if (this.progress && this.progress.length > 0) {
    const completedLessons = this.progress.filter(p => p.completed).length;
    this.completionRate = Math.round((completedLessons / this.progress.length) * 100);
    
    // Calculate total time spent
    this.totalTimeSpent = this.progress.reduce((total, p) => total + (p.timeSpent || 0), 0);
    
    // Calculate overall score
    const quizScores = this.progress
      .filter(p => p.bestQuizScore > 0)
      .map(p => p.bestQuizScore);
    
    if (quizScores.length > 0) {
      this.overallScore = Math.round(
        quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length
      );
    }
    
    // Check if course is completed
    if (this.completionRate === 100 && this.status === 'active') {
      this.status = 'completed';
      this.completedAt = new Date();
    }
  }
  
  next();
});

// Compound index for efficient queries
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1, status: 1 });
enrollmentSchema.index({ student: 1, status: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);