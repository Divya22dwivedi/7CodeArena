// ========================================
// 7CODEARENA CERTIFY
// JUDGE ADAPTER SERVICE
// ========================================

const MCQ = require("../../models/mcqModel");

const Problem = require("../../models/problemModel");

const Submission = require("../../models/submission");

const {
  validateObjectId,
} = require("../../utils/certifyValidator");

// ========================================
// CONSTANTS
// ========================================

const SUBMISSION_CONTEXTS = Object.freeze([
  "certify-practice",
  "certify-assessment",
]);

const STATUS_MAP = Object.freeze({
  pending: "pending",
  queued: "queued",
  running: "running",
  accepted: "passed",
  wrong: "failed",
  error: "error",
});

const LANGUAGE_MAP = Object.freeze({
  c: "c",
  cpp: "c++",
  "c++": "c++",
  java: "java",
  python: "python",
  python3: "python",
  javascript: "javascript",
  js: "javascript",
});

// ========================================
// ERROR HANDLER
// ========================================

function createJudgeError(
  message,
  statusCode = 400,
  code = "CERTIFY_JUDGE_ERROR"
) {
  const error = new Error(message);

  error.name = "CertifyJudgeError";
  error.status = statusCode;
  error.statusCode = statusCode;
  error.code = code;

  return error;
}

// ========================================
// VALIDATE OBJECT ID
// ========================================

function normalizeId(value, field) {
  return validateObjectId(
    String(value ?? ""),
    field
  );
}

// ========================================
// NORMALIZE LANGUAGE
// ========================================

function normalizeLanguage(language) {
  const value = String(language ?? "")
    .trim()
    .toLowerCase();

  if (
    !Object.prototype.hasOwnProperty.call(
      LANGUAGE_MAP,
      value
    )
  ) {
    throw createJudgeError(
      "Unsupported programming language.",
      400,
      "CERTIFY_LANGUAGE_UNSUPPORTED"
    );
  }

  return LANGUAGE_MAP[value];
}

// ========================================
// NORMALIZE SUBMISSION STATUS
// ========================================

function normalizeSubmissionStatus(status) {
  if (
    !Object.prototype.hasOwnProperty.call(
      STATUS_MAP,
      status
    )
  ) {
    throw createJudgeError(
      "Unknown judge submission status.",
      502,
      "CERTIFY_INVALID_JUDGE_STATUS"
    );
  }

  return STATUS_MAP[status];
}

// ========================================
// VALIDATE SUBMISSION CONTEXT
// ========================================

function validateSubmissionContext(context) {
  if (!SUBMISSION_CONTEXTS.includes(context)) {
    throw createJudgeError(
      "Invalid Certify submission context."
    );
  }

  return context;
}

// ========================================
// FORMAT SAFE MCQ
// ========================================

function formatMcq(question) {
  if (!question) {
    throw createJudgeError(
      "MCQ not found.",
      404,
      "CERTIFY_MCQ_NOT_FOUND"
    );
  }

  if (
    !Array.isArray(question.options) ||
    question.options.length !== 4
  ) {
    throw createJudgeError(
      "Invalid MCQ configuration.",
      500
    );
  }

  return {
    questionId: String(question._id),

    title: "",

    question: question.question,

    difficulty: question.difficulty,

    allowMultipleAnswers:
      question.questionType === "Multi Select",

    options: question.options.map(
      (option, index) => ({
        optionId: String(index),
        text: String(option),
      })
    ),
  };
}

// ========================================
// GET MCQ
// ========================================

async function getMcq({
  userId,
  questionId,
}) {
  normalizeId(userId, "userId");

  const validQuestionId = normalizeId(
    questionId,
    "questionId"
  );

  const question = await MCQ.findOne({
    _id: validQuestionId,
    isActive: true,
  })
    .select(
      "_id question options " +
      "questionType difficulty"
    )
    .lean();

  return formatMcq(question);
}

// ========================================
// VALIDATE SELECTED OPTION IDS
// ========================================

