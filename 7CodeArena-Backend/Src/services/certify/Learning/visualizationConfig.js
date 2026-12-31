// ========================================
// 7CODEARENA CERTIFY
// LEARNING ENGINE - VISUALIZATION SERVICE
// ========================================

const CertifyLesson = require(
  "../../../models/certifyLessonModel"
);

const {
  validateObjectId,
  validateVisualizationConfig,
} = require("../../../utils/certifyValidator");

const {
  createServiceError,
  verifyTrackAccess,
  verifyLessonMembership,
  getLessonProgress,
} = require("./lessonContent");

// ========================================
// SUPPORTED VISUALIZATION TYPES
// ========================================

const VISUALIZATION_TYPES = Object.freeze([
  "none",
  "code-execution",
  "flowchart",
  "memory",
  "diagram",
  "animation",
  "algorithm",
]);

// ========================================
// DEFAULT VISUALIZATION
// ========================================

function getDefaultVisualization() {
  return {
    enabled: false,
    type: "none",
    title: "",
    description: "",
    sourceCode: "",
    steps: [],
    totalSteps: 0,
  };
}

// ========================================
// CHECK SUPPORTED TYPE
// ========================================

function isSupportedVisualizationType(type) {
  return VISUALIZATION_TYPES.includes(type);
}

// ========================================
// FORMAT VISUALIZATION VARIABLES
// ========================================

function formatVariables(variables = []) {
  return variables.map((variable) => ({
    name: variable.name,
    value: variable.value,
    dataType: variable.dataType ?? "",
  }));
}

// ========================================
// FORMAT VISUALIZATION STEPS
// ========================================

function formatVisualizationSteps(steps = []) {
  return [...steps]
    .sort((a, b) => a.stepNumber - b.stepNumber)
    .map((step) => ({
      stepNumber: step.stepNumber,

      title: step.title,

      explanation: step.explanation,

      highlightedLines: [
        ...new Set(step.highlightedLines || []),
      ].sort((a, b) => a - b),

      output: step.output ?? "",

      variables: formatVariables(
        step.variables || []
      ),
    }));
}

// ========================================
// VALIDATE SOURCE CODE LINE REFERENCES
// ========================================

function validateHighlightedLines(config) {
  if (!config.sourceCode) {
    const hasHighlightedLines = config.steps.some(
      (step) => step.highlightedLines.length > 0
    );

    if (hasHighlightedLines) {
      throw createServiceError(
        "Highlighted lines require source code.",
        400,
        "CERTIFY_INVALID_VISUALIZATION"
      );
    }

    return true;
  }

  const totalLines = config.sourceCode
    .split(/\r\n|\n|\r/).length;

  for (const step of config.steps) {
    for (const line of step.highlightedLines) {
      if (line > totalLines) {
        throw createServiceError(
          `Invalid highlighted line ${line} in step ${step.stepNumber}.`,
          400,
          "CERTIFY_INVALID_LINE_REFERENCE"
        );
      }
    }
  }

  return true;
}

// ========================================
// PREPARE VISUALIZATION CONFIGURATION
// ========================================

function prepareVisualizationConfig(data) {
  if (!data) {
    return getDefaultVisualization();
  }

  const config = validateVisualizationConfig({
    enabled: data.enabled ?? false,

    type: data.type ?? "none",

    title: data.title ?? "",

    description: data.description ?? "",

    sourceCode: data.sourceCode ?? "",

    steps: (data.steps || []).map((step) => ({
      stepNumber: step.stepNumber,

      title: step.title,

      explanation: step.explanation,

      highlightedLines:
        step.highlightedLines || [],

      output: step.output ?? "",

      variables: (step.variables || []).map(
        (variable) => ({
          name: variable.name,
          value: variable.value,
          dataType: variable.dataType ?? "",
        })
      ),
    })),
  });

  if (!config.enabled) {
    return getDefaultVisualization();
  }

  if (!isSupportedVisualizationType(config.type)) {
    throw createServiceError(
      "Unsupported visualization type.",
      400,
      "CERTIFY_UNSUPPORTED_VISUALIZATION"
    );
  }

  validateHighlightedLines(config);

  const steps = formatVisualizationSteps(
    config.steps
  );

  return {
    enabled: true,

    type: config.type,

    title: config.title,

    description: config.description,

    sourceCode: config.sourceCode,

    steps,

    totalSteps: steps.length,
  };
}

