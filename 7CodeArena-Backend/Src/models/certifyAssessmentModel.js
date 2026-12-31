const mongoose = require("mongoose");

const { Schema } = mongoose;

// ========================================
// QUESTION SNAPSHOT REFERENCES
// ========================================

const questionSnapshotRefSchema = new Schema(
  {
    // Question type
    kind: {
      type: String,
      enum: ["mcq", "code"],
      required: true,
    },

    // Original MCQ or coding problem ID
    sourceQuestionId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    // Immutable question snapshot reference
    snapshotId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    // Frozen question version
    snapshotVersion: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    // Maximum marks for this question
    marks: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    // Question display order
    order: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// ASSESSMENT PASSING RULES
// ========================================

const passRuleSchema = new Schema(
  {
    // Minimum overall percentage
    minimumPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    // Optional minimum MCQ percentage
    minimumMcqPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    // Optional minimum coding percentage
    minimumCodingPercentage: {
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
// RETAKE POLICY
// ========================================

const retakePolicySchema = new Schema(
  {
    // Whether failed students can retry
    allowRetake: {
      type: Boolean,
      required: true,
    },

    // Maximum attempts including first attempt
    maxAttempts: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    // Waiting period before next attempt
    cooldownMinutes: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// MAIN CERTIFY ASSESSMENT SCHEMA
// ========================================

const certifyAssessmentSchema = new Schema(
  {
    // Certification track reference
    trackId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyTrack",
      required: true,
      immutable: true,
    },

    // Assessment title
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    // Assessment description
    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    // Examination instructions
    instructions: [
      {
        type: String,
        trim: true,
        maxlength: 1000,
      },
    ],

    // Assessment version
    version: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      immutable: true,
      validate: Number.isSafeInteger,
    },

    // Examination duration in minutes
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    // ====================================
    // PRIVATE QUESTION REFERENCES
    // ====================================

    questionSnapshotRefs: {
      type: [questionSnapshotRefSchema],
      default: [],
      select: false,
    },

    // ====================================
    // PASSING CRITERIA
    // ====================================

    passRule: {
      type: passRuleSchema,
      required: true,
    },

    // ====================================
    // RETAKE SETTINGS
    // ====================================

    retakePolicy: {
      type: retakePolicySchema,
      required: true,
    },

    // ====================================
    // PUBLICATION STATUS
    // ====================================

    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
      required: true,
    },

    // Assessment creator
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    // Publication timestamp
    publishedAt: {
      type: Date,
      default: null,
    },

    // Retirement timestamp
    retiredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "certify_assessments",
    optimisticConcurrency: true,
  }
);

// ========================================
// ASSESSMENT VALIDATION
// ========================================

certifyAssessmentSchema.pre("validate", function () {
  const policy = this.retakePolicy;

  // Validate retake policy
  if (policy) {
    if (
      policy.allowRetake === false &&
      policy.maxAttempts !== 1
    ) {
      this.invalidate(
        "retakePolicy.maxAttempts",
        "Maximum attempts must be 1 when retakes are disabled."
      );
    }

    if (
      policy.allowRetake === true &&
      policy.maxAttempts < 2
    ) {
      this.invalidate(
        "retakePolicy.maxAttempts",
        "At least 2 attempts are required when retakes are enabled."
      );
    }

    if (
      policy.allowRetake === false &&
      policy.cooldownMinutes !== 0
    ) {
      this.invalidate(
        "retakePolicy.cooldownMinutes",
        "Cooldown must be zero when retakes are disabled."
      );
    }
  }

  // Validate publication date
  if (
    this.status === "published" &&
    !this.publishedAt
  ) {
    this.invalidate(
      "publishedAt",
      "Publication date is required."
    );
  }

  // Validate retirement date
  if (
    this.status === "retired" &&
    !this.retiredAt
  ) {
    this.invalidate(
      "retiredAt",
      "Retirement date is required."
    );
  }

  // Validate snapshot references when loaded
  if (
    this.isNew ||
    this.isSelected("questionSnapshotRefs") ||
    this.isModified("questionSnapshotRefs")
  ) {
    const questions = this.questionSnapshotRefs || [];

    // Published assessments require questions
    if (
      this.status === "published" &&
      questions.length === 0
    ) {
      this.invalidate(
        "questionSnapshotRefs",
        "Published assessment must contain questions."
      );
    }

    // Prevent duplicate source questions
    const questionKeys = questions.map(
      (question) =>
        `${question.kind}:${question.sourceQuestionId}`
    );

    if (
      new Set(questionKeys).size !== questionKeys.length
    ) {
      this.invalidate(
        "questionSnapshotRefs",
        "Duplicate assessment questions are not allowed."
      );
    }

    // Prevent duplicate snapshot references
    const snapshotIds = questions.map(
      (question) => String(question.snapshotId)
    );

    if (
      new Set(snapshotIds).size !== snapshotIds.length
    ) {
      this.invalidate(
        "questionSnapshotRefs",
        "Duplicate question snapshots are not allowed."
      );
    }

    // Prevent duplicate question order
    const questionOrders = questions.map(
      (question) => question.order
    );

    if (
      new Set(questionOrders).size !==
      questionOrders.length
    ) {
      this.invalidate(
        "questionSnapshotRefs",
        "Question order must be unique."
      );
    }

    // Validate section-specific passing rules
    if (this.status === "published" && this.passRule) {
      const hasMcq = questions.some(
        (question) => question.kind === "mcq"
      );

      const hasCode = questions.some(
        (question) => question.kind === "code"
      );

      if (
        this.passRule.minimumMcqPercentage != null &&
        !hasMcq
      ) {
        this.invalidate(
          "passRule.minimumMcqPercentage",
          "MCQ passing criteria require MCQ questions."
        );
      }

      if (
        this.passRule.minimumCodingPercentage != null &&
        !hasCode
      ) {
        this.invalidate(
          "passRule.minimumCodingPercentage",
          "Coding passing criteria require coding questions."
        );
      }
    }
  }
});

// ========================================
// DATABASE INDEXES
// ========================================

// Prevent duplicate assessment versions
certifyAssessmentSchema.index(
  {
    trackId: 1,
    version: 1,
  },
  {
    unique: true,
  }
);

// Optimize assessment lookup
certifyAssessmentSchema.index({
  trackId: 1,
  status: 1,
});

// Optimize admin assessment listing
certifyAssessmentSchema.index({
  status: 1,
  createdAt: -1,
});

// ========================================
// INSTANCE METHODS
// ========================================

// Check whether assessment is published
certifyAssessmentSchema.methods.isPublished =
  function () {
    return this.status === "published";
  };

// Check whether assessment is retired
certifyAssessmentSchema.methods.isRetired =
  function () {
    return this.status === "retired";
  };

// Check whether retakes are permitted
certifyAssessmentSchema.methods.allowsRetake =
  function () {
    return this.retakePolicy?.allowRetake === true;
  };

// Convert examination duration to milliseconds
certifyAssessmentSchema.methods.getDurationMs =
  function () {
    return this.durationMinutes * 60 * 1000;
  };

// Require private questions for internal calculations
certifyAssessmentSchema.methods.getPrivateQuestions =
  function () {
    if (!Array.isArray(this.questionSnapshotRefs)) {
      throw new Error(
        "Question snapshots must be explicitly loaded."
      );
    }

    return this.questionSnapshotRefs;
  };

// Calculate total examination marks
certifyAssessmentSchema.methods.getTotalMarks =
  function () {
    return this.getPrivateQuestions().reduce(
      (total, question) => total + question.marks,
      0
    );
  };

// Calculate total number of questions
certifyAssessmentSchema.methods.getQuestionCount =
  function () {
    return this.getPrivateQuestions().length;
  };

// Calculate total MCQs
certifyAssessmentSchema.methods.getMcqCount =
  function () {
    return this.getPrivateQuestions().filter(
      (question) => question.kind === "mcq"
    ).length;
  };

// Calculate total coding questions
certifyAssessmentSchema.methods.getCodingCount =
  function () {
    return this.getPrivateQuestions().filter(
      (question) => question.kind === "code"
    ).length;
  };

// ========================================
// REMOVE PRIVATE REFERENCES FROM JSON
// ========================================

certifyAssessmentSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.questionSnapshotRefs;
    delete ret.__v;

    return ret;
  },
});

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
  mongoose.models.CertifyAssessment ||
  mongoose.model(
    "CertifyAssessment",
    certifyAssessmentSchema
  );