function normalizeSelectedOptions(
  selectedOptionIds
) {
  if (
    !Array.isArray(selectedOptionIds) ||
    selectedOptionIds.length === 0 ||
    selectedOptionIds.length > 4
  ) {
    throw createJudgeError(
      "Select at least one valid option."
    );
  }

  const selected = selectedOptionIds.map(
    (optionId) => {
      const value = String(optionId);

      if (!/^[0-3]$/.test(value)) {
        throw createJudgeError(
          "Invalid MCQ option ID."
        );
      }

      return Number(value);
    }
  );

  if (
    new Set(selected).size !== selected.length
  ) {
    throw createJudgeError(
      "Duplicate MCQ options are not allowed."
    );
  }

  return selected.sort((a, b) => a - b);
}

// ========================================
// EVALUATE MCQ ANSWER
// PURE FUNCTION
// ========================================

function evaluateMcqAnswer({
  selectedOptionIds,
  correctAnswer,
  questionType,
}) {
  const selected =
    normalizeSelectedOptions(
      selectedOptionIds
    );

  if (
    !Array.isArray(correctAnswer) ||
    correctAnswer.length === 0 ||
    correctAnswer.some(
      (answer) =>
        !Number.isInteger(answer) ||
        answer < 0 ||
        answer > 3
    ) ||
    new Set(correctAnswer).size !==
      correctAnswer.length
  ) {
    throw createJudgeError(
      "Invalid stored MCQ answer.",
      500
    );
  }

  if (
    !["Single Select", "Multi Select"]
      .includes(questionType)
  ) {
    throw createJudgeError(
      "Invalid MCQ question type.",
      500
    );
  }

  if (questionType === "Single Select") {
    if (correctAnswer.length !== 1) {
      throw createJudgeError(
        "Invalid single-select configuration.",
        500
      );
    }

    if (selected.length !== 1) {
      throw createJudgeError(
        "Only one option may be selected."
      );
    }
  }

  const correct = [...correctAnswer]
    .sort((a, b) => a - b);

  const passed =
    selected.length === correct.length &&
    selected.every(
      (answer, index) =>
        answer === correct[index]
    );

  return {
    passed,
    status: passed ? "passed" : "failed",
  };
}

// ========================================
// GRADE PRACTICE MCQ
// ========================================

async function gradeMcq({
  userId,
  questionId,
  selectedOptionIds,
  context = "certify-practice",
}) {
  normalizeId(userId, "userId");

  validateSubmissionContext(context);

  // Formal assessments must use immutable
  // question snapshots, not live MCQs.

  if (context !== "certify-practice") {
    throw createJudgeError(
      "Assessment snapshot grading is required.",
      503
    );
  }

  const validQuestionId = normalizeId(
    questionId,
    "questionId"
  );

  const question = await MCQ.findOne({
    _id: validQuestionId,
    isActive: true,
  })
    .select(
      "_id questionType +correctAnswer"
    )
    .lean();

  if (!question) {
    throw createJudgeError(
      "MCQ not found.",
      404,
      "CERTIFY_MCQ_NOT_FOUND"
    );
  }

  const result = evaluateMcqAnswer({
    selectedOptionIds,

    correctAnswer:
      question.correctAnswer,

    questionType:
      question.questionType,
  });

  return {
    questionId: validQuestionId,

    passed: result.passed,

    status: result.status,

    message: result.passed
      ? "Correct answer."
      : "Incorrect answer.",
  };
}

// ========================================
// FORMAT SAFE CODING PROBLEM
// ========================================

function formatCodingProblem(problem) {
  if (!problem) {
    throw createJudgeError(
      "Coding problem not found.",
      404,
      "CERTIFY_PROBLEM_NOT_FOUND"
    );
  }

  return {
    problemId: String(problem._id),

    title: problem.title,

    description: problem.description,

    difficulty: problem.difficulty,

    constraints: problem.constraints || "",

    inputFormat: "",

    outputFormat: "",

    supportedLanguages:
      (problem.allowedLanguages || [])
        .map(String),

    publicExamples:
      (problem.visibleTestCases || [])
        .map((testCase) => ({
          input: testCase.input,

          output: testCase.output,

          explanation:
            testCase.explanation || "",
        })),

    starterCode:
      (problem.startCode || [])
        .map((item) => ({
          language: item.language,

          code: item.initialCode,
        })),

    timeLimit: problem.timeLimit,

    memoryLimit: problem.memoryLimit,
  };
}

