// ========================================
// 7CODEARENA CERTIFY
// LEARNING ENGINE - PRACTICE ACTIONS
// ========================================

const CertifyLesson = require(
  "../../../models/certifyLessonModel"
);

const CertifyProgress = require(
  "../../../models/certifyProgressModel"
);

const {
  validateObjectId,
  validateMcqSubmission,
  validateCodeSubmission,
} = require("../../../utils/certifyValidator");
const {
  createServiceError,
  verifyTrackAccess,
  verifyLessonMembership,
  getLessonProgress,
} = require("./lessonContent");

// ========================================
// CONSTANTS
// ========================================

const PRACTICE_KINDS = Object.freeze([
  "mcq",
  "code",
]);

const SUBMISSION_STATUSES = Object.freeze([
  "pending",
  "queued",
  "running",
  "passed",
  "failed",
  "error",
]);

// ========================================
// NORMALIZE OBJECT ID
// ========================================

function normalizeId(value, field) {
  return validateObjectId(
    String(value ?? ""),
    field
  );
}

// ========================================
// REQUIRE PLATFORM ADAPTER
// ========================================

function requireAdapter(adapter, method) {
  if (
    !adapter ||
    typeof adapter[method] !== "function"
  ) {
    throw createServiceError(
      `Practice adapter ${method} is unavailable.`,
      503,
      "CERTIFY_PRACTICE_ADAPTER_UNAVAILABLE"
    );
  }

  return adapter[method].bind(adapter);
}

// ========================================
// VERIFY PRACTICE ACCESS
// ========================================

