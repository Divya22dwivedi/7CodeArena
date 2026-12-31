// ========================================
// 7CODEARENA CERTIFY
// ASSESSMENT SERVICE
// ========================================

const CertifyAssessment = require(
  "../../models/certifyAssessmentModel"
);

const CertifyAttempt = require(
  "../../models/certifyAttemptModel"
);

const CertifyEnrollment = require(
  "../../models/certifyEnrollmentModel"
);

const {
  validateObjectId,
  validateAttemptStart,
  validateAttemptAnswer,
  validateAttemptSubmit,
} = require("../../utils/certifyValidator");

const learningService = require(
  "./certifyLearningService"
);

// ========================================
// CONSTANTS
// ========================================

const ATTEMPT_STATUS = Object.freeze({
  IN_PROGRESS: "in_progress",
  SUBMITTED: "submitted",
  GRADING: "grading",
  PASSED: "passed",
  FAILED: "failed",
  EXPIRED: "expired",
  CANCELLED: "cancelled",
});

const ACTIVE_STATUSES = [
  "in_progress",
  "submitted",
  "grading",
];

// ========================================
// ERROR HANDLER
// ========================================

function createAssessmentError(
  message,
  statusCode = 400,
  code = "CERTIFY_ASSESSMENT_ERROR"
) {
  const error = new Error(message);

  error.name = "CertifyAssessmentError";
  error.status = statusCode;
  error.statusCode = statusCode;
  error.code = code;

  return error;
}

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
// CALCULATE PERCENTAGE
// ========================================

function calculatePercentage(
  obtainedMarks,
  totalMarks
) {
  if (totalMarks <= 0) {
    return 0;
  }

  return Number(
    (
      (obtainedMarks / totalMarks) *
      100
    ).toFixed(2)
  );
}

// ========================================
// REMAINING TIME
// ========================================

function getRemainingTime(expiresAt) {
  const expires =
    new Date(expiresAt).getTime();

  if (!Number.isFinite(expires)) {
    return 0;
  }

  return Math.max(
    0,
    Math.ceil(
      (expires - Date.now()) / 1000
    )
  );
}

// ========================================
// GET PUBLISHED ASSESSMENT
// ========================================

async function getPublishedAssessment(
  assessmentId
) {
  const validId = normalizeId(
    assessmentId,
    "assessmentId"
  );

  const assessment =
    await CertifyAssessment.findOne({
      _id: validId,
      status: "published",
    })
      .select("+questionSnapshotRefs")
      .lean();

  if (!assessment) {
    throw createAssessmentError(
      "Published assessment not found.",
      404,
      "CERTIFY_ASSESSMENT_NOT_FOUND"
    );
  }

  return assessment;
}

// ========================================
// GET OWN ATTEMPT
// ========================================

