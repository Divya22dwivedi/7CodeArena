// ========================================
// 7CODEARENA CERTIFY
// LEARNING ENGINE - LESSON CONTENT SERVICE
// ========================================

const CertifyTrack = require(
  "../../../models/certifyTrackModel"
);

const CertifyLesson = require(
  "../../../models/certifyLessonModel"
);

const CertifyEnrollment = require(
  "../../../models/certifyEnrollmentModel"
);

const CertifyProgress = require(
  "../../../models/certifyProgressModel"
);

const {
  validateObjectId,
  validateLessonContent,
  validatePagination,
} = require("../../../utils/certifyValidator");

// ========================================
// SERVICE ERROR HELPER
// ========================================

function createServiceError(
  message,
  statusCode = 400,
  code = "CERTIFY_LESSON_ERROR"
) {
  const error = new Error(message);

  error.name = "CertifyLessonError";
  error.statusCode = statusCode;
  error.status = statusCode;
  error.code = code;

  return error;
}

// ========================================
// NORMALIZE MONGODB ID
// ========================================

function normalizeId(value, field) {
  return validateObjectId(
    String(value ?? ""),
    field
  );
}

// ========================================
// GET PUBLISHED TRACK
// ========================================

async function getPublishedTrack(trackId) {
  const validTrackId = normalizeId(
    trackId,
    "trackId"
  );

  const track = await CertifyTrack.findOne({
    _id: validTrackId,
    status: "published",
  })
    .select(
      "_id title slug version courseId " +
      "lessonOrder prerequisites status"
    )
    .lean();

  if (!track) {
    throw createServiceError(
      "Certification track is unavailable.",
      404,
      "CERTIFY_TRACK_NOT_FOUND"
    );
  }

  return track;
}

// ========================================
// GET STUDENT ENROLLMENT
// ========================================

async function getStudentEnrollment(
  userId,
  trackId
) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validTrackId = normalizeId(
    trackId,
    "trackId"
  );

  const enrollment =
    await CertifyEnrollment.findOne({
      userId: validUserId,
      trackId: validTrackId,
      status: {
        $in: ["active", "completed"],
      },
    })
      .select(
        "_id userId trackId status " +
        "enrolledAt completedAt"
      )
      .lean();

  if (!enrollment) {
    throw createServiceError(
      "You must enroll in this track to access lessons.",
      403,
      "CERTIFY_ENROLLMENT_REQUIRED"
    );
  }

  return enrollment;
}

// ========================================
// VERIFY TRACK ACCESS
// ========================================

