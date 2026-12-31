const mongoose = require("mongoose");

const certifyTrackSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: false,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    thumbnail: {
      type: String,
      default: "",
    },

    version: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      validate: Number.isSafeInteger,
    },

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },

    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },

    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },

    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CertifyTrack",
      },
    ],

    lessonOrder: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CertifyLesson",
      },
    ],

    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CertifyAssessment",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    retiredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "certify_tracks",
    optimisticConcurrency: true,
  }
);
// Frontend course integration
certifyTrackSchema.add({
  frontendTrackId: {
    type: String,
    trim: true,
  },

  category: {
    type: String,
    enum: [
      "Skill Certification",
      "Role Certification",
    ],
    default: "Skill Certification",
  },

  badge: {
    type: String,
    trim: true,
    default: "CERT",
  },

  language: {
    type: String,
    trim: true,
    default: "",
  },

  learningMode: {
    type: String,
    enum: ["classic", "mixed"],
    default: "classic",
  },

  estimatedHours: {
    type: Number,
    min: 0,
    default: 0,
  },

  difficultyLabel: {
    type: String,
    default: "",
  },

  prerequisiteTexts: {
    type: [String],
    default: [],
  },
});
// Prevent duplicate track versions
certifyTrackSchema.index(
  { slug: 1, version: 1 },
  { unique: true }
);

// Optimize published track listing
certifyTrackSchema.index({
  status: 1,
  createdAt: -1,
});

// Optimize course-based lookup
certifyTrackSchema.index({
  courseId: 1,
});

module.exports =
  mongoose.models.CertifyTrack ||
  mongoose.model("CertifyTrack", certifyTrackSchema);