// ========================================
// GET INDIVIDUAL VISUALIZATION STEP
// ========================================

function getVisualizationStep(
  config,
  stepNumber
) {
  if (
    !Number.isSafeInteger(stepNumber) ||
    stepNumber < 1
  ) {
    throw createServiceError(
      "Invalid visualization step number.",
      400,
      "CERTIFY_INVALID_STEP"
    );
  }

  if (!config?.enabled) {
    throw createServiceError(
      "Visualization is unavailable.",
      404,
      "CERTIFY_VISUALIZATION_UNAVAILABLE"
    );
  }

  const step = config.steps.find(
    (item) => item.stepNumber === stepNumber
  );

  if (!step) {
    throw createServiceError(
      "Visualization step not found.",
      404,
      "CERTIFY_STEP_NOT_FOUND"
    );
  }

  return step;
}

// ========================================
// GET LESSON VISUALIZATION
// ========================================

async function getLessonVisualization({
  userId,
  lessonId,
  checkEntitlement,
}) {
  const validUserId = validateObjectId(
    String(userId ?? ""),
    "userId"
  );

  const validLessonId = validateObjectId(
    String(lessonId ?? ""),
    "lessonId"
  );

  // Retrieve lesson track reference
  const lessonReference =
    await CertifyLesson.findById(validLessonId)
      .select("_id trackId")
      .lean();

  if (!lessonReference) {
    throw createServiceError(
      "Lesson not found.",
      404,
      "CERTIFY_LESSON_NOT_FOUND"
    );
  }

  // Verify enrollment and entitlement
  const { track, enrollment } =
    await verifyTrackAccess({
      userId: validUserId,

      trackId: lessonReference.trackId,

      checkEntitlement,
    });

  // Prevent access outside published lesson order
  verifyLessonMembership(
    track,
    validLessonId
  );

  // Retrieve approved visualization data
  const lesson = await CertifyLesson.findOne({
    _id: validLessonId,
    trackId: track._id,
  })
    .select(
      "_id title slug moduleKey moduleTitle " +
      "visualizationSpec completionRule"
    )
    .lean();

  if (!lesson) {
    throw createServiceError(
      "Lesson visualization not found.",
      404,
      "CERTIFY_LESSON_NOT_FOUND"
    );
  }

  // Prepare student-safe visualization
  const visualization =
    prepareVisualizationConfig(
      lesson.visualizationSpec
    );

  // Retrieve shared learning progress
  const progress = await getLessonProgress(
    enrollment._id,
    validLessonId
  );

  return {
    track: {
      trackId: String(track._id),
      title: track.title,
      version: track.version,
    },

    enrollment: {
      enrollmentId: String(enrollment._id),
      status: enrollment.status,
    },

    lesson: {
      lessonId: String(lesson._id),
      title: lesson.title,
      slug: lesson.slug,
      moduleKey: lesson.moduleKey,
      moduleTitle: lesson.moduleTitle,
    },

    visualization,

    requiredForCompletion: Boolean(
      lesson.completionRule
        ?.requireVisualization
    ),

    progress,
  };
}

// ========================================
// EXPORT VISUALIZATION SERVICE
// ========================================

module.exports = {
  VISUALIZATION_TYPES,

  getDefaultVisualization,

  isSupportedVisualizationType,

  formatVariables,

  formatVisualizationSteps,

  validateHighlightedLines,

  prepareVisualizationConfig,

  getVisualizationStep,

  getLessonVisualization,
};