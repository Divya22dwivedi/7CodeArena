// ========================================
// 7CODEARENA CERTIFY VALIDATOR
// ========================================

// ========================================
// CUSTOM VALIDATION ERROR
// ========================================

class CertifyValidationError extends Error {
  constructor(message, field = null) {
    super(message);

    this.name = "CertifyValidationError";
    this.statusCode = 400;
    this.status = 400;
    this.field = field;
    this.code = "CERTIFY_VALIDATION_ERROR";
  }
}

// ========================================
// COMMON VALIDATION HELPERS
// ========================================

function validateObject(data, field = "body") {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    ![Object.prototype, null].includes(
      Object.getPrototypeOf(data)
    )
  ) {
    throw new CertifyValidationError(
      `${field} must be a valid object.`,
      field
    );
  }

  return data;
}

// Reject fields that are not explicitly allowed
function validateAllowedFields(
  data,
  allowedFields,
  field = "body"
) {
  validateObject(data, field);

  const invalidFields = Object.keys(data).filter(
    (key) => !allowedFields.includes(key)
  );

  if (invalidFields.length > 0) {
    throw new CertifyValidationError(
      `Unexpected fields: ${invalidFields.join(", ")}`,
      field
    );
  }

  return true;
}

// Validate required fields
function validateRequiredFields(data, requiredFields) {
  validateObject(data);

  for (const field of requiredFields) {
    if (
      !Object.prototype.hasOwnProperty.call(data, field) ||
      data[field] === undefined ||
      data[field] === null
    ) {
      throw new CertifyValidationError(
        `${field} is required.`,
        field
      );
    }
  }

  return true;
}

// Validate string
function validateString(
  value,
  field,
  minLength = 1,
  maxLength = 500
) {
  if (typeof value !== "string") {
    throw new CertifyValidationError(
      `${field} must be a string.`,
      field
    );
  }

  const result = value.trim();

  if (
    result.length < minLength ||
    result.length > maxLength
  ) {
    throw new CertifyValidationError(
      `${field} must contain between ${minLength} and ${maxLength} characters.`,
      field
    );
  }

  return result;
}

// Validate integer
function validateInteger(
  value,
  field,
  min = 0,
  max = Number.MAX_SAFE_INTEGER
) {
  if (
    !Number.isSafeInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new CertifyValidationError(
      `${field} must be an integer between ${min} and ${max}.`,
      field
    );
  }

  return value;
}

// Validate boolean
function validateBoolean(value, field) {
  if (typeof value !== "boolean") {
    throw new CertifyValidationError(
      `${field} must be true or false.`,
      field
    );
  }

  return value;
}

// Validate allowed values
function validateEnum(value, allowedValues, field) {
  if (!allowedValues.includes(value)) {
    throw new CertifyValidationError(
      `Invalid ${field}. Allowed values: ${allowedValues.join(", ")}.`,
      field
    );
  }

  return value;
}

// Validate array
function validateArray(
  value,
  field,
  minLength = 0,
  maxLength = 500
) {
  if (
    !Array.isArray(value) ||
    value.length < minLength ||
    value.length > maxLength
  ) {
    throw new CertifyValidationError(
      `${field} must be an array containing between ${minLength} and ${maxLength} items.`,
      field
    );
  }

  return value;
}

// Validate percentage
function validatePercentage(value, field) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new CertifyValidationError(
      `${field} must be between 0 and 100.`,
      field
    );
  }

  return value;
}

// Prevent duplicate values
function validateUnique(values, field) {
  if (new Set(values).size !== values.length) {
    throw new CertifyValidationError(
      `${field} contains duplicate values.`,
      field
    );
  }

  return values;
}

// ========================================
// MONGODB OBJECT ID VALIDATION
// ========================================

function isValidObjectId(value) {
  return (
    typeof value === "string" &&
    /^[a-fA-F0-9]{24}$/.test(value)
  );
}

function validateObjectId(value, field = "id") {
  if (!isValidObjectId(value)) {
    throw new CertifyValidationError(
      `Invalid ${field}.`,
      field
    );
  }

  return value.toLowerCase();
}

// Validate multiple MongoDB IDs
function validateObjectIdArray(values, field) {
  validateArray(values, field);

  const ids = values.map((value) =>
    validateObjectId(value, field)
  );

  return validateUnique(ids, field);
}

