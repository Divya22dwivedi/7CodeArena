// ========================================
// 7CODEARENA CERTIFY
// UNIFIED LEARNING ENGINE SERVICE
// ========================================

const CertifyTrack = require(
  "../../models/certifyTrackModel"
);

const CertifyLesson = require(
  "../../models/certifyLessonModel"
);

const CertifyEnrollment = require(
  "../../models/certifyEnrollmentModel"
);

const CertifyProgress = require(
  "../../models/certifyProgressModel"
);

const {
  validateObjectId,
  validateEnrollment,
  validateProgressUpdate,
} = require("../../utils/certifyValidator");

const lessonContent = require(
  "./learning/lessonContent"
);

const visualizationConfig = require(
  "./learning/visualizationConfig"
);

const practiceActions = require(
  "./learning/practiceActions"
);

const {
  createServiceError,
  getPublishedTrack,
  verifyTrackAccess,
  verifyLessonMembership,
  formatStudentProgress,
} = lessonContent;

// ========================================
// CONSTANTS
// ========================================

const LEARNING_TABS = Object.freeze([
  "learn",
  "visualize",
  "practice",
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
// CHECK ENROLLMENT ENTITLEMENT
// ========================================

async function verifyEnrollmentEligibility({
  userId,
  track,
  checkEntitlement,
}) {
  if (
    typeof checkEntitlement === "function"
  ) {
    const allowed = await checkEntitlement({
      userId,
      track,
    });

    if (allowed !== true) {
      throw createServiceError(
        "You are not eligible to enroll in this track.",
        403,
        "CERTIFY_ENROLLMENT_DENIED"
      );
    }

    return true;
  }

  if (
    track.courseId ||
    track.prerequisites?.length > 0
  ) {
    throw createServiceError(
      "Track entitlement verification is unavailable.",
      503,
      "CERTIFY_ENTITLEMENT_UNAVAILABLE"
    );
  }

  return true;
}

// ========================================
// FORMAT ENROLLMENT
// ========================================

function formatEnrollment(enrollment) {
  return {
    enrollmentId: String(enrollment._id),

    userId: String(enrollment.userId),

    trackId: String(enrollment.trackId),

    status: enrollment.status,

    enrolledAt:
      enrollment.enrolledAt ?? null,

    completedAt:
      enrollment.completedAt ?? null,
  };
}

// ========================================
// ENROLL STUDENT IN TRACK
// ========================================

async function enrollInTrack({
  userId,
  trackId,
  body = {},
  checkEntitlement,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validTrackId = normalizeId(
    trackId,
    "trackId"
  );

  validateEnrollment(
    validTrackId,
    body
  );

  const track = await getPublishedTrack(
    validTrackId
  );

  await verifyEnrollmentEligibility({
    userId: validUserId,
    track,
    checkEntitlement,
  });

  if (!track.lessonOrder?.length) {
    throw createServiceError(
      "This track does not contain any lessons.",
      409,
      "CERTIFY_TRACK_EMPTY"
    );
  }

  const filter = {
    userId: validUserId,
    trackId: validTrackId,
  };

  let enrollment;

  try {
    enrollment =
      await CertifyEnrollment.findOneAndUpdate(
        filter,
        {
          $setOnInsert: {
            userId: validUserId,

            trackId: validTrackId,

            status: "active",

            enrolledAt: new Date(),
          },
        },
        {
          upsert: true,

          new: true,

          runValidators: true,

          setDefaultsOnInsert: true,
        }
      ).lean();
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    enrollment =
      await CertifyEnrollment.findOne(
        filter
      ).lean();
  }

  if (!enrollment) {
    throw createServiceError(
      "Enrollment could not be created.",
      500,
      "CERTIFY_ENROLLMENT_ERROR"
    );
  }

  return {
    track: {
      trackId: String(track._id),

      title: track.title,

      slug: track.slug,

      version: track.version,
    },

    enrollment:
      formatEnrollment(enrollment),

    firstLessonId: String(
      track.lessonOrder[0]
    ),

    totalLessons:
      track.lessonOrder.length,
  };
}

// ========================================
// GET AUTHORIZED LESSON CONTEXT
// ========================================

async function getLearningContext({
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
      "completionRule practiceRefs " +
      "visualizationSpec.enabled"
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

    lesson,

    track,

    enrollment,
  };
}

// ========================================
// ENSURE PROGRESS RECORD EXISTS
// ========================================

async function ensureProgressRecord(
  context
) {
  const filter = {
    enrollmentId:
      context.enrollment._id,

    lessonId:
      context.lessonId,
  };

  try {
    await CertifyProgress.updateOne(
      filter,
      {
        $setOnInsert: {
          enrollmentId:
            context.enrollment._id,

          lessonId:
            context.lessonId,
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

  return CertifyProgress.findOne(
    filter
  ).lean();
}

// ========================================
// GET AVAILABLE LEARNING TABS
// ========================================

function getAvailableTabs(lesson) {
  return {
    learn: true,

    visualize: Boolean(
      lesson.visualizationSpec?.enabled
    ),

    practice:
      (lesson.practiceRefs || []).length > 0,
  };
}

// ========================================
// CALCULATE LESSON COMPLETION
// PURE SERVER-SIDE FUNCTION
// ========================================

function calculateLessonCompletion(
  lesson,
  progress = {}
) {
  progress = progress || {};

  const rule =
    lesson.completionRule || {};

  const practiceRefs =
    lesson.practiceRefs || [];

  const passedRefs =
    progress.practicePassedRefs || [];

  const practiceSummary =
    practiceActions.formatPracticeSummary(
      practiceRefs,
      passedRefs
    );

  const readRequired =
    rule.requireRead ?? true;

  const visualizationRequired =
    rule.requireVisualization ?? false;

  const practiceRequired =
    rule.requirePractice ?? false;

  const minimumPracticePercentage =
    rule.minimumPracticePercentage ?? 0;

  const readSatisfied =
    !readRequired ||
    Boolean(progress.readAt);

  const visualizationSatisfied =
    !visualizationRequired ||
    (
      lesson.visualizationSpec?.enabled === true &&
      Boolean(progress.visualizedAt)
    );

  // Compare exact counts instead of a
  // rounded percentage.

  const percentageSatisfied =
    practiceSummary.totalItems > 0 &&
    (
      practiceSummary.passedItems * 100 >=
      minimumPracticePercentage *
      practiceSummary.totalItems
    );

  const practiceSatisfied =
    !practiceRequired ||
    (
      practiceSummary.totalItems > 0 &&

      practiceSummary.passedItems > 0 &&

      practiceSummary.allRequiredPassed &&

      percentageSatisfied
    );

  const isCompleted =
    readSatisfied &&
    visualizationSatisfied &&
    practiceSatisfied;

  return {
    isCompleted,

    requirements: {
      read: {
        required: readRequired,

        satisfied: readSatisfied,
      },

      visualization: {
        required: visualizationRequired,

        satisfied:
          visualizationSatisfied,
      },

      practice: {
        required: practiceRequired,

        satisfied:
          practiceSatisfied,

        minimumPercentage:
          minimumPracticePercentage,

        currentPercentage:
          practiceSummary.percentage,
      },
    },

    practiceSummary,
  };
}

// ========================================
// SYNCHRONIZE LESSON COMPLETION
// ========================================

async function synchronizeLessonCompletion(
  context
) {
  const progress =
    await ensureProgressRecord(context);

  if (!progress) {
    throw createServiceError(
      "Progress record is unavailable.",
      500,
      "CERTIFY_PROGRESS_ERROR"
    );
  }

  const completion =
    calculateLessonCompletion(
      context.lesson,
      progress
    );

  // Completion is monotonic for an
  // immutable published lesson version.

  if (
    completion.isCompleted &&
    !progress.completedAt
  ) {
    await CertifyProgress.updateOne(
      {
        _id: progress._id,

        completedAt: null,
      },
      {
        $set: {
          completedAt: new Date(),
        },
      },
      {
        runValidators: true,
      }
    );
  }

  const updatedProgress =
    await CertifyProgress.findById(
      progress._id
    ).lean();

  return {
    progress:
      formatStudentProgress(
        updatedProgress
      ),

    completion:
      calculateLessonCompletion(
        context.lesson,
        updatedProgress
      ),
  };
}

// ========================================
// CALCULATE TRACK PROGRESS
// ========================================

async function calculateTrackProgress({
  track,
  enrollment,
}) {
  const lessonIds =
    track.lessonOrder || [];

  const totalLessons =
    lessonIds.length;

  // Confirm all configured lessons exist
  // and belong to this track.

  const existingLessons =
    await CertifyLesson.countDocuments({
      _id: {
        $in: lessonIds,
      },

      trackId: track._id,
    });

  if (existingLessons !== totalLessons) {
    throw createServiceError(
      "Track lesson configuration is invalid.",
      500,
      "CERTIFY_INVALID_TRACK_CONFIG"
    );
  }

  const completedLessons =
    await CertifyProgress.countDocuments({
      enrollmentId: enrollment._id,

      lessonId: {
        $in: lessonIds,
      },

      completedAt: {
        $ne: null,
      },
    });

  const percentage =
    totalLessons === 0
      ? 0
      : Number(
          (
            completedLessons /
            totalLessons *
            100
          ).toFixed(2)
        );

  return {
    trackId: String(track._id),

    enrollmentId: String(
      enrollment._id
    ),

    totalLessons,

    completedLessons,

    remainingLessons:
      totalLessons - completedLessons,

    percentage,

    isCompleted:
      totalLessons > 0 &&
      completedLessons === totalLessons,
  };
}

// ========================================
// SYNCHRONIZE TRACK COMPLETION
// ========================================

async function synchronizeTrackCompletion({
  track,
  enrollment,
}) {
  const trackProgress =
    await calculateTrackProgress({
      track,
      enrollment,
    });

  if (trackProgress.isCompleted) {
    await CertifyEnrollment.updateOne(
      {
        _id: enrollment._id,

        userId: enrollment.userId,

        trackId: track._id,

        status: "active",
      },
      {
        $set: {
          status: "completed",

          completedAt: new Date(),
        },
      },
      {
        runValidators: true,
      }
    );
  }

  const updatedEnrollment =
    await CertifyEnrollment.findById(
      enrollment._id
    ).lean();

  if (!updatedEnrollment) {
    throw createServiceError(
      "Enrollment is unavailable.",
      404,
      "CERTIFY_ENROLLMENT_NOT_FOUND"
    );
  }

  return {
    ...trackProgress,

    enrollmentStatus:
      updatedEnrollment.status,

    completedAt:
      updatedEnrollment.completedAt ??
      null,
  };
}

// ========================================
// SYNCHRONIZE ALL LEARNING PROGRESS
// ========================================

async function synchronizeLearningProgress(
  context
) {
  const lessonResult =
    await synchronizeLessonCompletion(
      context
    );

  const trackProgress =
    await synchronizeTrackCompletion({
      track: context.track,

      enrollment: context.enrollment,
    });

  return {
    lessonId: context.lessonId,

    ...lessonResult,

    trackProgress,
  };
}

// ========================================
// UPDATE STUDENT LEARNING PROGRESS
// ========================================

async function updateLessonProgress({
  userId,
  lessonId,
  body,
  checkEntitlement,
}) {
  const data =
    validateProgressUpdate(body);

  const context =
    await getLearningContext({
      userId,

      lessonId,

      checkEntitlement,
    });

  const availableTabs =
    getAvailableTabs(
      context.lesson
    );

  if (
    data.lastActiveTab &&
    !availableTabs[data.lastActiveTab]
  ) {
    throw createServiceError(
      "This learning tab is unavailable.",
      400,
      "CERTIFY_TAB_UNAVAILABLE"
    );
  }

  if (
    data.event === "visualized" &&
    !availableTabs.visualize
  ) {
    throw createServiceError(
      "Visualization is unavailable.",
      400,
      "CERTIFY_VISUALIZATION_UNAVAILABLE"
    );
  }

  const progress =
    await ensureProgressRecord(context);

  if (!progress) {
    throw createServiceError(
      "Progress record is unavailable.",
      500,
      "CERTIFY_PROGRESS_ERROR"
    );
  }

  const now = new Date();

  const updateFields = {};

  if (data.lastActiveTab) {
    updateFields.lastActiveTab =
      data.lastActiveTab;
  }

  if (data.event === "read") {
    updateFields.lastActiveTab =
      data.lastActiveTab || "learn";

    // Preserve the first read timestamp.

    await CertifyProgress.updateOne(
      {
        _id: progress._id,

        readAt: null,
      },
      {
        $set: {
          readAt: now,
        },
      },
      {
        runValidators: true,
      }
    );
  }

  if (data.event === "visualized") {
    updateFields.lastActiveTab =
      data.lastActiveTab || "visualize";

    // Preserve first visualization timestamp.

    await CertifyProgress.updateOne(
      {
        _id: progress._id,

        visualizedAt: null,
      },
      {
        $set: {
          visualizedAt: now,
        },
      },
      {
        runValidators: true,
      }
    );
  }

  const update = {
    $max: {
      lastVisitedAt: now,
    },
  };

  if (
    Object.keys(updateFields).length > 0
  ) {
    update.$set = updateFields;
  }

  await CertifyProgress.updateOne(
    {
      _id: progress._id,
    },
    update,
    {
      runValidators: true,
    }
  );

  return synchronizeLearningProgress(
    context
  );
}

// ========================================
// GET UNIFIED LESSON WORKSPACE
// ========================================

async function getLessonWorkspace({
  userId,
  lessonId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const context =
    await getLearningContext({
      userId,

      lessonId,

      checkEntitlement,
    });

  const [learning, visual] =
    await Promise.all([
      lessonContent.getLessonContent({
        userId,

        lessonId,

        checkEntitlement,

        resolveCourseLesson,
      }),

      visualizationConfig.getLessonVisualization({
        userId,

        lessonId,

        checkEntitlement,
      }),
    ]);

  const progress =
    await CertifyProgress.findOne({
      enrollmentId:
        context.enrollment._id,

      lessonId:
        context.lessonId,
    }).lean();

  const completion =
    calculateLessonCompletion(
      context.lesson,

      progress || {}
    );

  return {
    ...learning,

    visualization:
      visual.visualization,

    completion,

    progress:
      formatStudentProgress(progress),
  };
}

// ========================================
// GET TRACK LESSONS
// ========================================

async function getTrackLessons(params) {
  return lessonContent.getTrackLessons(
    params
  );
}

// ========================================
// GET FIRST LESSON WORKSPACE
// ========================================

async function getFirstLessonWorkspace({
  userId,
  trackId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const { track } =
    await verifyTrackAccess({
      userId,

      trackId,

      checkEntitlement,
    });

  const firstLessonId =
    track.lessonOrder?.[0];

  if (!firstLessonId) {
    throw createServiceError(
      "No lessons are available.",
      404,
      "CERTIFY_TRACK_EMPTY"
    );
  }

  return getLessonWorkspace({
    userId,

    lessonId: String(firstLessonId),

    checkEntitlement,

    resolveCourseLesson,
  });
}

// ========================================
// RESUME LEARNING WORKSPACE
// ========================================

async function resumeLearning({
  userId,
  trackId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const result =
    await lessonContent.resumeLearning({
      userId,

      trackId,

      checkEntitlement,

      resolveCourseLesson,
    });

  const workspace =
    await getLessonWorkspace({
      userId,

      lessonId:
        result.resume.lessonId,

      checkEntitlement,

      resolveCourseLesson,
    });

  return {
    ...workspace,

    resume: result.resume,
  };
}

// ========================================
// GET LESSON PRACTICE
// ========================================

async function getLessonPractice(params) {
  return practiceActions.getLessonPractice(
    params
  );
}

// ========================================
// SUBMIT MCQ ANSWER
// ========================================

async function submitMcqAnswer(params) {
  const result =
    await practiceActions.submitMcqAnswer(
      params
    );

  const context =
    await getLearningContext({
      userId: params.userId,

      lessonId: params.lessonId,

      checkEntitlement:
        params.checkEntitlement,
    });

  const learningProgress =
    await synchronizeLearningProgress(
      context
    );

  return {
    ...result,

    learningProgress,
  };
}

// ========================================
// SUBMIT CODING SOLUTION
// ========================================

async function submitCodingSolution(params) {
  const result =
    await practiceActions.submitCodingSolution(
      params
    );

  const context =
    await getLearningContext({
      userId: params.userId,

      lessonId: params.lessonId,

      checkEntitlement:
        params.checkEntitlement,
    });

  const learningProgress =
    await synchronizeLearningProgress(
      context
    );

  return {
    ...result,

    learningProgress,
  };
}

// ========================================
// GET OWN PRACTICE SUBMISSION
// ========================================

async function getPracticeSubmission(
  params
) {
  const result =
    await practiceActions.getPracticeSubmission(
      params
    );

  const context =
    await getLearningContext({
      userId: params.userId,

      lessonId: result.lessonId,

      checkEntitlement:
        params.checkEntitlement,
    });

  const learningProgress =
    await synchronizeLearningProgress(
      context
    );

  return {
    ...result,

    learningProgress,
  };
}

// ========================================
// GET STUDENT TRACK PROGRESS
// ========================================

async function getStudentTrackProgress({
  userId,
  trackId,
  checkEntitlement,
}) {
  const { track, enrollment } =
    await verifyTrackAccess({
      userId,

      trackId,

      checkEntitlement,
    });

  const progress =
    await calculateTrackProgress({
      track,

      enrollment,
    });

  return {
    ...progress,

    enrollmentStatus:
      enrollment.status,

    completedAt:
      enrollment.completedAt ?? null,
  };
}

// ========================================
// EXPORT UNIFIED LEARNING SERVICE
// ========================================

module.exports = {
  LEARNING_TABS,

  enrollInTrack,

  getLearningContext,

  getAvailableTabs,

  calculateLessonCompletion,

  synchronizeLessonCompletion,

  calculateTrackProgress,

  synchronizeTrackCompletion,

  synchronizeLearningProgress,

  updateLessonProgress,

  getLessonWorkspace,

  getTrackLessons,

  getFirstLessonWorkspace,

  resumeLearning,

  getLessonPractice,

  submitMcqAnswer,

  submitCodingSolution,

  getPracticeSubmission,

  getStudentTrackProgress,
};