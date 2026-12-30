/**
 * Generic Mixed-Format Topic-Flow Engine helpers.
 * Works uniformly for C++, future C courses, or any Admin-created mixed track.
 */

export function buildModuleSteps(module) {
  const topics = module?.topics || [];
  const steps = [];

  topics.forEach((topic) => {
    steps.push({
      id: `${module.id}-${topic.code}-concept`,
      kind: "concept",
      label: "Concept",
      topicCode: topic.code,
      topicTitle: topic.title,
      topic,
    });

    const mcqs = topic.mcqs || [];
    const conceptQs = topic.conceptQuestions || [];
    if (mcqs.length > 0 || conceptQs.length > 0) {
      const label =
        mcqs.length > 0 && conceptQs.length > 0
          ? "MCQs & Concept Qs"
          : mcqs.length > 0
            ? "MCQ Practice"
            : "Concept Qs";

      steps.push({
        id: `${module.id}-${topic.code}-practice`,
        kind: "practice",
        label,
        shortLabel:
          mcqs.length > 0 && conceptQs.length > 0
            ? `${topic.code} MCQs & Concept Qs`
            : mcqs.length > 0
              ? `${topic.code} MCQs`
              : `${topic.code} Concept Qs`,
        topicCode: topic.code,
        topicTitle: topic.title,
        mcqs,
        conceptQuestions: conceptQs,
      });
    }

    const codingQs = topic.codingQuestions || [];
    if (codingQs.length > 0) {
      steps.push({
        id: `${module.id}-${topic.code}-coding`,
        kind: "coding",
        label: "Coding Practice",
        shortLabel: `${topic.code} Coding Qs`,
        topicCode: topic.code,
        topicTitle: topic.title,
        codingQuestions: codingQs,
      });
    }
  });

  steps.push({
    id: `${module.id}-summary`,
    kind: "summary",
    label: "Summary & Task",
    shortLabel: "Summary & Task",
    topicCode: "Summary",
    topicTitle: "Key Points, Common Mistakes & Assignment",
    keyPoints: module?.keyPoints || [],
    commonMistakes: module?.commonMistakes || [],
    assignment: module?.assignment || "",
  });

  return steps;
}

export function isStepCompleted(step, moduleProgress = {}) {
  if (!step) return false;
  const visitedSteps = moduleProgress.visitedSteps || {};
  const mcqAnswers = moduleProgress.mcqAnswers || {};
  const revealedConcepts = moduleProgress.revealedConcepts || {};
  const solvedCoding = moduleProgress.solvedCoding || {};

  if (step.kind === "concept") {
    return Boolean(visitedSteps[step.id]);
  }
  if (step.kind === "practice") {
    const allMcqsCorrect = (step.mcqs || []).every(
      (q) => mcqAnswers[q.id]?.isCorrect
    );
    const allConceptsChecked = (step.conceptQuestions || []).every(
      (cq) => revealedConcepts[cq.id]
    );
    return (
      ((step.mcqs?.length || 0) > 0 || (step.conceptQuestions?.length || 0) > 0) &&
      allMcqsCorrect &&
      allConceptsChecked
    );
  }
  if (step.kind === "coding") {
    return (
      (step.codingQuestions?.length || 0) > 0 &&
      step.codingQuestions.every((cq) => solvedCoding[cq.id])
    );
  }
  if (step.kind === "summary") {
    return Boolean(moduleProgress.assignmentDone || visitedSteps[step.id]);
  }
  return false;
}

export function computeModuleStats(module, moduleProgress = {}) {
  const steps = buildModuleSteps(module);
  const topics = module?.topics || [];

  const topicCoveredMap = {};
  topics.forEach((t) => {
    const topicSteps = steps.filter((s) => s.topicCode === t.code);
    const anyDone = topicSteps.some((s) => isStepCompleted(s, moduleProgress));
    topicCoveredMap[t.code] = anyDone;
  });

  const topicsCovered = Object.values(topicCoveredMap).filter(Boolean).length;

  const conceptSteps = steps.filter((s) => s.kind === "concept");
  const mcqSteps = steps.filter((s) => s.kind === "practice");
  const codingSteps = steps.filter((s) => s.kind === "coding");
  const summaryStep = steps.find((s) => s.kind === "summary");

  const partChecks = [
    conceptSteps.length > 0 &&
      conceptSteps.every((s) => isStepCompleted(s, moduleProgress)),
    mcqSteps.length === 0 ||
      mcqSteps.every((s) => isStepCompleted(s, moduleProgress)),
    codingSteps.length === 0 ||
      codingSteps.every((s) => isStepCompleted(s, moduleProgress)),
    isStepCompleted(summaryStep, moduleProgress),
  ];

  const partsCompleted = partChecks.filter(Boolean).length;
  const completedStepsCount = steps.filter((s) =>
    isStepCompleted(s, moduleProgress)
  ).length;
  const isCompleted = partsCompleted === 4;

  return {
    steps,
    topicCoveredMap,
    topicsCovered,
    totalTopics: topics.length,
    partsCompleted,
    totalParts: 4,
    completedStepsCount,
    totalSteps: steps.length,
    isCompleted,
  };
}

export function computeTrackStats(track, mixedProgress = {}) {
  const modules = track?.modules || [];
  let completedModules = 0;
  let totalSteps = 0;
  let completedSteps = 0;

  modules.forEach((mod) => {
    const stats = computeModuleStats(mod, mixedProgress[mod.id] || {});
    if (stats.isCompleted) completedModules += 1;
    totalSteps += stats.totalSteps;
    completedSteps += stats.completedStepsCount;
  });

  const percent =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return {
    totalModules: modules.length,
    completedModules,
    totalSteps,
    completedSteps,
    percent,
  };
}