async function getPracticeContext({
  userId,
  lessonId,
  checkEntitlement,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validLessonId = normalizeId(
    lessonId,
    "lessonId"
  );

  const lesson = await CertifyLesson.findById(
    validLessonId
  )
    .select(
      "_id trackId title slug moduleKey " +
      "practiceRefs completionRule"
    )
    .lean();

  if (!lesson) {
    throw createServiceError(
      "Lesson not found.",
      404,
      "CERTIFY_LESSON_NOT_FOUND"
    );
  }

  const { track, enrollment } =
    await verifyTrackAccess({
      userId: validUserId,
      trackId: lesson.trackId,
      checkEntitlement,
    });

  verifyLessonMembership(
    track,
    validLessonId
  );

  return {
    userId: validUserId,
    lessonId: validLessonId,
    track,
    enrollment,
    lesson,
  };
}

// ========================================
// VERIFY PRACTICE ITEM MEMBERSHIP
// ========================================

function verifyPracticeMembership(
  lesson,
  kind,
  itemId
) {
  if (!PRACTICE_KINDS.includes(kind)) {
    throw createServiceError(
      "Invalid practice type.",
      400,
      "CERTIFY_INVALID_PRACTICE_KIND"
    );
  }

  const validItemId = normalizeId(
    itemId,
    "itemId"
  );

  const reference = (
    lesson.practiceRefs || []
  ).find(
    (item) =>
      item.kind === kind &&
      String(item.itemId) === validItemId
  );

  if (!reference) {
    throw createServiceError(
      "Practice item does not belong to this lesson.",
      404,
      "CERTIFY_PRACTICE_NOT_FOUND"
    );
  }

  return reference;
}

// ========================================
// FORMAT MCQ FOR STUDENT
// ========================================

function formatSafeMcq(question, reference) {
  if (
    !question ||
    !Array.isArray(question.options)
  ) {
    throw createServiceError(
      "MCQ configuration is unavailable.",
      503,
      "CERTIFY_INVALID_MCQ"
    );
  }

  return {
    kind: "mcq",

    questionId: String(reference.itemId),

    title: question.title ?? "",

    question: question.question ?? "",

    difficulty: question.difficulty ?? null,

    order: reference.order,

    isRequired:
      reference.isRequired ?? false,

    options: question.options.map(
      (option) => ({
        optionId: String(option.optionId),
        text: option.text,
      })
    ),

    allowMultipleAnswers:
      question.allowMultipleAnswers === true,
  };
}

// ========================================
// FORMAT CODING PROBLEM FOR STUDENT
// ========================================

function formatSafeCodingProblem(
  problem,
  reference
) {
  if (!problem) {
    throw createServiceError(
      "Coding problem is unavailable.",
      503,
      "CERTIFY_INVALID_PROBLEM"
    );
  }

  return {
    kind: "code",

    problemId: String(reference.itemId),

    title: problem.title ?? "",

    description: problem.description ?? "",

    difficulty: problem.difficulty ?? null,

    inputFormat: problem.inputFormat ?? "",

    outputFormat: problem.outputFormat ?? "",

    constraints: problem.constraints ?? "",

    order: reference.order,

    isRequired:
      reference.isRequired ?? false,

    examples: (
      problem.publicExamples || []
    ).map((example) => ({
      input: example.input,
      output: example.output,
      explanation:
        example.explanation ?? "",
    })),

    supportedLanguages:
      Array.isArray(problem.supportedLanguages)
        ? problem.supportedLanguages.filter(
            (language) =>
              typeof language === "string"
          )
        : [],
  };
}

// ========================================
// FORMAT PRACTICE SUMMARY
// ========================================

function formatPracticeSummary(
  practiceRefs = [],
  passedRefs = []
) {
  const passedKeys = new Set(
    passedRefs.map(
      (item) =>
        `${item.kind}:${String(item.itemId)}`
    )
  );

  const passedItems = practiceRefs.filter(
    (item) =>
      passedKeys.has(
        `${item.kind}:${String(item.itemId)}`
      )
  );

  const totalItems = practiceRefs.length;

  const requiredItems = practiceRefs.filter(
    (item) => item.isRequired === true
  );

  const passedRequiredItems =
    requiredItems.filter(
      (item) =>
        passedKeys.has(
          `${item.kind}:${String(item.itemId)}`
        )
    );

  return {
    totalItems,

    totalMcqs: practiceRefs.filter(
      (item) => item.kind === "mcq"
    ).length,

    totalCodingProblems: practiceRefs.filter(
      (item) => item.kind === "code"
    ).length,

    passedItems: passedItems.length,

    remainingItems:
      totalItems - passedItems.length,

    requiredItems: requiredItems.length,

    passedRequiredItems:
      passedRequiredItems.length,

    allRequiredPassed:
      requiredItems.length ===
      passedRequiredItems.length,

    percentage:
      totalItems === 0
        ? 0
        : Number(
            (
              (passedItems.length / totalItems) *
              100
            ).toFixed(2)
          ),
  };
}

// ========================================
// GET PRACTICE PROGRESS
// ========================================

async function getPracticeProgress(context) {
  const progress =
    await CertifyProgress.findOne({
      enrollmentId: context.enrollment._id,
      lessonId: context.lessonId,
    })
      .select("practicePassedRefs")
      .lean();

  return formatPracticeSummary(
    context.lesson.practiceRefs || [],
    progress?.practicePassedRefs || []
  );
}

// ========================================
// GET LESSON PRACTICE ITEMS
// ========================================

async function getLessonPractice({
  userId,
  lessonId,
  checkEntitlement,
  adapter,
}) {
  const context = await getPracticeContext({
    userId,
    lessonId,
    checkEntitlement,
  });

  const references = [
    ...(context.lesson.practiceRefs || []),
  ].sort((a, b) => a.order - b.order);

  const items = await Promise.all(
    references.map(async (reference) => {
      const itemId = String(
        reference.itemId
      );

      if (reference.kind === "mcq") {
        const getMcq = requireAdapter(
          adapter,
          "getMcq"
        );

        const question = await getMcq({
          userId: context.userId,
          questionId: itemId,
        });

        return formatSafeMcq(
          question,
          reference
        );
      }

      if (reference.kind === "code") {
        const getProblem = requireAdapter(
          adapter,
          "getCodingProblem"
        );

        const problem = await getProblem({
          userId: context.userId,
          problemId: itemId,
        });

        return formatSafeCodingProblem(
          problem,
          reference
        );
      }

      throw createServiceError(
        "Unsupported practice item.",
        500,
        "CERTIFY_INVALID_PRACTICE_CONFIG"
      );
    })
  );

  const [practiceSummary, progress] =
    await Promise.all([
      getPracticeProgress(context),

      getLessonProgress(
        context.enrollment._id,
        context.lessonId
      ),
    ]);

  return {
    trackId: String(context.track._id),

    enrollmentId: String(
      context.enrollment._id
    ),

    lessonId: context.lessonId,

    lessonTitle: context.lesson.title,

    items,

    practiceSummary,

    progress,
  };
}

// ========================================
// RECORD VERIFIED PRACTICE PASS
// INTERNAL SERVER FUNCTION ONLY
// ========================================

async function recordPracticePass({
  context,
  kind,
  itemId,
}) {
  const reference =
    verifyPracticeMembership(
      context.lesson,
      kind,
      itemId
    );

  const filter = {
    enrollmentId: context.enrollment._id,
    lessonId: context.lessonId,
  };

  // Ensure progress record exists.
  // Unique enrollmentId + lessonId index
  // prevents duplicate progress documents.

  try {
    await CertifyProgress.updateOne(
      filter,
      {
        $setOnInsert: {
          enrollmentId:
            context.enrollment._id,

          lessonId: context.lessonId,
        },
      },
      {
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
  }

  // Atomic conditional update prevents
  // duplicate passes for the same item.

  await CertifyProgress.updateOne(
    {
      ...filter,

      practicePassedRefs: {
        $not: {
          $elemMatch: {
            kind,
            itemId: reference.itemId,
          },
        },
      },
    },
    {
      $push: {
        practicePassedRefs: {
          kind,

          itemId: reference.itemId,

          passedAt: new Date(),
        },
      },
    },
    {
      runValidators: true,
    }
  );

  return getPracticeProgress(context);
}

// ========================================
// SUBMIT MCQ ANSWER
// ========================================

async function submitMcqAnswer({
  userId,
  lessonId,
  body,
  checkEntitlement,
  adapter,
}) {
  const data = validateMcqSubmission(
    body
  );

  const context = await getPracticeContext({
    userId,
    lessonId,
    checkEntitlement,
  });

  verifyPracticeMembership(
    context.lesson,
    "mcq",
    data.questionId
  );

  const gradeMcq = requireAdapter(
    adapter,
    "gradeMcq"
  );

  // Grading happens on the server.
  // Never accept a client-supplied score.

  const result = await gradeMcq({
    userId: context.userId,

    trackId: String(context.track._id),

    enrollmentId: String(
      context.enrollment._id
    ),

    lessonId: context.lessonId,

    questionId: data.questionId,

    selectedOptionIds:
      data.selectedOptionIds,

    context: "certify-practice",
  });

  if (
    !result ||
    typeof result.passed !== "boolean"
  ) {
    throw createServiceError(
      "Invalid MCQ grading result.",
      502,
      "CERTIFY_GRADING_ERROR"
    );
  }

  if (result.passed === true) {
    await recordPracticePass({
      context,
      kind: "mcq",
      itemId: data.questionId,
    });
  }

  return {
    lessonId: context.lessonId,

    questionId: data.questionId,

    passed: result.passed,

    status: result.passed
      ? "passed"
      : "failed",

    message: result.passed
      ? "Correct answer."
      : "Incorrect answer. Try again.",

    practiceSummary:
      await getPracticeProgress(context),
  };
}

// ========================================
// VERIFY SUBMISSION CONTEXT
// ========================================

function verifySubmissionContext(
  submission,
  context
) {
  if (
    !submission ||
    String(submission.userId) !==
      context.userId ||
    String(submission.trackId) !==
      String(context.track._id) ||
    String(submission.enrollmentId) !==
      String(context.enrollment._id) ||
    String(submission.lessonId) !==
      context.lessonId ||
    submission.context !==
      "certify-practice" ||
    submission.kind !== "code"
  ) {
    throw createServiceError(
      "Submission not found.",
      404,
      "CERTIFY_SUBMISSION_NOT_FOUND"
    );
  }

  verifyPracticeMembership(
    context.lesson,
    "code",
    submission.problemId
  );

  if (
    !SUBMISSION_STATUSES.includes(
      submission.status
    )
  ) {
    throw createServiceError(
      "Invalid submission status.",
      502,
      "CERTIFY_INVALID_SUBMISSION_STATUS"
    );
  }

  return true;
}

// ========================================
// FORMAT SAFE SUBMISSION RESULT
// ========================================

function formatSubmissionResult(
  submission
) {
  return {
    submissionId: String(
      submission.submissionId
    ),

    problemId: String(
      submission.problemId
    ),

    lessonId: String(
      submission.lessonId
    ),

    status: submission.status,

    passed:
      submission.status === "passed",

    isTerminal: [
      "passed",
      "failed",
      "error",
    ].includes(submission.status),

    createdAt:
      submission.createdAt ?? null,

    gradedAt:
      submission.gradedAt ?? null,
  };
}

// ========================================
// SUBMIT CODING SOLUTION
// ========================================

async function submitCodingSolution({
  userId,
  lessonId,
  body,
  checkEntitlement,
  adapter,
}) {
  const data = validateCodeSubmission(
    body
  );

  const context = await getPracticeContext({
    userId,
    lessonId,
    checkEntitlement,
  });

  verifyPracticeMembership(
    context.lesson,
    "code",
    data.problemId
  );

  const submitCode = requireAdapter(
    adapter,
    "submitCode"
  );

  // Delegate execution to the existing
  // reviewed and isolated judge.
  // Never execute learner code in Express.

  const submission = await submitCode({
    userId: context.userId,

    trackId: String(context.track._id),

    enrollmentId: String(
      context.enrollment._id
    ),

    lessonId: context.lessonId,

    problemId: data.problemId,

    language: data.language,

    sourceCode: data.sourceCode,

    kind: "code",

    context: "certify-practice",
  });

  verifySubmissionContext(
    submission,
    context
  );

  if (
    String(submission.problemId) !==
    data.problemId
  ) {
    throw createServiceError(
      "Submission problem mismatch.",
      502,
      "CERTIFY_SUBMISSION_MISMATCH"
    );
  }

  if (submission.status === "passed") {
    await recordPracticePass({
      context,
      kind: "code",
      itemId: data.problemId,
    });
  }

  return {
    ...formatSubmissionResult(submission),

    practiceSummary:
      await getPracticeProgress(context),
  };
}

// ========================================
// GET OWN PRACTICE SUBMISSION
// ========================================

async function getPracticeSubmission({
  userId,
  submissionId,
  checkEntitlement,
  adapter,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validSubmissionId = normalizeId(
    submissionId,
    "submissionId"
  );

  const getSubmission = requireAdapter(
    adapter,
    "getSubmission"
  );

  const submission = await getSubmission({
    userId: validUserId,

    submissionId: validSubmissionId,

    context: "certify-practice",
  });

  if (
    !submission ||
    String(submission.submissionId) !==
      validSubmissionId ||
    String(submission.userId) !==
      validUserId ||
    submission.context !==
      "certify-practice"
  ) {
    throw createServiceError(
      "Submission not found.",
      404,
      "CERTIFY_SUBMISSION_NOT_FOUND"
    );
  }

  const context = await getPracticeContext({
    userId: validUserId,

    lessonId: submission.lessonId,

    checkEntitlement,
  });

  verifySubmissionContext(
    submission,
    context
  );

  // Repeated polling cannot create
  // duplicate practice passes.

  if (submission.status === "passed") {
    await recordPracticePass({
      context,

      kind: "code",

      itemId: submission.problemId,
    });
  }

  return {
    ...formatSubmissionResult(submission),

    practiceSummary:
      await getPracticeProgress(context),
  };
}

// ========================================
// EXPORT PRACTICE ACTIONS SERVICE
// ========================================

module.exports = {
  PRACTICE_KINDS,

  SUBMISSION_STATUSES,

  getPracticeContext,

  verifyPracticeMembership,

  formatSafeMcq,

  formatSafeCodingProblem,

  formatPracticeSummary,

  getPracticeProgress,

  getLessonPractice,

  submitMcqAnswer,

  submitCodingSolution,

  getPracticeSubmission,
};