async function getOwnedAttempt({
  userId,
  attemptId,
  includePrivate = false,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validAttemptId = normalizeId(
    attemptId,
    "attemptId"
  );

  const query = CertifyAttempt.findOne({
    _id: validAttemptId,
    userId: validUserId,
  });

  if (includePrivate) {
    query.select(
      "+mcqAnswers " +
      "+codingAnswers " +
      "+questionResults " +
      "+submissionRefs"
    );
  }

  const attempt = await query.lean();

  if (!attempt) {
    throw createAssessmentError(
      "Assessment attempt not found.",
      404,
      "CERTIFY_ATTEMPT_NOT_FOUND"
    );
  }

  return attempt;
}

// ========================================
// FORMAT SAFE ASSESSMENT
// ========================================

function formatAssessment(assessment) {
  const questions =
    assessment.questionSnapshotRefs || [];

  return {
    assessmentId: String(assessment._id),

    trackId: String(assessment.trackId),

    title: assessment.title,

    description:
      assessment.description || "",

    instructions:
      assessment.instructions || "",

    version: assessment.version,

    durationMinutes:
      assessment.durationMinutes,

    totalQuestions: questions.length,

    totalMcqs: questions.filter(
      (item) => item.kind === "mcq"
    ).length,

    totalCodingProblems: questions.filter(
      (item) => item.kind === "code"
    ).length,

    totalMarks: questions.reduce(
      (total, item) =>
        total + item.marks,
      0
    ),

    passRule: assessment.passRule,

    retakePolicy: assessment.retakePolicy,

    status: assessment.status,
  };
}

// ========================================
// FORMAT SAFE ATTEMPT
// ========================================

function formatAttempt(attempt) {
  return {
    attemptId: String(attempt._id),

    assessmentId:
      String(attempt.assessmentId),

    trackId: String(attempt.trackId),

    assessmentVersion:
      attempt.assessmentVersion,

    attemptNo: attempt.attemptNo,

    status: attempt.status,

    startedAt: attempt.startedAt,

    expiresAt: attempt.expiresAt,

    remainingSeconds:
      attempt.status === "in_progress"
        ? getRemainingTime(
            attempt.expiresAt
          )
        : 0,

    lastSavedAt:
      attempt.lastSavedAt || null,

    submittedAt:
      attempt.submittedAt || null,

    gradedAt:
      attempt.gradedAt || null,
  };
}

// ========================================
// EXPIRE OLD ATTEMPTS
// ========================================

async function expireOldAttempts({
  userId,
  assessmentId,
}) {
  const now = new Date();

  return CertifyAttempt.updateMany(
    {
      userId,
      assessmentId,
      status: "in_progress",

      expiresAt: {
        $lte: now,
      },
    },
    {
      $set: {
        status: "expired",
        expiredAt: now,
      },
    }
  );
}

// ========================================
// VERIFY ASSESSMENT ELIGIBILITY
// ========================================

async function verifyAssessmentEligibility({
  userId,
  assessmentId,
  checkEntitlement,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const assessment =
    await getPublishedAssessment(
      assessmentId
    );

  const enrollment =
    await CertifyEnrollment.findOne({
      userId: validUserId,
      trackId: assessment.trackId,
      status: "completed",
    }).lean();

  if (!enrollment) {
    throw createAssessmentError(
      "Complete the learning track first.",
      403,
      "CERTIFY_LEARNING_INCOMPLETE"
    );
  }

  const trackProgress =
    await learningService
      .getStudentTrackProgress({
        userId: validUserId,

        trackId:
          String(assessment.trackId),

        checkEntitlement,
      });

  if (!trackProgress.isCompleted) {
    throw createAssessmentError(
      "All required lessons must be completed.",
      403
    );
  }

  await expireOldAttempts({
    userId: validUserId,
    assessmentId: assessment._id,
  });

  return {
    userId: validUserId,
    assessment,
    enrollment,
  };
}

// ========================================
// CHECK RETAKE POLICY
// ========================================

async function checkRetakeEligibility({
  userId,
  assessment,
}) {
  const attempts =
    await CertifyAttempt.find({
      userId,
      assessmentId: assessment._id,
    })
      .select(
        "attemptNo status gradedAt " +
        "expiredAt cancelledAt updatedAt"
      )
      .sort({
        attemptNo: -1,
      })
      .lean();

  const policy =
    assessment.retakePolicy || {};

  const latestAttempt =
    attempts[0] || null;

  const passedAttempt = attempts.find(
    (attempt) =>
      attempt.status === "passed"
  );

  if (passedAttempt) {
    throw createAssessmentError(
      "Assessment already passed.",
      409,
      "CERTIFY_ALREADY_PASSED"
    );
  }

  const activeAttempt = attempts.find(
    (attempt) =>
      ACTIVE_STATUSES.includes(
        attempt.status
      )
  );

  if (activeAttempt) {
    throw createAssessmentError(
      "An assessment attempt is already active.",
      409,
      "CERTIFY_ACTIVE_ATTEMPT_EXISTS"
    );
  }

  if (
    attempts.length > 0 &&
    !policy.allowRetake
  ) {
    throw createAssessmentError(
      "Assessment retakes are not allowed.",
      403
    );
  }

  const maxAttempts =
    policy.maxAttempts ?? 1;

  if (attempts.length >= maxAttempts) {
    throw createAssessmentError(
      "Maximum assessment attempts reached.",
      403,
      "CERTIFY_ATTEMPT_LIMIT_REACHED"
    );
  }

  if (latestAttempt) {
    const lastFinishedAt =
      latestAttempt.gradedAt ||
      latestAttempt.expiredAt ||
      latestAttempt.cancelledAt ||
      latestAttempt.updatedAt;

    const cooldownMs =
      (policy.cooldownMinutes || 0) *
      60 *
      1000;

    const nextAllowedAt =
      new Date(lastFinishedAt).getTime() +
      cooldownMs;

    if (Date.now() < nextAllowedAt) {
      const error =
        createAssessmentError(
          "Retake cooldown is active.",
          429,
          "CERTIFY_RETAKE_COOLDOWN"
        );

      error.retryAt =
        new Date(nextAllowedAt);

      throw error;
    }
  }

  return {
    eligible: true,

    attemptsUsed: attempts.length,

    remainingAttempts:
      maxAttempts - attempts.length,

    nextAttemptNo: latestAttempt
      ? latestAttempt.attemptNo + 1
      : 1,
  };
}

// ========================================
// LOAD ATTEMPT ASSESSMENT VERSION
// ========================================

async function getAttemptAssessment(
  attempt
) {
  const assessment =
    await CertifyAssessment.findOne({
      _id: attempt.assessmentId,
      trackId: attempt.trackId,
      version: attempt.assessmentVersion,
    })
      .select("+questionSnapshotRefs")
      .lean();

  if (!assessment) {
    throw createAssessmentError(
      "Assessment version is unavailable.",
      503
    );
  }

  return assessment;
}

// ========================================
// LOAD IMMUTABLE QUESTION SNAPSHOT
// ========================================

async function loadQuestionSnapshot({
  reference,
  snapshotProvider,
}) {
  if (
    typeof snapshotProvider?.getSnapshot
      !== "function"
  ) {
    throw createAssessmentError(
      "Assessment snapshot provider is unavailable.",
      503,
      "CERTIFY_SNAPSHOT_UNAVAILABLE"
    );
  }

  const snapshot =
    await snapshotProvider.getSnapshot({
      snapshotId:
        String(reference.snapshotId),

      snapshotVersion:
        reference.snapshotVersion,

      sourceQuestionId:
        String(reference.sourceQuestionId),

      kind: reference.kind,
    });

  if (
    !snapshot ||
    String(snapshot.snapshotId) !==
      String(reference.snapshotId) ||
    snapshot.snapshotVersion !==
      reference.snapshotVersion ||
    String(snapshot.sourceQuestionId) !==
      String(reference.sourceQuestionId) ||
    snapshot.kind !== reference.kind
  ) {
    throw createAssessmentError(
      "Invalid assessment question snapshot.",
      503
    );
  }

  return snapshot;
}

// ========================================
// FORMAT SAFE QUESTION
// ========================================

function formatSafeQuestion(
  snapshot,
  reference
) {
  const common = {
    snapshotId:
      String(reference.snapshotId),

    kind: reference.kind,

    marks: reference.marks,

    order: reference.order,

    title: snapshot.title || "",

    difficulty:
      snapshot.difficulty || "",
  };

  if (reference.kind === "mcq") {
    return {
      ...common,

      question: snapshot.question,

      allowMultipleAnswers:
        Boolean(
          snapshot.allowMultipleAnswers
        ),

      options:
        (snapshot.options || [])
          .map((option) => ({
            optionId:
              String(option.optionId),

            text: String(option.text),
          })),
    };
  }

  if (reference.kind === "code") {
    return {
      ...common,

      description:
        snapshot.description || "",

      constraints:
        snapshot.constraints || "",

      inputFormat:
        snapshot.inputFormat || "",

      outputFormat:
        snapshot.outputFormat || "",

      supportedLanguages:
        (snapshot.supportedLanguages || [])
          .map(String),

      publicExamples:
        (snapshot.publicExamples || [])
          .map((example) => ({
            input: example.input,

            output: example.output,

            explanation:
              example.explanation || "",
          })),

      starterCode:
        (snapshot.starterCode || [])
          .map((item) => ({
            language: item.language,
            code: item.code,
          })),
    };
  }

  throw createAssessmentError(
    "Unsupported assessment question type.",
    500
  );
}

// ========================================
// GET ASSESSMENT QUESTIONS
// ========================================

async function getSafeQuestions({
  assessment,
  snapshotProvider,
}) {
  const references = [
    ...(assessment.questionSnapshotRefs || []),
  ].sort(
    (a, b) => a.order - b.order
  );

  if (references.length === 0) {
    throw createAssessmentError(
      "Assessment has no questions.",
      503
    );
  }

  const questions = [];

  for (const reference of references) {
    const snapshot =
      await loadQuestionSnapshot({
        reference,
        snapshotProvider,
      });

    questions.push(
      formatSafeQuestion(
        snapshot,
        reference
      )
    );
  }

  return questions;
}

// ========================================
// GET ASSESSMENT DETAILS
// ========================================

async function getAssessment({
  userId,
  assessmentId,
  checkEntitlement,
}) {
  const context =
    await verifyAssessmentEligibility({
      userId,
      assessmentId,
      checkEntitlement,
    });

  return formatAssessment(
    context.assessment
  );
}

// ========================================
// START ASSESSMENT
// ========================================

async function startAssessment({
  userId,
  assessmentId,
  body = {},
  checkEntitlement,
  snapshotProvider,
}) {
  validateAttemptStart(
    String(assessmentId),
    body
  );

  const context =
    await verifyAssessmentEligibility({
      userId,
      assessmentId,
      checkEntitlement,
    });

  const {
    assessment,
    enrollment,
  } = context;

  const retake =
    await checkRetakeEligibility({
      userId: context.userId,
      assessment,
    });

  // Verify snapshots before starting timer.

  const questions =
    await getSafeQuestions({
      assessment,
      snapshotProvider,
    });

  const startedAt = new Date();

  const expiresAt = new Date(
    startedAt.getTime() +
    assessment.durationMinutes *
    60 *
    1000
  );

  let attempt;

  try {
    attempt = await CertifyAttempt.create({
      userId: context.userId,

      trackId: assessment.trackId,

      enrollmentId: enrollment._id,

      assessmentId: assessment._id,

      assessmentVersion:
        assessment.version,

      attemptNo: retake.nextAttemptNo,

      status: "in_progress",

      startedAt,

      expiresAt,

      mcqAnswers: [],

      codingAnswers: [],

      submissionRefs: [],
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createAssessmentError(
        "An assessment attempt already exists.",
        409
      );
    }

    throw error;
  }

  return {
    assessment:
      formatAssessment(assessment),

    attempt:
      formatAttempt(attempt),

    questions,

    serverTime: new Date(),
  };
}

// ========================================
// EXPIRE SINGLE ATTEMPT
// ========================================

async function refreshAttemptStatus(
  attempt
) {
  if (
    attempt.status === "in_progress" &&
    new Date(attempt.expiresAt).getTime()
      <= Date.now()
  ) {
    await CertifyAttempt.updateOne(
      {
        _id: attempt._id,
        status: "in_progress",

        expiresAt: {
          $lte: new Date(),
        },
      },
      {
        $set: {
          status: "expired",
          expiredAt: new Date(),
        },
      }
    );

    return getOwnedAttempt({
      userId: attempt.userId,
      attemptId: attempt._id,
      includePrivate: true,
    });
  }

  return attempt;
}

// ========================================
// GET ATTEMPT WORKSPACE
// ========================================

async function getAttempt({
  userId,
  attemptId,
  snapshotProvider,
}) {
  let attempt = await getOwnedAttempt({
    userId,
    attemptId,
    includePrivate: true,
  });

  attempt =
    await refreshAttemptStatus(attempt);

  const response = {
    attempt: formatAttempt(attempt),
    serverTime: new Date(),
  };

  if (attempt.status !== "in_progress") {
    return response;
  }

  const assessment =
    await getAttemptAssessment(attempt);

  const questions =
    await getSafeQuestions({
      assessment,
      snapshotProvider,
    });

  return {
    ...response,

    assessment:
      formatAssessment(assessment),

    questions,

    savedAnswers: {
      mcq: (attempt.mcqAnswers || [])
        .map((answer) => ({
          snapshotId:
            String(answer.snapshotId),

          selectedOptionIds:
            answer.selectedOptionIds,

          savedAt: answer.savedAt,
        })),

      code: (attempt.codingAnswers || [])
        .map((answer) => ({
          snapshotId:
            String(answer.snapshotId),

          language: answer.language,

          sourceCode: answer.sourceCode,

          savedAt: answer.savedAt,
        })),
    },
  };
}

// ========================================
// VERIFY ATTEMPT IS ACTIVE
// ========================================

function verifyActiveAttempt(attempt) {
  if (attempt.status !== "in_progress") {
    throw createAssessmentError(
      "Assessment attempt is not active.",
      409
    );
  }

  if (
    new Date(attempt.expiresAt).getTime()
      <= Date.now()
  ) {
    throw createAssessmentError(
      "Assessment time has expired.",
      409,
      "CERTIFY_ATTEMPT_EXPIRED"
    );
  }

  return true;
}

// ========================================
// VERIFY QUESTION MEMBERSHIP
// ========================================

function getQuestionReference({
  assessment,
  snapshotId,
  kind,
}) {
  const reference =
    (assessment.questionSnapshotRefs || [])
      .find(
        (question) =>
          String(question.snapshotId) ===
            String(snapshotId) &&
          question.kind === kind
      );

  if (!reference) {
    throw createAssessmentError(
      "Question does not belong to this assessment.",
      404
    );
  }

  return reference;
}

// ========================================
// SAVE ASSESSMENT ANSWER
// ========================================

async function saveAnswer({
  userId,
  attemptId,
  body,
  snapshotProvider,
}) {
  const answer =
    validateAttemptAnswer(body);

  let attempt = await getOwnedAttempt({
    userId,
    attemptId,
    includePrivate: true,
  });

  attempt =
    await refreshAttemptStatus(attempt);

  verifyActiveAttempt(attempt);

  const assessment =
    await getAttemptAssessment(attempt);

  const reference =
    getQuestionReference({
      assessment,
      snapshotId: answer.snapshotId,
      kind: answer.kind,
    });

  const snapshot =
    await loadQuestionSnapshot({
      reference,
      snapshotProvider,
    });

  const savedAt = new Date();

  let field;
  let answerData;

  if (answer.kind === "mcq") {
    const validOptions = new Set(
      (snapshot.options || []).map(
        (option) =>
          String(option.optionId)
      )
    );

    if (
      answer.selectedOptionIds.some(
        (id) => !validOptions.has(id)
      )
    ) {
      throw createAssessmentError(
        "Invalid selected option."
      );
    }

    if (
      !snapshot.allowMultipleAnswers &&
      answer.selectedOptionIds.length > 1
    ) {
      throw createAssessmentError(
        "Only one option may be selected."
      );
    }

    field = "mcqAnswers";

    answerData = {
      snapshotId: reference.snapshotId,

      selectedOptionIds:
        answer.selectedOptionIds,

      savedAt,
    };
  } else {
    const allowedLanguages =
      snapshot.supportedLanguages || [];

    if (
      !allowedLanguages.includes(
        answer.language
      )
    ) {
      throw createAssessmentError(
        "Unsupported assessment language."
      );
    }

    field = "codingAnswers";

    answerData = {
      snapshotId: reference.snapshotId,

      language: answer.language,

      sourceCode: answer.sourceCode,

      savedAt,
    };
  }

  // Update existing answer atomically.

  const updated =
    await CertifyAttempt.updateOne(
      {
        _id: attempt._id,

        userId: attempt.userId,

        status: "in_progress",

        expiresAt: {
          $gt: new Date(),
        },

        [`${field}.snapshotId`]:
          reference.snapshotId,
      },
      {
        $set: {
          [`${field}.$`]: answerData,

          lastSavedAt: savedAt,
        },
      },
      {
        runValidators: true,
      }
    );

  // Insert only if answer does not exist.

  if (updated.matchedCount === 0) {
    const inserted =
      await CertifyAttempt.updateOne(
        {
          _id: attempt._id,

          userId: attempt.userId,

          status: "in_progress",

          expiresAt: {
            $gt: new Date(),
          },

          [field]: {
            $not: {
              $elemMatch: {
                snapshotId:
                  reference.snapshotId,
              },
            },
          },
        },
        {
          $push: {
            [field]: answerData,
          },

          $set: {
            lastSavedAt: savedAt,
          },
        },
        {
          runValidators: true,
        }
      );

    if (inserted.matchedCount === 0) {
      throw createAssessmentError(
        "Answer could not be saved. Refresh the attempt.",
        409
      );
    }
  }

  return {
    attemptId: String(attempt._id),

    snapshotId:
      String(reference.snapshotId),

    kind: answer.kind,

    saved: true,

    savedAt,
  };
}

// ========================================
// SUBMIT ASSESSMENT
// ========================================

async function submitAssessment({
  userId,
  attemptId,
  body = {},
}) {
  validateAttemptSubmit(
    String(attemptId),
    body
  );

  let attempt = await getOwnedAttempt({
    userId,
    attemptId,
  });

  attempt =
    await refreshAttemptStatus(attempt);

  // Idempotent submission response.

  if (
    [
      "submitted",
      "grading",
      "passed",
      "failed",
    ].includes(attempt.status)
  ) {
    return {
      attempt: formatAttempt(attempt),
    };
  }

  verifyActiveAttempt(attempt);

  const submitted =
    await CertifyAttempt.findOneAndUpdate(
      {
        _id: attempt._id,

        userId: attempt.userId,

        status: "in_progress",

        expiresAt: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          status: "submitted",

          submittedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

  if (!submitted) {
    throw createAssessmentError(
      "Assessment could not be submitted.",
      409
    );
  }

  return {
    attempt: formatAttempt(submitted),

    message:
      "Assessment submitted successfully.",
  };
}

// ========================================
// CALCULATE ASSESSMENT SCORE
// ========================================

function calculateAssessmentScore(
  questionResults = []
) {
  let mcqTotalMarks = 0;
  let mcqObtainedMarks = 0;

  let codingTotalMarks = 0;
  let codingObtainedMarks = 0;

  for (const result of questionResults) {
    if (
      !["mcq", "code"].includes(result.kind) ||
      result.gradingStatus !== "graded" ||
      !Number.isFinite(result.maximumMarks) ||
      !Number.isFinite(result.obtainedMarks) ||
      result.maximumMarks <= 0 ||
      result.obtainedMarks < 0 ||
      result.obtainedMarks >
        result.maximumMarks
    ) {
      throw createAssessmentError(
        "Invalid or incomplete grading result.",
        500
      );
    }

    if (result.kind === "mcq") {
      mcqTotalMarks +=
        result.maximumMarks;

      mcqObtainedMarks +=
        result.obtainedMarks;
    } else {
      codingTotalMarks +=
        result.maximumMarks;

      codingObtainedMarks +=
        result.obtainedMarks;
    }
  }

  const totalMarks =
    mcqTotalMarks + codingTotalMarks;

  const obtainedMarks =
    mcqObtainedMarks +
    codingObtainedMarks;

  return {
    totalMarks,

    obtainedMarks,

    percentage:
      calculatePercentage(
        obtainedMarks,
        totalMarks
      ),

    mcqTotalMarks,

    mcqObtainedMarks,

    mcqPercentage:
      calculatePercentage(
        mcqObtainedMarks,
        mcqTotalMarks
      ),

    codingTotalMarks,

    codingObtainedMarks,

    codingPercentage:
      calculatePercentage(
        codingObtainedMarks,
        codingTotalMarks
      ),
  };
}

// ========================================
// EVALUATE PASS RULE
// ========================================

function evaluatePassRule(
  score,
  passRule
) {
  if (
    score.totalMarks <= 0 ||
    !Number.isFinite(
      passRule?.minimumPercentage
    )
  ) {
    return false;
  }

  const overallPassed =
    score.obtainedMarks * 100 >=
    passRule.minimumPercentage *
      score.totalMarks;

  const mcqPassed =
    passRule.minimumMcqPercentage == null ||
    (
      score.mcqTotalMarks > 0 &&
      score.mcqObtainedMarks * 100 >=
        passRule.minimumMcqPercentage *
          score.mcqTotalMarks
    );

  const codingPassed =
    passRule.minimumCodingPercentage == null ||
    (
      score.codingTotalMarks > 0 &&
      score.codingObtainedMarks * 100 >=
        passRule.minimumCodingPercentage *
          score.codingTotalMarks
    );

  return (
    overallPassed &&
    mcqPassed &&
    codingPassed
  );
}

// ========================================
// GRADE SNAPSHOT MCQ
// ========================================

function gradeSnapshotMcq({
  snapshot,
  answer,
  maximumMarks,
}) {
  const correct =
    (snapshot.correctOptionIds || [])
      .map(String);

  const validOptions = new Set(
    (snapshot.options || []).map(
      (option) =>
        String(option.optionId)
    )
  );

  if (
    correct.length === 0 ||
    new Set(correct).size !== correct.length ||
    correct.some(
      (id) => !validOptions.has(id)
    ) ||
    (
      !snapshot.allowMultipleAnswers &&
      correct.length !== 1
    )
  ) {
    throw createAssessmentError(
      "Invalid snapshot answer configuration.",
      500
    );
  }

  const selected =
    (answer?.selectedOptionIds || [])
      .map(String);

  const passed =
    selected.length === correct.length &&
    new Set(selected).size ===
      selected.length &&
    selected.every(
      (id) => correct.includes(id)
    );

  return passed ? maximumMarks : 0;
}

// ========================================
// GRADE ASSESSMENT
// TRUSTED INTERNAL WORKER ONLY
// ========================================

async function gradeAssessmentAttempt({
  attemptId,
  snapshotProvider,
  gradingAdapter,
}) {
  const validAttemptId = normalizeId(
    attemptId,
    "attemptId"
  );

  const existing =
    await CertifyAttempt.findById(
      validAttemptId
    )
      .select(
        "+mcqAnswers +codingAnswers"
      )
      .lean();

  if (!existing) {
    throw createAssessmentError(
      "Attempt not found.",
      404
    );
  }

  if (
    ["passed", "failed"]
      .includes(existing.status)
  ) {
    return {
      attempt: formatAttempt(existing),
      score: existing.score,
    };
  }

  if (existing.status !== "submitted") {
    throw createAssessmentError(
      "Attempt is not ready for grading.",
      409
    );
  }

  const assessment =
    await getAttemptAssessment(existing);

  const references =
    assessment.questionSnapshotRefs || [];

  if (references.length === 0) {
    throw createAssessmentError(
      "Assessment has no questions.",
      503
    );
  }

  if (
    references.some(
      (reference) =>
        reference.kind === "code"
    ) &&
    typeof gradingAdapter?.gradeCode
      !== "function"
  ) {
    throw createAssessmentError(
      "Assessment coding judge is unavailable.",
      503
    );
  }

  // Atomically claim the grading job.

  const attempt =
    await CertifyAttempt.findOneAndUpdate(
      {
        _id: validAttemptId,
        status: "submitted",
      },
      {
        $set: {
          status: "grading",
          gradingStartedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select(
        "+mcqAnswers +codingAnswers"
      )
      .lean();

  if (!attempt) {
    throw createAssessmentError(
      "Attempt is already being graded.",
      409
    );
  }

  try {
    const questionResults = [];

    for (const reference of references) {
      const snapshot =
        await loadQuestionSnapshot({
          reference,
          snapshotProvider,
        });

      let obtainedMarks = 0;

      if (reference.kind === "mcq") {
        const answer =
          (attempt.mcqAnswers || [])
            .find(
              (item) =>
                String(item.snapshotId) ===
                String(reference.snapshotId)
            );

        obtainedMarks =
          gradeSnapshotMcq({
            snapshot,
            answer,
            maximumMarks:
              reference.marks,
          });
      } else if (reference.kind === "code") {
        const answer =
          (attempt.codingAnswers || [])
            .find(
              (item) =>
                String(item.snapshotId) ===
                String(reference.snapshotId)
            );

        if (answer?.sourceCode?.trim()) {
          // Existing isolated judge only.
          // Never execute code in Express.

          const result =
            await gradingAdapter.gradeCode({
              userId:
                String(attempt.userId),

              attemptId:
                String(attempt._id),

              assessmentId:
                String(attempt.assessmentId),

              snapshot,

              language: answer.language,

              sourceCode:
                answer.sourceCode,

              maximumMarks:
                reference.marks,

              context:
                "certify-assessment",

              idempotencyKey:
                `${attempt._id}:${reference.snapshotId}`,
            });

          if (
            !result ||
            result.gradingStatus !== "graded" ||
            !Number.isFinite(
              result.obtainedMarks
            )
          ) {
            throw createAssessmentError(
              "Coding evaluation is incomplete.",
              503
            );
          }

          obtainedMarks =
            result.obtainedMarks;
        }
      } else {
        throw createAssessmentError(
          "Unsupported question type.",
          500
        );
      }

      questionResults.push({
        snapshotId:
          reference.snapshotId,

        kind: reference.kind,

        maximumMarks:
          reference.marks,

        obtainedMarks,

        gradingStatus: "graded",

        gradedAt: new Date(),
      });
    }

    const score =
      calculateAssessmentScore(
        questionResults
      );

    const passed =
      evaluatePassRule(
        score,
        assessment.passRule
      );

    const finalAttempt =
      await CertifyAttempt.findOneAndUpdate(
        {
          _id: attempt._id,
          status: "grading",
        },
        {
          $set: {
            status: passed
              ? "passed"
              : "failed",

            questionResults,

            score,

            gradedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

    if (!finalAttempt) {
      throw createAssessmentError(
        "Assessment result could not be saved.",
        409
      );
    }

    return {
      attempt:
        formatAttempt(finalAttempt),

      score,

      passed,
    };
  } catch (error) {
    // Infrastructure errors must not
    // cause a student to fail.

    await CertifyAttempt.updateOne(
      {
        _id: attempt._id,
        status: "grading",
      },
      {
        $set: {
          status: "submitted",
        },

        $unset: {
          gradingStartedAt: 1,
        },
      }
    );

    throw error;
  }
}

// ========================================
// GET ASSESSMENT RESULT
// ========================================

async function getAssessmentResult({
  userId,
  attemptId,
}) {
  let attempt = await getOwnedAttempt({
    userId,
    attemptId,
  });

  attempt =
    await refreshAttemptStatus(attempt);

  const isGraded =
    ["passed", "failed"]
      .includes(attempt.status);

  return {
    attempt: formatAttempt(attempt),

    resultAvailable: isGraded,

    passed:
      attempt.status === "passed",

    score: isGraded
      ? attempt.score
      : null,

    certificateEligible:
      attempt.status === "passed",
  };
}

// ========================================
// EXPORTS
// ========================================

module.exports = {
  ATTEMPT_STATUS,

  createAssessmentError,

  calculatePercentage,

  getRemainingTime,

  formatAssessment,

  formatAttempt,

  formatSafeQuestion,

  getPublishedAssessment,

  verifyAssessmentEligibility,

  checkRetakeEligibility,

  getAssessment,

  startAssessment,

  getAttempt,

  saveAnswer,

  submitAssessment,

  calculateAssessmentScore,

  evaluatePassRule,

  gradeSnapshotMcq,

  gradeAssessmentAttempt,

  getAssessmentResult,
};