export function normalizeModule(mod, index) {
  const number = index + 1;
  const title = mod?.title || `Module ${number}`;
  return {
    ...mod,
    id: mod?.id || `mod-${number}`,
    number,
    slugPrefix: `${String(number).padStart(2, "0")}_${title}`,
    title,
    learningObjectives: Array.isArray(mod?.learningObjectives)
      ? mod.learningObjectives
      : [],
    topics: Array.isArray(mod?.topics)
      ? mod.topics.map((t, tIdx) => ({
          ...t,
          code: t?.code || `${number}.${tIdx + 1}`,
          title: t?.title || `Topic ${number}.${tIdx + 1}`,
          paragraphs: Array.isArray(t?.paragraphs) ? t.paragraphs : [],
          examples: Array.isArray(t?.examples) ? t.examples : [],
          mcqs: Array.isArray(t?.mcqs) ? t.mcqs : [],
          conceptQuestions: Array.isArray(t?.conceptQuestions)
            ? t.conceptQuestions
            : [],
          codingQuestions: Array.isArray(t?.codingQuestions)
            ? t.codingQuestions
            : [],
        }))
      : [],
    keyPoints: Array.isArray(mod?.keyPoints) ? mod.keyPoints : [],
    commonMistakes: Array.isArray(mod?.commonMistakes)
      ? mod.commonMistakes
      : [],
    assignment: mod?.assignment || "",
  };
}

export function convertClassicLessonsToMixedModules(track, lessonsMap = {}) {
  const rawLessons = Array.isArray(track?.lessons)
    ? track.lessons
    : (track?.lessonOrder || []).map((id) => lessonsMap[id]).filter(Boolean);

  return rawLessons.map((lesson, idx) => {
    const modNum = idx + 1;
    const modId = lesson._id || `${track._id || "track"}-mod-${modNum}`;
    const sections = lesson.content?.sections || [];
    const mcqs = lesson.practice?.mcqs || [];
    const coding = lesson.practice?.coding || null;
    const topics = [];

    if (sections.length > 0) {
      sections.forEach((sec, sIdx) => {
        const isFirst = sIdx === 0;
        const isLast = sIdx === sections.length - 1;
        const cleanTitle = (sec.heading || lesson.title).replace(
          /^\d+\.\s*/,
          ""
        );

        topics.push({
          code: `${modNum}.${sIdx + 1}`,
          title: cleanTitle,
          paragraphs: [
            ...(isFirst && lesson.content?.overview
              ? [lesson.content.overview]
              : []),
            ...(sec.body ? [sec.body] : []),
          ],
          examples: sec.code
            ? [
                {
                  title: `Example: ${cleanTitle}`,
                  code: sec.code,
                },
              ]
            : [],
          mcqs: isFirst
            ? mcqs.map((q, qIdx) => ({
                id: q._id || `${modId}-mcq-${qIdx + 1}`,
                number: qIdx + 1,
                difficulty: "Basic",
                question: q.prompt || q.question,
                options: q.options || [],
                correctIndex: Number(q.correctIndex) || 0,
                explanation: q.explanation || "",
              }))
            : [],
          conceptQuestions: [],
          codingQuestions:
            isLast && coding
              ? [
                  {
                    id: coding._id || `${modId}-code-1`,
                    number: 1,
                    difficulty: track?.difficulty || "Medium",
                    prompt: `${coding.title}: ${coding.prompt}`,
                    starterCode: coding.starterCode || "",
                  },
                ]
              : [],
        });
      });
    } else {
      topics.push({
        code: `${modNum}.1`,
        title: lesson.title || `Core Concept ${modNum}`,
        paragraphs: lesson.content?.overview ? [lesson.content.overview] : [],
        examples: [],
        mcqs: mcqs.map((q, qIdx) => ({
          id: q._id || `${modId}-mcq-${qIdx + 1}`,
          number: qIdx + 1,
          difficulty: "Basic",
          question: q.prompt || q.question,
          options: q.options || [],
          correctIndex: Number(q.correctIndex) || 0,
          explanation: q.explanation || "",
        })),
        conceptQuestions: [],
        codingQuestions: coding
          ? [
              {
                id: coding._id || `${modId}-code-1`,
                number: 1,
                difficulty: track?.difficulty || "Medium",
                prompt: `${coding.title}: ${coding.prompt}`,
                starterCode: coding.starterCode || "",
              },
            ]
          : [],
      });
    }

    return normalizeModule(
      {
        id: modId,
        title: lesson.title,
        topicsCoveredSummary: lesson.moduleKey || lesson.title,
        learningObjectives: lesson.content?.keyTakeaways || [],
        topics,
        keyPoints: lesson.content?.keyTakeaways || [],
        commonMistakes: [
          `Skipping boundary & invariant checks in ${lesson.title}.`,
        ],
        assignment: `Review ${lesson.title}, answer all inline checks, and implement the practice task cleanly.`,
      },
      idx
    );
  });
}

export function ensureTrackHasMixedModules(track, lessonsMap = {}) {
  if (!track) return null;
  const existingModules =
    Array.isArray(track.modules) && track.modules.length > 0
      ? track.modules.map((m, i) => normalizeModule(m, i))
      : convertClassicLessonsToMixedModules(track, lessonsMap);

  return {
    ...track,
    learningMode: "mixed",
    language: track.language || "javascript",
    modules: existingModules,
    lessonOrder: existingModules.map((m) => m.id),
  };
}
