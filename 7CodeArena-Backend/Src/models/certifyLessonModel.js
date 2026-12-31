const mongoose = require("mongoose");

const { Schema } = mongoose;

// ========================================
// LEARN SECTION
// ========================================

const contentBlockSchema = new Schema(
  {
    type: {
      type: String,
      enum: [
        "heading",
        "paragraph",
        "code",
        "image",
        "example",
        "note",
        "warning",
        "output",
      ],
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    content: {
      type: String,
      required: true,
      maxlength: 50000,
    },

    language: {
      type: String,
      trim: true,
      default: "",
    },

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
// VISUALIZATION STEPS
// ========================================

const visualizationStepSchema = new Schema(
  {
    stepNumber: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    title: {
      type: String,
      trim: true,
      required: true,
    },

    explanation: {
      type: String,
      required: true,
      maxlength: 5000,
    },

    highlightedLines: [
      {
        type: Number,
        min: 1,
        validate: Number.isSafeInteger,
      },
    ],

    output: {
      type: String,
      default: "",
    },

    variables: [
      {
        _id: false,

        name: {
          type: String,
          required: true,
        },

        value: {
          type: String,
          required: true,
        },

        dataType: {
          type: String,
          default: "",
        },
      },
    ],
  },
  {
    _id: false,
  }
);

// ========================================
// VISUALIZATION CONFIGURATION
// ========================================

const visualizationSchema = new Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },

    type: {
      type: String,
      enum: [
        "none",
        "code-execution",
        "flowchart",
        "memory",
        "diagram",
        "animation",
        "algorithm",
      ],
      default: "none",
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    sourceCode: {
      type: String,
      maxlength: 50000,
      default: "",
    },

    steps: {
      type: [visualizationStepSchema],
      default: [],
    },
  },
  {
    _id: false,
  }
);

// ========================================
// PRACTICE REFERENCES
// ========================================

const practiceRefSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ["mcq", "code"],
      required: true,
    },

    itemId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    order: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    isRequired: {
      type: Boolean,
      default: true,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// LESSON COMPLETION RULES
// ========================================

const completionRuleSchema = new Schema(
  {
    requireRead: {
      type: Boolean,
      default: true,
    },

    requireVisualization: {
      type: Boolean,
      default: false,
    },

    requirePractice: {
      type: Boolean,
      default: false,
    },

    minimumPracticePercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// MAIN CERTIFY LESSON MODEL
// ========================================

const certifyLessonSchema = new Schema(
  {
    trackId: {
      type: Schema.Types.ObjectId,
      ref: "CertifyTrack",
      required: true,
      immutable: true,
    },

    moduleKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
    },

    moduleTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    slug: {
      type: String,
      required: true,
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

    order: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    estimatedMinutes: {
      type: Number,
      min: 1,
      validate: Number.isSafeInteger,
    },

    learningObjectives: [
      {
        type: String,
        trim: true,
        maxlength: 500,
      },
    ],

    // LEARN
    content: {
      type: [contentBlockSchema],
      default: [],
    },

    // OPTIONAL EXISTING COURSE LESSON
    courseLessonRef: {
      type: Schema.Types.ObjectId,
      default: null,
    },

    // VISUALIZE
    visualizationSpec: {
      type: visualizationSchema,
      default: () => ({}),
    },

    // PRACTICE
    practiceRefs: {
      type: [practiceRefSchema],
      default: [],
    },

    // COMPLETION CONDITIONS
    completionRule: {
      type: completionRuleSchema,
      default: () => ({}),
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "certify_lessons",
    optimisticConcurrency: true,
  }
);

// ========================================
// LESSON VALIDATION
// ========================================

certifyLessonSchema.pre("validate", function () {
  const rule = this.completionRule;
  const visual = this.visualizationSpec;

  // Required visualization must be enabled
  if (rule?.requireVisualization && !visual?.enabled) {
    this.invalidate(
      "visualizationSpec",
      "Visualization must be enabled for this completion rule."
    );
  }

  // Enabled visualization must have a valid type
  if (visual?.enabled && visual.type === "none") {
    this.invalidate(
      "visualizationSpec.type",
      "Select a visualization type."
    );
  }

  // Required practice must contain questions
  if (
    rule?.requirePractice &&
    !this.practiceRefs?.length
  ) {
    this.invalidate(
      "practiceRefs",
      "At least one practice item is required."
    );
  }

  // Prevent duplicate practice references
  const practiceKeys = (this.practiceRefs || []).map(
    (item) => `${item.kind}:${item.itemId}`
  );

  if (new Set(practiceKeys).size !== practiceKeys.length) {
    this.invalidate(
      "practiceRefs",
      "Duplicate practice items are not allowed."
    );
  }
});
// Mixed format module integration
certifyLessonSchema.add({
  frontendModuleId: {
    type: String,
    trim: true,
  },

  moduleNumber: {
    type: Number,
    min: 1,
    validate: Number.isSafeInteger,
  },

  slugPrefix: {
    type: String,
    default: "",
  },

  topicsCoveredSummary: {
    type: String,
    default: "",
  },

  keyPoints: {
    type: [String],
    default: [],
  },

  commonMistakes: {
    type: [String],
    default: [],
  },

  // Private original module data for migration
  // Contains nested questions and answer keys
  sourceModule: {
    type: Schema.Types.Mixed,
    select: false,
  },
});

// Prevent duplicate imported modules
certifyLessonSchema.index(
  {
    trackId: 1,
    frontendModuleId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      frontendModuleId: { $type: "string" },
    },
  }
);
// ========================================
// DATABASE INDEXES
// ========================================

// Unique lesson position within a module
certifyLessonSchema.index(
  {
    trackId: 1,
    moduleKey: 1,
    order: 1,
  },
  {
    unique: true,
  }
);

// Unique lesson slug within a track
certifyLessonSchema.index(
  {
    trackId: 1,
    slug: 1,
  },
  {
    unique: true,
  }
);

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
  mongoose.models.CertifyLesson ||
  mongoose.model("CertifyLesson", certifyLessonSchema);