// ========================================
// SLUG VALIDATION
// ========================================

function validateSlug(value) {
  const slug = validateString(
    value,
    "slug",
    1,
    150
  ).toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new CertifyValidationError(
      "Slug can contain lowercase letters, numbers and hyphens.",
      "slug"
    );
  }

  return slug;
}

// ========================================
// PAGINATION VALIDATION
// ========================================

function validatePagination(query = {}) {
  validateAllowedFields(query, ["page", "limit"]);

  const page = String(query.page ?? "1");
  const limit = String(query.limit ?? "10");

  if (
    !["string", "number"].includes(
      typeof (query.page ?? "1")
    ) ||
    !["string", "number"].includes(
      typeof (query.limit ?? "10")
    ) ||
    !/^[1-9]\d{0,5}$/.test(page) ||
    !/^[1-9]\d{0,2}$/.test(limit)
  ) {
    throw new CertifyValidationError(
      "Invalid pagination parameters.",
      "pagination"
    );
  }

  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  validateInteger(pageNumber, "page", 1, 100000);
  validateInteger(limitNumber, "limit", 1, 100);

  return {
    page: pageNumber,
    limit: limitNumber,
    skip: (pageNumber - 1) * limitNumber,
  };
}

// ========================================
// TRACK CREATION VALIDATION
// ========================================

function validateTrack(data, partial = false) {
  validateAllowedFields(data, [
    "title",
    "slug",
    "description",
    "thumbnail",
    "version",
    "courseId",
    "difficulty",
    "prerequisites",
  ]);

  if (!partial) {
    validateRequiredFields(data, [
      "title",
      "slug",
    ]);
  }

  if (Object.keys(data).length === 0) {
    throw new CertifyValidationError(
      "Track details are required."
    );
  }

  const result = {};

  if (data.title !== undefined) {
    result.title = validateString(
      data.title,
      "title",
      1,
      150
    );
  }

  if (data.slug !== undefined) {
    result.slug = validateSlug(data.slug);
  }

  if (data.description !== undefined) {
    result.description = validateString(
      data.description,
      "description",
      0,
      3000
    );
  }

  if (data.thumbnail !== undefined) {
    result.thumbnail = validateString(
      data.thumbnail,
      "thumbnail",
      0,
      2000
    );
  }

  if (data.version !== undefined) {
    result.version = validateInteger(
      data.version,
      "version",
      1
    );
  }

  if (data.courseId !== undefined) {
    result.courseId =
      data.courseId === null
        ? null
        : validateObjectId(data.courseId, "courseId");
  }

  if (data.difficulty !== undefined) {
    result.difficulty = validateEnum(
      data.difficulty,
      ["beginner", "intermediate", "advanced"],
      "difficulty"
    );
  }

  if (data.prerequisites !== undefined) {
    result.prerequisites = validateObjectIdArray(
      data.prerequisites,
      "prerequisites"
    );
  }

  return result;
}

// ========================================
// TRACK STATUS VALIDATION
// ========================================

function validateTrackStatus(data) {
  validateAllowedFields(data, ["status"]);

  return {
    status: validateEnum(
      data.status,
      ["published", "retired"],
      "status"
    ),
  };
}

// ========================================
// LESSON CONTENT VALIDATION
// ========================================

function validateLessonContent(content) {
  validateArray(content, "content", 0, 200);

  const blocks = content.map((block) => {
    validateAllowedFields(block, [
      "type",
      "title",
      "content",
      "language",
      "order",
    ]);

    validateRequiredFields(block, [
      "type",
      "content",
      "order",
    ]);

    validateEnum(
      block.type,
      [
        "heading",
        "paragraph",
        "code",
        "image",
        "example",
        "note",
        "warning",
        "output",
      ],
      "content.type"
    );

    validateInteger(
      block.order,
      "content.order",
      1
    );

    if (
      typeof block.content !== "string" ||
      !block.content.trim() ||
      block.content.length > 50000
    ) {
      throw new CertifyValidationError(
        "Invalid lesson content.",
        "content"
      );
    }

    return {
      type: block.type,

      title: validateString(
        block.title ?? "",
        "content.title",
        0,
        200
      ),

      // Preserve original code indentation
      content: block.content,

      language: validateString(
        block.language ?? "",
        "content.language",
        0,
        50
      ),

      order: block.order,
    };
  });

  validateUnique(
    blocks.map((block) => block.order),
    "content.order"
  );

  return blocks;
}

