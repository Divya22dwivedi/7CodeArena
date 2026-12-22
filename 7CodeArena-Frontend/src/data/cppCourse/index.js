import { modules1to4 } from "./modules1to4.js";
import { modules5to8 } from "./modules5to8.js";
import { modules9to12 } from "./modules9to12.js";

export const CPP_COURSE_META = {
  slug: "cpp-programming",
  title: "C++ Programming (Complete Course)",
  subtitle: "Module-wise Documentation (Mixed Format) • Based on CodeHelp (Love Babbar)",
  preparedBy: "Divya Dwivedi",
  totalExamples: 51,
  totalMcqs: 138,
  totalConceptQs: 68,
  totalCodingQs: 86,
};

export const CPP_MODULES = [...modules1to4, ...modules5to8, ...modules9to12];

/**
 * Expands a module into ordered interactive steps matching the learning flow UI:
 * Concept -> (MCQs / Concept Qs if present) -> (Coding Qs if present) -> ... -> Summary & Task.
 */
export function buildModuleSteps(module) {
  const steps = [];

  module.topics.forEach((topic) => {
    steps.push({
      id: `${module.id}-${topic.id}-concept`,
      type: "concept",
      badge: "Concept",
      shortLabel: `${topic.id} ${topic.title}`,
      topicId: topic.id,
      topicTitle: topic.title,
      topic,
    });

    const mcqCount = topic.mcqs?.length || 0;
    const cqCount = topic.conceptQuestions?.length || 0;

    if (mcqCount > 0 || cqCount > 0) {
      let shortLabel = `${topic.id} MCQs`;
      let badge = "MCQ Practice";

      if (mcqCount > 0 && cqCount > 0) {
        shortLabel = `${topic.id} MCQs & Concept Qs`;
        badge = "MCQ & Concept Qs";
      } else if (cqCount > 0) {
        shortLabel = `${topic.id} Concept Qs`;
        badge = "Concept Practice";
      }

      steps.push({
        id: `${module.id}-${topic.id}-practice`,
        type: "practice",
        badge,
        shortLabel,
        topicId: topic.id,
        topicTitle: topic.title,
        mcqs: topic.mcqs || [],
        conceptQuestions: topic.conceptQuestions || [],
      });
    }

    if ((topic.codingQuestions?.length || 0) > 0) {
      steps.push({
        id: `${module.id}-${topic.id}-coding`,
        type: "coding",
        badge: "Coding Practice",
        shortLabel: `${topic.id} Coding Qs`,
        topicId: topic.id,
        topicTitle: topic.title,
        codingQuestions: topic.codingQuestions,
      });
    }
  });

  steps.push({
    id: `${module.id}-summary`,
    type: "summary",
    badge: "Summary & Task",
    shortLabel: "Summary & Task",
    topicId: "summary",
    topicTitle: "Key Points, Common Mistakes & Assignment",
    keyPoints: module.keyPoints || [],
    commonMistakes: module.commonMistakes || [],
    assignment: module.assignment || "",
  });

  return steps;
}

/**
 * Computes the 4-part completion breakdown for a module:
 * 1) Concepts covered  2) MCQs solved  3) Concept Qs reviewed  4) Coding Qs & Assignment done
 */
export function getModulePartsStatus(module, progress) {
  const visitedConcepts = progress.visitedSteps || {};
  const solvedMcqs = progress.solvedMcqs || {};
  const reviewedCqs = progress.reviewedCqs || {};
  const completedCoding = progress.completedCoding || {};
  const completedAssignments = progress.completedAssignments || {};

  const steps = buildModuleSteps(module);
  const conceptSteps = steps.filter((s) => s.type === "concept");
  const allMcqs = module.topics.flatMap((t) => t.mcqs || []);
  const allCqs = module.topics.flatMap((t) => t.conceptQuestions || []);
  const allCoding = module.topics.flatMap((t) => t.codingQuestions || []);

  const conceptsDone =
    conceptSteps.length > 0 && conceptSteps.every((s) => Boolean(visitedConcepts[s.id]));
  const mcqsDone =
    allMcqs.length === 0 || allMcqs.every((q) => solvedMcqs[q.id] === q.correctIndex);
  const cqsDone =
    allCqs.length === 0 || allCqs.every((cq) => Boolean(reviewedCqs[cq.id]));
  const codingAndTaskDone =
    (allCoding.length === 0 || allCoding.every((c) => Boolean(completedCoding[c.id]))) &&
    Boolean(completedAssignments[`m${module.id}-assignment`]);

  const parts = [conceptsDone, mcqsDone, cqsDone, codingAndTaskDone];
  const completedPartsCount = parts.filter(Boolean).length;

  return {
    parts,
    completedPartsCount,
    totalParts: 4,
    isModuleCompleted: completedPartsCount === 4,
  };
}