// ========================================
// GET CODING PROBLEM
// ========================================

async function getCodingProblem({
  userId,
  problemId,
}) {
  normalizeId(userId, "userId");

  const validProblemId = normalizeId(
    problemId,
    "problemId"
  );

  const problem = await Problem.findOne({
    _id: validProblemId,
    status: "published",
  })
    .select(
      "_id title description difficulty " +
      "constraints allowedLanguages " +
      "visibleTestCases startCode " +
      "timeLimit memoryLimit"
    )
    .lean();

  return formatCodingProblem(problem);
}

// ========================================
// VALIDATE PROBLEM LANGUAGE
// ========================================

function verifyProblemLanguage(
  problem,
  language
) {
  const normalized =
    normalizeLanguage(language);

  const allowed =
    (problem.allowedLanguages || [])
      .map(normalizeLanguage);

  if (!allowed.includes(normalized)) {
    throw createJudgeError(
      "Language is not allowed for this problem.",
      400,
      "CERTIFY_LANGUAGE_NOT_ALLOWED"
    );
  }

  return normalized;
}

// ========================================
// VERIFY SUBMISSION MODEL COMPATIBILITY
// ========================================

function verifySubmissionSchema() {
  const requiredPaths = [
    "context",
    "certifyContext.trackId",
    "certifyContext.enrollmentId",
    "certifyContext.lessonId",
  ];

  const missingPaths = requiredPaths.filter(
    (path) => !Submission.schema.path(path)
  );

  if (missingPaths.length > 0) {
    throw createJudgeError(
      "Certify submission context is not configured.",
      503,
      "CERTIFY_SUBMISSION_SCHEMA_UNAVAILABLE"
    );
  }

  return true;
}

// ========================================
// VERIFY SUBMISSION LANGUAGE
// ========================================

function verifySubmissionLanguage(language) {
  const normalized =
    normalizeLanguage(language);

  const languagePath =
    Submission.schema.path("language");

  const allowed =
    languagePath?.enumValues || [];

  if (
    allowed.length > 0 &&
    !allowed.includes(normalized)
  ) {
    throw createJudgeError(
      "Language is not supported by the submission model.",
      503,
      "CERTIFY_SUBMISSION_LANGUAGE_UNAVAILABLE"
    );
  }

  return normalized;
}

// ========================================
// FORMAT SAFE SUBMISSION
// ========================================

function formatSubmission(submission) {
  if (!submission) {
    throw createJudgeError(
      "Submission not found.",
      404,
      "CERTIFY_SUBMISSION_NOT_FOUND"
    );
  }

  const context =
    submission.certifyContext || {};

  const status =
    normalizeSubmissionStatus(
      submission.status
    );

  return {
    submissionId: String(submission._id),

    userId: String(submission.userId),

    problemId: String(submission.problemId),

    trackId: context.trackId
      ? String(context.trackId)
      : null,

    enrollmentId: context.enrollmentId
      ? String(context.enrollmentId)
      : null,

    lessonId: context.lessonId
      ? String(context.lessonId)
      : null,

    kind: "code",

    context: submission.context,

    status,

    passed: status === "passed",

    isTerminal: [
      "passed",
      "failed",
      "error",
    ].includes(status),

    createdAt:
      submission.createdAt || null,

    gradedAt:
      submission.gradedAt || null,
  };
}

// ========================================
// GET OWN CERTIFY SUBMISSION
// ========================================

