const mongoose = require("mongoose");

const { Schema } = mongoose;

// ========================================
// MCQ ANSWER SCHEMA
// ========================================

const mcqAnswerSchema = new Schema(
  {
    // Frozen examination question reference
    snapshotId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    // Selected option identifiers
    selectedOptionIds: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 100,
        },
      ],
      default: [],
    },

    // Last autosave timestamp
    savedAt: {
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
// CODING ANSWER SCHEMA
// ========================================

const codingAnswerSchema = new Schema(
  {
    // Frozen coding question reference
    snapshotId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    // Programming language
    language: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    // Autosaved student source code
    sourceCode: {
      type: String,
      default: "",
      maxlength: 100000,
    },

    // Existing judge submission reference
    submissionId: {
      type: Schema.Types.ObjectId,
      default: null,
    },

    // Last autosave timestamp
    savedAt: {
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
// QUESTION GRADING SCHEMA
// ========================================

const questionResultSchema = new Schema(
  {
    snapshotId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    kind: {
      type: String,
      enum: ["mcq", "code"],
      required: true,
    },

    maximumMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    obtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    gradingStatus: {
      type: String,
      enum: [
        "pending",
        "graded",
        "error",
      ],
      default: "pending",
      required: true,
    },

    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// FINAL SCORE SCHEMA
// ========================================

const scoreSchema = new Schema(
  {
    // Overall examination marks
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    obtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    // MCQ section
    mcqTotalMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    mcqObtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    mcqPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    // Coding section
    codingTotalMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    codingObtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    codingPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// MAIN CERTIFY ATTEMPT SCHEMA
// ========================================

const certifyAttemptSchema = new Schema(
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

    // Student enrollment reference
    enrollmentId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyEnrollment",
      required: true,
      immutable: true,
    },

    // Assessment reference
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyAssessment",
      required: true,
      immutable: true,
    },

    // Frozen assessment version
    assessmentVersion: {
      type: Number,
      required: true,
      min: 1,
      immutable: true,
      validate: Number.isSafeInteger,
    },

    // Student attempt number
    attemptNo: {
      type: Number,
      required: true,
      min: 1,
      immutable: true,
      validate: Number.isSafeInteger,
    },

    // ====================================
    // EXAMINATION STATUS
    // ====================================

    status: {
      type: String,
      enum: [
        "in_progress",
        "submitted",
        "grading",
        "passed",
        "failed",
        "expired",
        "cancelled",
      ],
      default: "in_progress",
      required: true,
    },

    // ====================================
    // SERVER-CONTROLLED TIMER
    // ====================================

    startedAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    expiresAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    // ====================================
    // STUDENT ANSWERS
    // ====================================

    mcqAnswers: {
      type: [mcqAnswerSchema],
      default: [],
      select: false,
    },

    codingAnswers: {
      type: [codingAnswerSchema],
      default: [],
      select: false,
    },

    // ====================================
    // CODING SUBMISSION REFERENCES
    // ====================================

    submissionRefs: {
      type: [
        {
          type: Schema.Types.ObjectId,
        },
      ],
      default: [],
      select: false,
    },

    // ====================================
    // AUTOSAVE INFORMATION
    // ====================================

    lastSavedAt: {
      type: Date,
      default: null,
    },

    // ====================================
    // SUBMISSION INFORMATION
    // ====================================

    submittedAt: {
      type: Date,
      default: null,
    },

    // ====================================
    // GRADING INFORMATION
    // ====================================

    gradingStartedAt: {
      type: Date,
      default: null,
    },

    gradedAt: {
      type: Date,
      default: null,
    },

    questionResults: {
      type: [questionResultSchema],
      default: [],
      select: false,
    },

    // ====================================
    // FINAL EXAMINATION SCORE
    // ====================================

    score: {
      type: scoreSchema,
      default: null,
    },

    // ====================================
    // CANCELLATION INFORMATION
    // ====================================

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
      select: false,
    },

    // ====================================
    // EXPIRATION INFORMATION
    // ====================================

    expiredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "certify_attempts",
    optimisticConcurrency: true,
  }
);

// ========================================
// ATTEMPT VALIDATION
// ========================================

certifyAttemptSchema.pre("validate", function () {
  // Validate examination duration
  if (
    this.startedAt &&
    this.expiresAt &&
    this.expiresAt <= this.startedAt
  ) {
    this.invalidate(
      "expiresAt",
      "Expiry time must be after examination start time."
    );
  }

  // Validate submission time
  if (
    this.submittedAt &&
    this.startedAt &&
    this.submittedAt < this.startedAt
  ) {
    this.invalidate(
      "submittedAt",
      "Submission cannot occur before examination start."
    );
  }

  // Reject late submission timestamps
  if (
    this.submittedAt &&
    this.expiresAt &&
    this.submittedAt >= this.expiresAt
  ) {
    this.invalidate(
      "submittedAt",
      "Submission must occur before examination expiry."
    );
  }

  // Submitted attempts require a submission timestamp
  const submittedStatuses = [
    "submitted",
    "grading",
    "passed",
    "failed",
  ];

  if (
    submittedStatuses.includes(this.status) &&
    !this.submittedAt
  ) {
    this.invalidate(
      "submittedAt",
      "Submission timestamp is required."
    );
  }

  // Grading requires a start timestamp
  if (
    this.status === "grading" &&
    !this.gradingStartedAt
  ) {
    this.invalidate(
      "gradingStartedAt",
      "Grading start timestamp is required."
    );
  }

  // Final results require score and grading time
  if (["passed", "failed"].includes(this.status)) {
    if (!this.score) {
      this.invalidate(
        "score",
        "Final examination score is required."
      );
    }

    if (!this.gradedAt) {
      this.invalidate(
        "gradedAt",
        "Grading completion timestamp is required."
      );
    }
  }

  // Expired attempt validation
  if (
    this.status === "expired" &&
    !this.expiredAt
  ) {
    this.invalidate(
      "expiredAt",
      "Expiration timestamp is required."
    );
  }

  if (
    this.expiredAt &&
    this.expiresAt &&
    this.expiredAt < this.expiresAt
  ) {
    this.invalidate(
      "expiredAt",
      "Attempt cannot expire before its deadline."
    );
  }

  // Cancelled attempt validation
  if (
    this.status === "cancelled" &&
    !this.cancelledAt
  ) {
    this.invalidate(
      "cancelledAt",
      "Cancellation timestamp is required."
    );
  }

  // Validate obtained marks
  if (this.score) {
    if (
      this.score.obtainedMarks >
      this.score.totalMarks
    ) {
      this.invalidate(
        "score.obtainedMarks",
        "Obtained marks cannot exceed total marks."
      );
    }

    if (
      this.score.mcqObtainedMarks >
      this.score.mcqTotalMarks
    ) {
      this.invalidate(
        "score.mcqObtainedMarks",
        "MCQ marks cannot exceed maximum MCQ marks."
      );
    }

    if (
      this.score.codingObtainedMarks >
      this.score.codingTotalMarks
    ) {
      this.invalidate(
        "score.codingObtainedMarks",
        "Coding marks cannot exceed maximum coding marks."
      );
    }
  }

  // Prevent duplicate question answers
  const answerIds = [
    ...(this.mcqAnswers || []),
    ...(this.codingAnswers || []),
  ].map((answer) => String(answer.snapshotId));

  if (new Set(answerIds).size !== answerIds.length) {
    this.invalidate(
      "mcqAnswers",
      "Duplicate question answers are not allowed."
    );
  }

  // Validate individual question marks
  for (const result of this.questionResults || []) {
    if (result.obtainedMarks > result.maximumMarks) {
      this.invalidate(
        "questionResults",
        "Question marks cannot exceed maximum marks."
      );

      break;
    }
  }
});

// ========================================
// DATABASE INDEXES
// ========================================

// Prevent duplicate attempt numbers
certifyAttemptSchema.index(
  {
    userId: 1,
    assessmentId: 1,
    attemptNo: 1,
  },
  {
    unique: true,
  }
);

// Prevent multiple simultaneous open attempts
certifyAttemptSchema.index(
  {
    userId: 1,
    assessmentId: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      status: {
        $in: [
          "in_progress",
          "submitted",
          "grading",
        ],
      },
    },

    name: "unique_open_certify_attempt",
  }
);

// Optimize student attempt history
certifyAttemptSchema.index({
  userId: 1,
  assessmentId: 1,
  createdAt: -1,
});

// Optimize student dashboard
certifyAttemptSchema.index({
  userId: 1,
  status: 1,
  createdAt: -1,
});

// Optimize assessment reporting
certifyAttemptSchema.index({
  assessmentId: 1,
  status: 1,
  createdAt: -1,
});

// Find examinations requiring expiration
certifyAttemptSchema.index({
  status: 1,
  expiresAt: 1,
});

// ========================================
// INSTANCE METHODS
// ========================================

// Check whether the deadline has been reached
certifyAttemptSchema.methods.hasExpired = function () {
  return Date.now() >= this.expiresAt.getTime();
};

// Check whether examination is active
certifyAttemptSchema.methods.isActive = function () {
  return (
    this.status === "in_progress" &&
    !this.hasExpired()
  );
};

// Check whether student can save answers
certifyAttemptSchema.methods.canSaveAnswers =
  function () {
    return this.isActive();
  };

// Check whether student can submit examination
certifyAttemptSchema.methods.canSubmit =
  function () {
    return this.isActive();
  };

// Get remaining examination time in milliseconds
certifyAttemptSchema.methods.getRemainingTimeMs =
  function () {
    if (this.status !== "in_progress") {
      return 0;
    }

    return Math.max(
      0,
      this.expiresAt.getTime() - Date.now()
    );
  };

// Get remaining examination time in seconds
certifyAttemptSchema.methods.getRemainingSeconds =
  function () {
    return Math.ceil(
      this.getRemainingTimeMs() / 1000
    );
  };

// Check whether examination is passed
certifyAttemptSchema.methods.isPassed = function () {
  return this.status === "passed";
};

// Check whether examination is failed
certifyAttemptSchema.methods.isFailed = function () {
  return this.status === "failed";
};

// Check whether grading is pending
certifyAttemptSchema.methods.isGradingPending =
  function () {
    return ["submitted", "grading"].includes(
      this.status
    );
  };

// Check whether attempt is in a terminal state
certifyAttemptSchema.methods.isTerminal =
  function () {
    return [
      "passed",
      "failed",
      "expired",
      "cancelled",
    ].includes(this.status);
  };

// ========================================
// REMOVE PRIVATE DATA FROM JSON
// ========================================

certifyAttemptSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.mcqAnswers;
    delete ret.codingAnswers;
    delete ret.questionResults;
    delete ret.submissionRefs;
    delete ret.cancellationReason;
    delete ret.__v;

    return ret;
  },
});

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
  mongoose.models.CertifyAttempt ||
  mongoose.model(
    "CertifyAttempt",
    certifyAttemptSchema
  );