// ========================================
// VISUALIZATION VALIDATION
// ========================================

function validateVisualizationConfig(data) {
  validateAllowedFields(data, [
    "enabled",
    "type",
    "title",
    "description",
    "sourceCode",
    "steps",
  ]);

  const enabled = validateBoolean(
    data.enabled ?? false,
    "enabled"
  );

  const type = validateEnum(
    data.type ?? "none",
    [
      "none",
      "code-execution",
      "flowchart",
      "memory",
      "diagram",
      "animation",
      "algorithm",
    ],
    "visualization.type"
  );

  if (enabled && type === "none") {
    throw new CertifyValidationError(
      "Enabled visualization requires a type."
    );
  }

  const sourceCode = data.sourceCode ?? "";

  if (
    typeof sourceCode !== "string" ||
    sourceCode.length > 50000
  ) {
    throw new CertifyValidationError(
      "Invalid visualization source code."
    );
  }

  const steps = validateArray(
    data.steps ?? [],
    "steps",
    0,
    200
  ).map((step) => {
    validateAllowedFields(step, [
      "stepNumber",
      "title",
      "explanation",
      "highlightedLines",
      "output",
      "variables",
    ]);

    const lines = validateArray(
      step.highlightedLines ?? [],
      "highlightedLines",
      0,
      500
    ).map((line) =>
      validateInteger(line, "line", 1)
    );

    const variables = validateArray(
      step.variables ?? [],
      "variables",
      0,
      100
    ).map((variable) => {
      validateAllowedFields(variable, [
        "name",
        "value",
        "dataType",
      ]);

      return {
        name: validateString(
          variable.name,
          "variable.name",
          1,
          100
        ),

        value: validateString(
          variable.value,
          "variable.value",
          1,
          1000
        ),

        dataType: validateString(
          variable.dataType ?? "",
          "variable.dataType",
          0,
          100
        ),
      };
    });

    const output = step.output ?? "";

    if (
      typeof output !== "string" ||
      output.length > 10000
    ) {
      throw new CertifyValidationError(
        "Invalid visualization output."
      );
    }

    return {
      stepNumber: validateInteger(
        step.stepNumber,
        "stepNumber",
        1
      ),

      title: validateString(
        step.title,
        "step.title",
        1,
        200
      ),

      explanation: validateString(
        step.explanation,
        "step.explanation",
        1,
        5000
      ),

      highlightedLines: lines,
      output,
      variables,
    };
  });

  validateUnique(
    steps.map((step) => step.stepNumber),
    "stepNumber"
  );

  return {
    enabled,
    type,

    title: validateString(
      data.title ?? "",
      "visualization.title",
      0,
      200
    ),

    description: validateString(
      data.description ?? "",
      "visualization.description",
      0,
      5000
    ),

    sourceCode,
    steps,
  };
}

// ========================================
// PRACTICE REFERENCE VALIDATION
// ========================================

function validatePracticeRefs(items) {
  validateArray(items, "practiceRefs", 0, 500);

  const refs = items.map((item) => {
    validateAllowedFields(item, [
      "kind",
      "itemId",
      "order",
      "isRequired",
    ]);

    return {
      kind: validateEnum(
        item.kind,
        ["mcq", "code"],
        "kind"
      ),

      itemId: validateObjectId(
        item.itemId,
        "itemId"
      ),

      order: validateInteger(
        item.order,
        "order",
        1
      ),

      isRequired: validateBoolean(
        item.isRequired ?? true,
        "isRequired"
      ),
    };
  });

  validateUnique(
    refs.map((item) => `${item.kind}:${item.itemId}`),
    "practiceRefs"
  );

  validateUnique(
    refs.map((item) => item.order),
    "practiceRefs.order"
  );

  return refs;
}

// ========================================
// LESSON COMPLETION RULE VALIDATION
// ========================================

function validateCompletionRule(data) {
  validateAllowedFields(data, [
    "requireRead",
    "requireVisualization",
    "requirePractice",
    "minimumPracticePercentage",
  ]);

  return {
    requireRead: validateBoolean(
      data.requireRead ?? true,
      "requireRead"
    ),

    requireVisualization: validateBoolean(
      data.requireVisualization ?? false,
      "requireVisualization"
    ),

    requirePractice: validateBoolean(
      data.requirePractice ?? false,
      "requirePractice"
    ),

    minimumPracticePercentage: validatePercentage(
      data.minimumPracticePercentage ?? 0,
      "minimumPracticePercentage"
    ),
  };
}