async function verifyTrackAccess({
  userId,
  trackId,
  checkEntitlement,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const track = await getPublishedTrack(
    trackId
  );

  const enrollment = await getStudentEnrollment(
    validUserId,
    track._id
  );

  if (typeof checkEntitlement === "function") {
    const allowed = await checkEntitlement({
      userId: validUserId,
      track,
      enrollment,
    });

    if (allowed !== true) {
      throw createServiceError(
        "You do not have access to this track.",
        403,
        "CERTIFY_ACCESS_DENIED"
      );
    }
  } else if (
    track.courseId ||
    track.prerequisites?.length > 0
  ) {
    throw createServiceError(
      "Track entitlement verification is unavailable.",
      503,
      "CERTIFY_ENTITLEMENT_UNAVAILABLE"
    );
  }

  return {
    track,
    enrollment,
  };
}

// ========================================
// FORMAT LEARNING OBJECTIVES
// ========================================

function formatLearningObjectives(
  objectives = []
) {
  if (!Array.isArray(objectives)) {
    return [];
  }

  return objectives
    .filter(
      (objective) =>
        typeof objective === "string" &&
        objective.trim().length > 0
    )
    .map((objective) => objective.trim());
}

// ========================================
// FORMAT LESSON CONTENT BLOCKS
// ========================================

function formatContentBlocks(content = []) {
  if (!Array.isArray(content)) {
    throw createServiceError(
      "Invalid lesson content configuration.",
      500,
      "CERTIFY_INVALID_CONTENT"
    );
  }

  const blocks = content.map((block) => ({
    type: block.type,
    title: block.title ?? "",
    content: block.content,
    language: block.language ?? "",
    order: block.order,
  }));

  const validatedBlocks =
    validateLessonContent(blocks);

  return validatedBlocks.sort(
    (a, b) => a.order - b.order
  );
}

// ========================================
// FORMAT LESSON SUMMARY
// ========================================

function formatLessonSummary(lesson) {
  return {
    lessonId: String(lesson._id),

    moduleKey: lesson.moduleKey,

    moduleTitle: lesson.moduleTitle,

    title: lesson.title,

    slug: lesson.slug,

    description: lesson.description || "",

    order: lesson.order,

    estimatedMinutes:
      lesson.estimatedMinutes ?? null,
  };
}

// ========================================
// FORMAT STUDENT PROGRESS
// ========================================

function formatStudentProgress(progress) {
  if (!progress) {
    return {
      isRead: false,
      isVisualized: false,
      isCompleted: false,

      readAt: null,
      visualizedAt: null,
      completedAt: null,

      passedPracticeCount: 0,

      lastVisitedAt: null,
      lastActiveTab: "learn",
    };
  }

  return {
    isRead: Boolean(progress.readAt),

    isVisualized: Boolean(
      progress.visualizedAt
    ),

    isCompleted: Boolean(
      progress.completedAt
    ),

    readAt: progress.readAt ?? null,

    visualizedAt:
      progress.visualizedAt ?? null,

    completedAt:
      progress.completedAt ?? null,

    passedPracticeCount:
      progress.practicePassedRefs?.length ?? 0,

    lastVisitedAt:
      progress.lastVisitedAt ?? null,

    lastActiveTab:
      progress.lastActiveTab ?? "learn",
  };
}

// ========================================
// GET LESSON PROGRESS
// ========================================

async function getLessonProgress(
  enrollmentId,
  lessonId
) {
  const validEnrollmentId = normalizeId(
    enrollmentId,
    "enrollmentId"
  );

  const validLessonId = normalizeId(
    lessonId,
    "lessonId"
  );

  const progress = await CertifyProgress.findOne({
    enrollmentId: validEnrollmentId,
    lessonId: validLessonId,
  })
    .select(
      "readAt visualizedAt completedAt " +
      "practicePassedRefs lastVisitedAt lastActiveTab"
    )
    .lean();

  return formatStudentProgress(progress);
}

// ========================================
// VERIFY LESSON MEMBERSHIP
// ========================================

function verifyLessonMembership(
  track,
  lessonId
) {
  const validLessonId = normalizeId(
    lessonId,
    "lessonId"
  );

  const lessonIds = (
    track.lessonOrder || []
  ).map((id) => String(id));

  if (!lessonIds.includes(validLessonId)) {
    throw createServiceError(
      "Lesson is unavailable in this track.",
      404,
      "CERTIFY_LESSON_NOT_IN_TRACK"
    );
  }

  return true;
}

// ========================================
// RESOLVE LESSON CONTENT
// ========================================

async function resolveLessonContent({
  lesson,
  track,
  userId,
  resolveCourseLesson,
}) {
  // Prefer certification lesson content
  if (
    Array.isArray(lesson.content) &&
    lesson.content.length > 0
  ) {
    return formatContentBlocks(
      lesson.content
    );
  }

  // Existing course content integration
  if (lesson.courseLessonRef) {
    if (
      !track.courseId ||
      typeof resolveCourseLesson !== "function"
    ) {
      throw createServiceError(
        "Course lesson integration is unavailable.",
        503,
        "CERTIFY_COURSE_CONTENT_UNAVAILABLE"
      );
    }

    const courseContent =
      await resolveCourseLesson({
        userId,

        courseId: String(track.courseId),

        courseLessonId: String(
          lesson.courseLessonRef
        ),

        trackId: String(track._id),
      });

    if (
      !Array.isArray(courseContent) ||
      courseContent.length === 0
    ) {
      throw createServiceError(
        "Referenced course lesson is unavailable.",
        404,
        "CERTIFY_COURSE_LESSON_NOT_FOUND"
      );
    }

    return formatContentBlocks(
      courseContent
    );
  }

  throw createServiceError(
    "Lesson content is unavailable.",
    404,
    "CERTIFY_CONTENT_NOT_FOUND"
  );
}

// ========================================
// LESSON NAVIGATION
// ========================================

async function getLessonNavigation(
  track,
  currentLessonId
) {
  const lessonIds = (
    track.lessonOrder || []
  ).map((id) => String(id));

  const currentIndex = lessonIds.indexOf(
    String(currentLessonId)
  );

  if (currentIndex === -1) {
    throw createServiceError(
      "Lesson navigation is unavailable.",
      404,
      "CERTIFY_NAVIGATION_NOT_FOUND"
    );
  }

  const previousId =
    currentIndex > 0
      ? lessonIds[currentIndex - 1]
      : null;

  const nextId =
    currentIndex < lessonIds.length - 1
      ? lessonIds[currentIndex + 1]
      : null;

  const adjacentIds = [
    previousId,
    nextId,
  ].filter(Boolean);

  let adjacentLessons = [];

  if (adjacentIds.length > 0) {
    adjacentLessons =
      await CertifyLesson.find({
        _id: {
          $in: adjacentIds,
        },
        trackId: track._id,
      })
        .select(
          "_id title slug moduleKey " +
          "moduleTitle order"
        )
        .lean();
  }

  function findLesson(id) {
    if (!id) {
      return null;
    }

    const lesson = adjacentLessons.find(
      (item) => String(item._id) === id
    );

    if (!lesson) {
      return null;
    }

    return {
      lessonId: String(lesson._id),
      title: lesson.title,
      slug: lesson.slug,
      moduleKey: lesson.moduleKey,
      moduleTitle: lesson.moduleTitle,
      order: lesson.order,
    };
  }

  return {
    currentPosition: currentIndex + 1,

    totalLessons: lessonIds.length,

    isFirstLesson: currentIndex === 0,

    isLastLesson:
      currentIndex === lessonIds.length - 1,

    previousLesson: findLesson(previousId),

    nextLesson: findLesson(nextId),
  };
}

// ========================================
// GET ALL TRACK LESSONS
// ========================================

async function getTrackLessons({
  userId,
  trackId,
  query = {},
  checkEntitlement,
}) {
  const { page, limit, skip } =
    validatePagination(query);

  const { track, enrollment } =
    await verifyTrackAccess({
      userId,
      trackId,
      checkEntitlement,
    });

  const orderedLessonIds =
    track.lessonOrder || [];

  const totalLessons =
    orderedLessonIds.length;

  const pageLessonIds =
    orderedLessonIds.slice(
      skip,
      skip + limit
    );

  const [lessons, progressRecords] =
    await Promise.all([
      CertifyLesson.find({
        trackId: track._id,

        _id: {
          $in: pageLessonIds,
        },
      })
        .select(
          "_id moduleKey moduleTitle title slug " +
          "description order estimatedMinutes"
        )
        .lean(),

      CertifyProgress.find({
        enrollmentId: enrollment._id,

        lessonId: {
          $in: pageLessonIds,
        },
      })
        .select(
          "lessonId readAt visualizedAt completedAt " +
          "practicePassedRefs lastVisitedAt lastActiveTab"
        )
        .lean(),
    ]);

  const lessonMap = new Map(
    lessons.map((lesson) => [
      String(lesson._id),
      lesson,
    ])
  );

  const progressMap = new Map(
    progressRecords.map((progress) => [
      String(progress.lessonId),
      progress,
    ])
  );

  const orderedLessons = pageLessonIds
    .map((id) => {
      const lessonId = String(id);

      const lesson = lessonMap.get(
        lessonId
      );

      if (!lesson) {
        return null;
      }

      return {
        ...formatLessonSummary(lesson),

        progress: formatStudentProgress(
          progressMap.get(lessonId)
        ),
      };
    })
    .filter(Boolean);

  return {
    track: {
      trackId: String(track._id),
      title: track.title,
      slug: track.slug,
      version: track.version,
    },

    enrollment: {
      enrollmentId: String(enrollment._id),
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
      completedAt: enrollment.completedAt,
    },

    lessons: orderedLessons,

    pagination: {
      page,
      limit,
      totalLessons,

      totalPages: Math.ceil(
        totalLessons / limit
      ),

      hasNextPage:
        skip + limit < totalLessons,

      hasPreviousPage: page > 1,
    },
  };
}

// ========================================
// GET COMPLETE LESSON CONTENT
// ========================================

async function getLessonContent({
  userId,
  lessonId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validLessonId = normalizeId(
    lessonId,
    "lessonId"
  );

  const lessonReference =
    await CertifyLesson.findById(
      validLessonId
    )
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

  // Verify lesson belongs to track
  verifyLessonMembership(
    track,
    validLessonId
  );

  const lesson = await CertifyLesson.findOne({
    _id: validLessonId,
    trackId: track._id,
  })
    .select(
      "_id trackId moduleKey moduleTitle title " +
      "slug description order estimatedMinutes " +
      "learningObjectives content courseLessonRef " +
      "completionRule visualizationSpec.enabled " +
      "practiceRefs.kind"
    )
    .lean();

  if (!lesson) {
    throw createServiceError(
      "Lesson content not found.",
      404,
      "CERTIFY_LESSON_NOT_FOUND"
    );
  }

  const [content, navigation, progress] =
    await Promise.all([
      resolveLessonContent({
        lesson,
        track,
        userId: validUserId,
        resolveCourseLesson,
      }),

      getLessonNavigation(
        track,
        validLessonId
      ),

      getLessonProgress(
        enrollment._id,
        validLessonId
      ),
    ]);

  const practiceRefs =
    lesson.practiceRefs || [];

  const completionRule =
    lesson.completionRule || {};

  return {
    track: {
      trackId: String(track._id),
      title: track.title,
      slug: track.slug,
      version: track.version,
    },

    enrollment: {
      enrollmentId: String(enrollment._id),
      status: enrollment.status,
    },

    lesson: {
      ...formatLessonSummary(lesson),

      learningObjectives:
        formatLearningObjectives(
          lesson.learningObjectives
        ),

      content,

      completionRule: {
        requireRead:
          completionRule.requireRead ?? true,

        requireVisualization:
          completionRule.requireVisualization ??
          false,

        requirePractice:
          completionRule.requirePractice ??
          false,

        minimumPracticePercentage:
          completionRule.minimumPracticePercentage ??
          0,
      },
    },

    availableTabs: {
      learn: true,

      visualize: Boolean(
        lesson.visualizationSpec?.enabled
      ),

      practice: practiceRefs.length > 0,
    },

    practiceSummary: {
      totalQuestions: practiceRefs.length,

      totalMcqs: practiceRefs.filter(
        (item) => item.kind === "mcq"
      ).length,

      totalCodingProblems: practiceRefs.filter(
        (item) => item.kind === "code"
      ).length,
    },

    navigation,

    progress,
  };
}

// ========================================
// GET FIRST LESSON
// ========================================

async function getFirstLesson({
  userId,
  trackId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const { track } = await verifyTrackAccess({
    userId,
    trackId,
    checkEntitlement,
  });

  const firstLessonId =
    track.lessonOrder?.[0];

  if (!firstLessonId) {
    throw createServiceError(
      "No lessons are available in this track.",
      404,
      "CERTIFY_TRACK_EMPTY"
    );
  }

  return getLessonContent({
    userId,

    lessonId: String(firstLessonId),

    checkEntitlement,

    resolveCourseLesson,
  });
}

// ========================================
// RESUME LEARNING
// ========================================

async function resumeLearning({
  userId,
  trackId,
  checkEntitlement,
  resolveCourseLesson,
}) {
  const { track, enrollment } =
    await verifyTrackAccess({
      userId,
      trackId,
      checkEntitlement,
    });

  const lastProgress =
    await CertifyProgress.findOne({
      enrollmentId: enrollment._id,

      lessonId: {
        $in: track.lessonOrder || [],
      },

      lastVisitedAt: {
        $ne: null,
      },
    })
      .sort({
        lastVisitedAt: -1,
        _id: -1,
      })
      .select(
        "lessonId lastActiveTab lastVisitedAt"
      )
      .lean();

  const lessonId =
    lastProgress?.lessonId ||
    track.lessonOrder?.[0];

  if (!lessonId) {
    throw createServiceError(
      "No lessons are available in this track.",
      404,
      "CERTIFY_TRACK_EMPTY"
    );
  }

  const result = await getLessonContent({
    userId,

    lessonId: String(lessonId),

    checkEntitlement,

    resolveCourseLesson,
  });

  const previousTab =
    lastProgress?.lastActiveTab || "learn";

  const activeTab =
    result.availableTabs[previousTab] === true
      ? previousTab
      : "learn";

  return {
    ...result,

    resume: {
      lessonId: String(lessonId),

      activeTab,

      lastVisitedAt:
        lastProgress?.lastVisitedAt ?? null,
    },
  };
}

// ========================================
// EXPORT LESSON CONTENT SERVICE
// ========================================

module.exports = {
  createServiceError,

  getPublishedTrack,

  getStudentEnrollment,

  verifyTrackAccess,

  verifyLessonMembership,

  formatLearningObjectives,

  formatContentBlocks,

  formatLessonSummary,

  formatStudentProgress,

  getLessonProgress,

  getLessonNavigation,

  getTrackLessons,

  getLessonContent,

  getFirstLesson,

  resumeLearning,
};