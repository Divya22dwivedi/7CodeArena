const mongoose = require("mongoose");

const { Schema } = mongoose;

// ========================================
// CERTIFY ENROLLMENT SCHEMA
// ========================================

const certifyEnrollmentSchema = new Schema(
  {
    // Student reference
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    // Certification track reference
    trackId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyTrack",
      required: true,
      immutable: true,
    },

    // Enrollment status
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
      required: true,
    },

    // Student enrollment date
    enrolledAt: {
      type: Date,
      default: Date.now,
      required: true,
      immutable: true,
    },

    // Track learning completion date
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "certify_enrollments",
    optimisticConcurrency: true,
  }
);

// ========================================
// ENROLLMENT VALIDATION
// ========================================

certifyEnrollmentSchema.pre("validate", function () {
  // Completed enrollment must have a completion date
  if (this.status === "completed" && !this.completedAt) {
    this.invalidate(
      "completedAt",
      "Completion date is required for completed enrollment."
    );
  }

  // Active enrollment cannot have a completion date
  if (this.status === "active" && this.completedAt) {
    this.invalidate(
      "completedAt",
      "Active enrollment cannot have a completion date."
    );
  }

  // Completion cannot occur before enrollment
  if (
    this.completedAt &&
    this.enrolledAt &&
    this.completedAt < this.enrolledAt
  ) {
    this.invalidate(
      "completedAt",
      "Completion date cannot be before enrollment date."
    );
  }
});

// ========================================
// DATABASE INDEXES
// ========================================

// Prevent duplicate enrollment in the same track
certifyEnrollmentSchema.index(
  {
    userId: 1,
    trackId: 1,
  },
  {
    unique: true,
  }
);

// Optimize student dashboard queries
certifyEnrollmentSchema.index({
  userId: 1,
  status: 1,
  enrolledAt: -1,
});

// Optimize admin enrollment reports
certifyEnrollmentSchema.index({
  trackId: 1,
  status: 1,
  enrolledAt: -1,
});

// ========================================
// INSTANCE METHODS
// ========================================

// Check whether enrollment is active
certifyEnrollmentSchema.methods.isActive = function () {
  return this.status === "active";
};

// Check whether learning is completed
certifyEnrollmentSchema.methods.isCompleted = function () {
  return this.status === "completed";
};

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
  mongoose.models.CertifyEnrollment ||
  mongoose.model(
    "CertifyEnrollment",
    certifyEnrollmentSchema
  );