// ========================================
// COMPLETE LESSON VALIDATION
// ========================================

function validateLesson(data) {
  validateAllowedFields(data, [
    "moduleKey",
    "moduleTitle",
    "title",
    "slug",
    "description",
    "order",
    "estimatedMinutes",
    "learningObjectives",
    "content",
    "courseLessonRef",
    "visualizationSpec",
    "practiceRefs",
    "completionRule",
  ]);

  const result = {
    moduleKey: validateString(
      data.moduleKey,
      "moduleKey",
      1,
      100
    ).toLowerCase(),

    moduleTitle: validateString(
      data.moduleTitle,
      "moduleTitle",
      1,
      200
    ),

    title: validateString(
      data.title,
      "title",
      1,
      200
    ),

    slug: validateSlug(data.slug),

    description: validateString(
      data.description ?? "",
      "description",
      0,
      3000
    ),

    order: validateInteger(
      data.order,
      "order",
      1
    ),

    learningObjectives: validateArray(
      data.learningObjectives ?? [],
      "learningObjectives",
      0,
      100
    ).map((objective) =>
      validateString(
        objective,
        "learningObjective",
        1,
        500
      )
    ),

    content: validateLessonContent(
      data.content ?? []
    ),

    courseLessonRef:
      data.courseLessonRef == null
        ? null
        : validateObjectId(
            data.courseLessonRef,
            "courseLessonRef"
          ),

    visualizationSpec: validateVisualizationConfig(
      data.visualizationSpec ?? {}
    ),

    practiceRefs: validatePracticeRefs(
      data.practiceRefs ?? []
    ),

    completionRule: validateCompletionRule(
      data.completionRule ?? {}
    ),
  };

  if (data.estimatedMinutes !== undefined) {
    result.estimatedMinutes = validateInteger(
      data.estimatedMinutes,
      "estimatedMinutes",
      1
    );
  }

  if (
    result.completionRule.requireVisualization &&
    !result.visualizationSpec.enabled
  ) {
    throw new CertifyValidationError(
      "Required visualization must be enabled."
    );
  }

  if (
    result.completionRule.requirePractice &&
    result.practiceRefs.length === 0
  ) {
    throw new CertifyValidationError(
      "Required practice must contain questions."
    );
  }

  return result;
}

// ========================================
// ENROLLMENT VALIDATION
// ========================================

function validateEnrollment(trackId, body = {}) {
  // Student identity comes from authentication
  validateAllowedFields(body, []);

  return {
    trackId: validateObjectId(trackId, "trackId"),
  };
}

// ========================================
// LEARNING PROGRESS VALIDATION
// ========================================

function validateProgressUpdate(data) {
  validateAllowedFields(data, [
    "event",
    "lastActiveTab",
  ]);

  const result = {
    event: validateEnum(
      data.event,
      ["visit", "read", "visualized"],
      "event"
    ),
  };

  if (data.lastActiveTab !== undefined) {
    result.lastActiveTab = validateEnum(
      data.lastActiveTab,
      ["learn", "visualize", "practice"],
      "lastActiveTab"
    );
  }

  return result;
}

// ========================================
// MCQ OPTION VALIDATION
// ========================================

function validateSelectedOptions(options) {
  const selected = validateArray(
    options,
    "selectedOptionIds",
    1,
    100
  ).map((option) =>
    validateString(
      option,
      "selectedOptionId",
      1,
      100
    )
  );

  return validateUnique(
    selected,
    "selectedOptionIds"
  );
}

// ========================================
// PRACTICE MCQ VALIDATION
// ========================================

function validateMcqSubmission(data) {
  validateAllowedFields(data, [
    "questionId",
    "selectedOptionIds",
  ]);

  return {
    questionId: validateObjectId(
      data.questionId,
      "questionId"
    ),

    selectedOptionIds: validateSelectedOptions(
      data.selectedOptionIds
    ),
  };
}

// ========================================
// SOURCE CODE VALIDATION
// ========================================