async function getSubmission({
  userId,
  submissionId,
  context = "certify-practice",
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validSubmissionId = normalizeId(
    submissionId,
    "submissionId"
  );

  validateSubmissionContext(context);

  verifySubmissionSchema();

  const submission =
    await Submission.findOne({
      _id: validSubmissionId,

      userId: validUserId,

      context,
    })
      .select(
        "_id userId problemId status " +
        "context certifyContext " +
        "createdAt gradedAt"
      )
      .lean();

  return formatSubmission(submission);
}

// ========================================
// CREATE JUDGE ADAPTER
// ========================================

function createJudgeAdapter({
  executeSubmission,
} = {}) {

  // ======================================
  // SUBMIT CODING SOLUTION
  // ======================================

  async function submitCode({
    userId,
    trackId,
    enrollmentId,
    lessonId,
    problemId,
    language,
    sourceCode,
    context = "certify-practice",
  }) {
    const validUserId = normalizeId(
      userId,
      "userId"
    );

    const validTrackId = normalizeId(
      trackId,
      "trackId"
    );

    const validEnrollmentId = normalizeId(
      enrollmentId,
      "enrollmentId"
    );

    const validLessonId = normalizeId(
      lessonId,
      "lessonId"
    );

    const validProblemId = normalizeId(
      problemId,
      "problemId"
    );

    validateSubmissionContext(context);

    if (context !== "certify-practice") {
      throw createJudgeError(
        "Assessment snapshot execution is required.",
        503
      );
    }

    if (
      typeof sourceCode !== "string" ||
      !sourceCode.trim() ||
      sourceCode.length > 100000
    ) {
      throw createJudgeError(
        "Invalid source code."
      );
    }

    // Never execute code directly inside
    // the Express application.

    if (
      typeof executeSubmission !== "function"
    ) {
      throw createJudgeError(
        "Certify code execution is not configured.",
        503,
        "CERTIFY_JUDGE_UNAVAILABLE"
      );
    }

    verifySubmissionSchema();

    const problem = await Problem.findOne({
      _id: validProblemId,

      status: "published",
    })
      .select(
        "_id allowedLanguages"
      )
      .lean();

    if (!problem) {
      throw createJudgeError(
        "Coding problem not found.",
        404
      );
    }

    const normalizedLanguage =
      verifyProblemLanguage(
        problem,
        language
      );

    verifySubmissionLanguage(
      normalizedLanguage
    );

    // This trusted server-side callback
    // must use the existing isolated judge.

    const result =
      await executeSubmission({
        userId: validUserId,

        problemId: validProblemId,

        language: normalizedLanguage,

        code: sourceCode,

        context,

        certifyContext: {
          trackId: validTrackId,

          enrollmentId: validEnrollmentId,

          lessonId: validLessonId,
        },
      });

    if (!result?.submissionId) {
      throw createJudgeError(
        "Judge did not return a submission ID.",
        502
      );
    }

    const submission = await getSubmission({
      userId: validUserId,

      submissionId: result.submissionId,

      context,
    });

    // Verify persisted ownership and context.

    if (
      submission.problemId !== validProblemId ||
      submission.trackId !== validTrackId ||
      submission.enrollmentId !==
        validEnrollmentId ||
      submission.lessonId !== validLessonId
    ) {
      throw createJudgeError(
        "Submission context mismatch.",
        502,
        "CERTIFY_SUBMISSION_CONTEXT_MISMATCH"
      );
    }

    return submission;
  }

  return Object.freeze({
    getMcq,

    gradeMcq,

    getCodingProblem,

    submitCode,

    getSubmission,
  });
}

// ========================================
// DEFAULT ADAPTER
// ========================================

const defaultAdapter =
  createJudgeAdapter();

// ========================================
// EXPORTS
// ========================================

module.exports = {
  ...defaultAdapter,

  SUBMISSION_CONTEXTS,

  STATUS_MAP,

  LANGUAGE_MAP,

  createJudgeError,

  normalizeLanguage,

  normalizeSubmissionStatus,

  normalizeSelectedOptions,

  evaluateMcqAnswer,

  formatMcq,

  formatCodingProblem,

  formatSubmission,

  verifyProblemLanguage,

  verifySubmissionSchema,

  verifySubmissionLanguage,

  createJudgeAdapter,
};