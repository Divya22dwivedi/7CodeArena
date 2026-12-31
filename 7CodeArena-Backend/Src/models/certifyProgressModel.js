const mongoose = require("mongoose");

const { Schema } = mongoose;

// ========================================
// PASSED PRACTICE REFERENCES
// ========================================

const practicePassedRefSchema = new Schema(
  {
    // Practice question type
    kind: {
      type: String,
      enum: ["mcq", "code"],
      required: true,
    },

    // Existing MCQ or coding problem ID
    itemId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    // Successful practice completion time
    passedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// CERTIFY PROGRESS SCHEMA
// ========================================

const certifyProgressSchema = new Schema(
  {
    // Student enrollment reference
    enrollmentId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyEnrollment",
      required: true,
      immutable: true,
    },

    // Lesson reference
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyLesson",
      required: true,
      immutable: true,
    },

    // ====================================
    // LEARN PROGRESS
    // ====================================

    readAt: {
      type: Date,
      default: null,
    },

    // ====================================
    // VISUALIZATION PROGRESS
    // ====================================

    visualizedAt: {
      type: Date,
      default: null,
    },

    // ====================================
    // PRACTICE PROGRESS
    // ====================================

    practicePassedRefs: {
      type: [practicePassedRefSchema],
      default: [],
    },

    // ====================================
    // LESSON COMPLETION
    // ====================================

    completedAt: {
      type: Date,
      default: null,
    },

    // ====================================
    // LAST ACTIVITY
    // ====================================

    lastVisitedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    // Resume learning from previous tab
    lastActiveTab: {
      type: String,
      enum: ["learn", "visualize", "practice"],
      default: "learn",
    },
  },
  {
    timestamps: true,
    collection: "certify_progress",
    optimisticConcurrency: true,
  }
);

// ========================================
// PROGRESS VALIDATION
// ========================================

certifyProgressSchema.pre("validate", function () {
  // Prevent duplicate passed practice items
  const practiceKeys = (
    this.practicePassedRefs || []
  ).map((item) => {
    return `${item.kind}:${item.itemId}`;
  });

  if (new Set(practiceKeys).size !== practiceKeys.length) {
    this.invalidate(
      "practicePassedRefs",
      "Duplicate passed practice items are not allowed."
    );
  }
});

// ========================================
// DATABASE INDEXES
// ========================================

// One progress document per enrollment and lesson
certifyProgressSchema.index(
  {
    enrollmentId: 1,
    lessonId: 1,
  },
  {
    unique: true,
  }
);

// Optimize completed lesson queries
certifyProgressSchema.index({
  enrollmentId: 1,
  completedAt: 1,
});

// Optimize resume learning queries
certifyProgressSchema.index({
  enrollmentId: 1,
  lastVisitedAt: -1,
});

// ========================================
// INSTANCE METHODS
// ========================================

// Check reading completion
certifyProgressSchema.methods.isRead = function () {
  return Boolean(this.readAt);
};

// Check visualization completion
certifyProgressSchema.methods.isVisualized = function () {
  return Boolean(this.visualizedAt);
};

// Check lesson completion
certifyProgressSchema.methods.isCompleted = function () {
  return Boolean(this.completedAt);
};

// Get total passed practice items
certifyProgressSchema.methods.getPassedPracticeCount =
  function () {
    return this.practicePassedRefs.length;
  };

// Get total passed MCQs
certifyProgressSchema.methods.getPassedMcqCount =
  function () {
    return this.practicePassedRefs.filter(
      (item) => item.kind === "mcq"
    ).length;
  };

// Get total passed coding problems
certifyProgressSchema.methods.getPassedCodeCount =
  function () {
    return this.practicePassedRefs.filter(
      (item) => item.kind === "code"
    ).length;
  };

// Check whether a specific practice item is passed
certifyProgressSchema.methods.hasPassedPractice =
  function (kind, itemId) {
    return this.practicePassedRefs.some(
      (item) =>
        item.kind === kind &&
        String(item.itemId) === String(itemId)
    );
  };

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
  mongoose.models.CertifyProgress ||
  mongoose.model(
    "CertifyProgress",
    certifyProgressSchema
  );