function validateSourceCode(
  sourceCode,
  allowEmpty = false
) {
  if (
    typeof sourceCode !== "string" ||
    sourceCode.length > 100000 ||
    (!allowEmpty && !sourceCode.trim())
  ) {
    throw new CertifyValidationError(
      "Invalid source code. Maximum length is 100000 characters.",
      "sourceCode"
    );
  }

  // Preserve indentation and whitespace
  return sourceCode;
}

// ========================================
// PROGRAMMING LANGUAGE VALIDATION
// ========================================

function validateLanguage(language) {
  const value = validateString(
    language,
    "language",
    1,
    50
  ).toLowerCase();

  if (!/^[a-z0-9+#._-]+$/.test(value)) {
    throw new CertifyValidationError(
      "Invalid programming language.",
      "language"
    );
  }

  return value;
}

// ========================================
// PRACTICE CODING VALIDATION
// ========================================

function validateCodeSubmission(data) {
  validateAllowedFields(data, [
    "problemId",
    "language",
    "sourceCode",
  ]);

  return {
    problemId: validateObjectId(
      data.problemId,
      "problemId"
    ),

    language: validateLanguage(data.language),

    sourceCode: validateSourceCode(
      data.sourceCode
    ),
  };
}

// ========================================
// ASSESSMENT PASS RULE VALIDATION
// ========================================

function validatePassRule(data) {
  validateAllowedFields(data, [
    "minimumPercentage",
    "minimumMcqPercentage",
    "minimumCodingPercentage",
  ]);

  return {
    minimumPercentage: validatePercentage(
      data.minimumPercentage,
      "minimumPercentage"
    ),

    minimumMcqPercentage:
      data.minimumMcqPercentage == null
        ? null
        : validatePercentage(
            data.minimumMcqPercentage,
            "minimumMcqPercentage"
          ),

    minimumCodingPercentage:
      data.minimumCodingPercentage == null
        ? null
        : validatePercentage(
            data.minimumCodingPercentage,
            "minimumCodingPercentage"
          ),
  };
}

// ========================================
// ASSESSMENT RETAKE POLICY VALIDATION
// ========================================

function validateRetakePolicy(data) {
  validateAllowedFields(data, [
    "allowRetake",
    "maxAttempts",
    "cooldownMinutes",
  ]);

  const allowRetake = validateBoolean(
    data.allowRetake,
    "allowRetake"
  );

  const maxAttempts = validateInteger(
    data.maxAttempts,
    "maxAttempts",
    1
  );

  const cooldownMinutes = validateInteger(
    data.cooldownMinutes,
    "cooldownMinutes",
    0
  );

  if (
    !allowRetake &&
    (maxAttempts !== 1 || cooldownMinutes !== 0)
  ) {
    throw new CertifyValidationError(
      "Disabled retakes require one attempt and zero cooldown."
    );
  }

  if (allowRetake && maxAttempts < 2) {
    throw new CertifyValidationError(
      "Enabled retakes require at least two attempts."
    );
  }

  return {
    allowRetake,
    maxAttempts,
    cooldownMinutes,
  };
}

// ========================================
// ASSESSMENT CONFIGURATION VALIDATION
// ========================================

function validateAssessment(data) {
  validateAllowedFields(data, [
    "trackId",
    "title",
    "description",
    "instructions",
    "version",
    "durationMinutes",
    "passRule",
    "retakePolicy",
    "questions",
  ]);

  const questions = validateArray(
    data.questions ?? [],
    "questions",
    0,
    500
  ).map((question) => {
    validateAllowedFields(question, [
      "kind",
      "sourceQuestionId",
      "marks",
      "order",
    ]);

    return {
      kind: validateEnum(
        question.kind,
        ["mcq", "code"],
        "kind"
      ),

      sourceQuestionId: validateObjectId(
        question.sourceQuestionId,
        "sourceQuestionId"
      ),

      marks: validateInteger(
        question.marks,
        "marks",
        1
      ),

      order: validateInteger(
        question.order,
        "order",
        1
      ),
    };
  });

  validateUnique(
    questions.map(
      (question) =>
        `${question.kind}:${question.sourceQuestionId}`
    ),
    "questions"
  );

  validateUnique(
    questions.map((question) => question.order),
    "questions.order"
  );

  return {
    trackId: validateObjectId(
      data.trackId,
      "trackId"
    ),

    title: validateString(
      data.title,
      "title",
      1,
      200
    ),

    description: validateString(
      data.description ?? "",
      "description",
      0,
      3000
    ),

    version: validateInteger(
      data.version ?? 1,
      "version",
      1
    ),

    durationMinutes: validateInteger(
      data.durationMinutes,
      "durationMinutes",
      1,
      1000000
    ),

    instructions: validateArray(
      data.instructions ?? [],
      "instructions",
      0,
      100
    ).map((instruction) =>
      validateString(
        instruction,
        "instruction",
        1,
        1000
      )
    ),

    passRule: validatePassRule(
      data.passRule
    ),

    retakePolicy: validateRetakePolicy(
      data.retakePolicy
    ),

    questions,
  };
}

// ========================================
// EXAMINATION ANSWER VALIDATION
// ========================================

function validateAttemptAnswer(data) {
  validateObject(data);

  const kind = validateEnum(
    data.kind,
    ["mcq", "code"],
    "kind"
  );

  const snapshotId = validateObjectId(
    data.snapshotId,
    "snapshotId"
  );

  // MCQ examination answer
  if (kind === "mcq") {
    validateAllowedFields(data, [
      "kind",
      "snapshotId",
      "selectedOptionIds",
    ]);

    // Empty selection allows clearing an answer
    const options = validateArray(
      data.selectedOptionIds,
      "selectedOptionIds",
      0,
      100
    );

    return {
      kind,
      snapshotId,

      selectedOptionIds:
        options.length === 0
          ? []
          : validateSelectedOptions(options),
    };
  }

  // Coding examination answer
  validateAllowedFields(data, [
    "kind",
    "snapshotId",
    "language",
    "sourceCode",
  ]);

  return {
    kind,
    snapshotId,

    language: validateLanguage(
      data.language
    ),

    sourceCode: validateSourceCode(
      data.sourceCode,
      true
    ),
  };
}

// ========================================
// EXAMINATION START VALIDATION
// ========================================

function validateAttemptStart(
  assessmentId,
  body = {}
) {
  validateAllowedFields(body, []);

  return {
    assessmentId: validateObjectId(
      assessmentId,
      "assessmentId"
    ),
  };
}

// ========================================
// EXAMINATION SUBMIT VALIDATION
// ========================================

function validateAttemptSubmit(
  attemptId,
  body = {}
) {
  validateAllowedFields(body, []);

  return {
    attemptId: validateObjectId(
      attemptId,
      "attemptId"
    ),
  };
}

// ========================================
// CERTIFICATE ID VALIDATION
// ========================================

function validateCertificateId(value) {
  if (
    typeof value !== "string" ||
    !/^7CA-[A-F0-9]{32}$/.test(value)
  ) {
    throw new CertifyValidationError(
      "Invalid certificate ID.",
      "certificateId"
    );
  }

  return value;
}

// ========================================
// CERTIFICATE REVOCATION VALIDATION
// ========================================

function validateCertificateRevocation(data) {
  validateAllowedFields(data, [
    "revocationReason",
  ]);

  return {
    revocationReason: validateString(
      data.revocationReason,
      "revocationReason",
      1,
      1000
    ),
  };
}

// ========================================
// EXPORT VALIDATORS
// ========================================

module.exports = {
  // Error class
  CertifyValidationError,

  // Common helpers
  validateObject,
  validateAllowedFields,
  validateRequiredFields,
  validateString,
  validateInteger,
  validateBoolean,
  validateEnum,
  validateArray,
  validatePercentage,
  validateUnique,

  // Identifiers
  isValidObjectId,
  validateObjectId,
  validateObjectIdArray,
  validateSlug,

  // Pagination
  validatePagination,

  // Track
  validateTrack,
  validateTrackStatus,

  // Lesson
  validateLesson,
  validateLessonContent,
  validateVisualizationConfig,
  validatePracticeRefs,
  validateCompletionRule,

  // Learning
  validateEnrollment,
  validateProgressUpdate,

  // Practice
  validateSelectedOptions,
  validateMcqSubmission,
  validateCodeSubmission,
  validateSourceCode,
  validateLanguage,

  // Assessment
  validatePassRule,
  validateRetakePolicy,
  validateAssessment,

  // Attempt
  validateAttemptStart,
  validateAttemptAnswer,
  validateAttemptSubmit,

  // Certificate
  validateCertificateId,
  validateCertificateRevocation,
};