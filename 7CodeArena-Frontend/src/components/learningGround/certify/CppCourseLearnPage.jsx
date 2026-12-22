import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Helmet } from "react-helmet-async";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Flag,
  GitBranch,
  Lightbulb,
  ListChecks,
  Menu,
  Search,
  Sparkles,
  Target,
  Terminal,
  X,
} from "lucide-react";
import {
  CPP_COURSE_META,
  CPP_MODULES,
  buildModuleSteps,
  getModulePartsStatus,
} from "../../../data/cppCourse";
import CertificateModal from "./CertificateModal";

const STORAGE_KEY = "7codearena_certify_cpp_progress_v1";

const DEFAULT_PROGRESS = {
  activeModuleId: 1,
  activeStepIndex: 0,
  visitedSteps: { "1-1.1-concept": true },
  solvedMcqs: {},
  wrongMcqAttempts: {},
  reviewedCqs: {},
  revealedCqs: {},
  completedCoding: {},
  codingDrafts: {},
  completedAssignments: {},
  assignmentDrafts: {},
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      visitedSteps: {
        ...DEFAULT_PROGRESS.visitedSteps,
        ...(parsed.visitedSteps || {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const STARTER_CPP = `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`;

const DIFFICULTY_STYLES = {
  Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Hard: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function CppCourseLearnPage() {
  const navigate = useNavigate();

  const [progress, setProgress] = useState(loadProgress);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showObjectives, setShowObjectives] = useState(false);
  const [showTopicFlow, setShowTopicFlow] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);
  const [certModalOpen, setCertModalOpen] = useState(false);

  // Persist progress in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const activeModule = useMemo(
    () => CPP_MODULES.find((m) => m.id === progress.activeModuleId) || CPP_MODULES[0],
    [progress.activeModuleId]
  );

  const steps = useMemo(() => buildModuleSteps(activeModule), [activeModule]);

  const safeStepIndex = Math.min(Math.max(0, progress.activeStepIndex), steps.length - 1);
  const currentStep = steps[safeStepIndex];
  const prevStep = safeStepIndex > 0 ? steps[safeStepIndex - 1] : null;
  const nextStep = safeStepIndex < steps.length - 1 ? steps[safeStepIndex + 1] : null;

  // Global stats across all 12 modules
  const globalSummary = useMemo(() => {
    let completedModulesCount = 0;
    let totalPartsDone = 0;
    const moduleStatuses = {};

    CPP_MODULES.forEach((mod) => {
      const status = getModulePartsStatus(mod, progress);
      moduleStatuses[mod.id] = status;
      if (status.isModuleCompleted) completedModulesCount += 1;
      totalPartsDone += status.completedPartsCount;
    });

    const totalPossibleParts = CPP_MODULES.length * 4;
    const visitedCount = Object.keys(progress.visitedSteps).length;
    const rawPercent = Math.round(
      ((totalPartsDone + Math.min(visitedCount, 12) * 0.25) / (totalPossibleParts + 3)) * 100
    );
    const overallPercent = Math.min(100, Math.max(visitedCount > 0 ? 4 : 0, rawPercent));

    const solvedMcqs = CPP_MODULES.reduce(
      (acc, m) =>
        acc +
        m.topics.reduce(
          (tAcc, t) =>
            tAcc +
            (t.mcqs || []).filter((q) => progress.solvedMcqs[q.id] === q.correctIndex).length,
          0
        ),
      0
    );

    const reviewedCqs = Object.values(progress.reviewedCqs).filter(Boolean).length;
    const completedCoding = Object.values(progress.completedCoding).filter(Boolean).length;

    return {
      completedModulesCount,
      overallPercent: completedModulesCount === CPP_MODULES.length ? 100 : overallPercent,
      moduleStatuses,
      stats: {
        solvedMcqs,
        reviewedCqs,
        completedCoding,
      },
    };
  }, [progress]);

  // Topic coverage inside active module
  const topicCoverage = useMemo(() => {
    const coveredMap = {};
    let coveredCount = 0;

    activeModule.topics.forEach((topic) => {
      const conceptId = `${activeModule.id}-${topic.id}-concept`;
      const conceptVisited = Boolean(progress.visitedSteps[conceptId]);
      const mcqs = topic.mcqs || [];
      const mcqsAllSolved =
        mcqs.length === 0 ||
        mcqs.every((q) => progress.solvedMcqs[q.id] === q.correctIndex);

      const isCovered = conceptVisited && mcqsAllSolved;
      coveredMap[topic.id] = isCovered;
      if (isCovered) coveredCount += 1;
    });

    const totalTopics = activeModule.topics.length;
    const percent = totalTopics > 0 ? Math.round((coveredCount / totalTopics) * 100) : 0;

    return { coveredMap, coveredCount, totalTopics, percent };
  }, [activeModule, progress.visitedSteps, progress.solvedMcqs]);

  // Filtered sidebar modules
  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CPP_MODULES;
    return CPP_MODULES.filter(
      (m) =>
        m.shortTitle.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.topics.some((t) => `${t.id} ${t.title}`.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const goToModule = (moduleId, stepIdx = 0) => {
    const targetModule =
      CPP_MODULES.find((m) => m.id === moduleId) || CPP_MODULES[0];
    const targetSteps = buildModuleSteps(targetModule);
    const boundedIdx = Math.min(Math.max(0, stepIdx), targetSteps.length - 1);
    const targetStep = targetSteps[boundedIdx];

    setProgress((prev) => {
      const nextVisited = { ...prev.visitedSteps };
      if (
        targetStep &&
        (targetStep.type === "concept" || targetStep.type === "summary")
      ) {
        nextVisited[targetStep.id] = true;
      }
      return {
        ...prev,
        activeModuleId: moduleId,
        activeStepIndex: boundedIdx,
        visitedSteps: nextVisited,
      };
    });
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToStep = (stepIdx) => {
    const boundedIdx = Math.min(Math.max(0, stepIdx), steps.length - 1);
    const targetStep = steps[boundedIdx];

    setProgress((prev) => {
      const nextVisited = { ...prev.visitedSteps };
      if (
        targetStep &&
        (targetStep.type === "concept" || targetStep.type === "summary")
      ) {
        nextVisited[targetStep.id] = true;
      }
      return {
        ...prev,
        activeStepIndex: boundedIdx,
        visitedSteps: nextVisited,
      };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const jumpToTopic = (topicId) => {
    const idx = steps.findIndex((s) => s.topicId === topicId && s.type === "concept");
    if (idx >= 0) goToStep(idx);
  };

  const jumpToSummary = () => {
    const idx = steps.findIndex((s) => s.type === "summary");
    if (idx >= 0) goToStep(idx);
  };

  const handleNextAction = () => {
    if (nextStep) {
      goToStep(safeStepIndex + 1);
      return;
    }
    if (activeModule.id < CPP_MODULES.length) {
      goToModule(activeModule.id + 1, 0);
    } else {
      setCertModalOpen(true);
    }
  };

  const handlePrevAction = () => {
    if (prevStep) {
      goToStep(safeStepIndex - 1);
    }
  };

  const handleCopyCode = async (key, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  const handleSelectMcqOption = (mcq, optionIdx) => {
    setProgress((prev) => {
      const nextSolved = { ...prev.solvedMcqs, [mcq.id]: optionIdx };
      const nextWrong = { ...prev.wrongMcqAttempts };
      if (optionIdx !== mcq.correctIndex) {
        nextWrong[mcq.id] = optionIdx;
      } else {
        delete nextWrong[mcq.id];
      }
      return {
        ...prev,
        solvedMcqs: nextSolved,
        wrongMcqAttempts: nextWrong,
      };
    });
  };

  const toggleRevealCq = (cqId) => {
    setProgress((prev) => {
      const nextRevealed = !prev.revealedCqs[cqId];
      return {
        ...prev,
        revealedCqs: { ...prev.revealedCqs, [cqId]: nextRevealed },
        reviewedCqs: nextRevealed
          ? { ...prev.reviewedCqs, [cqId]: true }
          : prev.reviewedCqs,
      };
    });
  };

  const toggleReviewedCq = (cqId) => {
    setProgress((prev) => ({
      ...prev,
      reviewedCqs: { ...prev.reviewedCqs, [cqId]: !prev.reviewedCqs[cqId] },
    }));
  };

  const toggleCodingCompleted = (codingId) => {
    setProgress((prev) => ({
      ...prev,
      completedCoding: {
        ...prev.completedCoding,
        [codingId]: !prev.completedCoding[codingId],
      },
    }));
  };

  const updateCodingDraft = (codingId, value) => {
    setProgress((prev) => ({
      ...prev,
      codingDrafts: { ...prev.codingDrafts, [codingId]: value },
    }));
  };

  const toggleAssignmentCompleted = (moduleId) => {
    const key = `m${moduleId}-assignment`;
    setProgress((prev) => ({
      ...prev,
      completedAssignments: {
        ...prev.completedAssignments,
        [key]: !prev.completedAssignments[key],
      },
    }));
  };

  const updateAssignmentDraft = (moduleId, value) => {
    const key = `m${moduleId}-assignment`;
    setProgress((prev) => ({
      ...prev,
      assignmentDrafts: { ...prev.assignmentDrafts, [key]: value },
    }));
  };

  // SVG progress circle math
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (globalSummary.overallPercent / 100) * circumference;

  const isNextModuleTrigger = !nextStep && activeModule.id < CPP_MODULES.length;
  const nextButtonLabel = nextStep
    ? `Next: ${nextStep.shortLabel}`
    : isNextModuleTrigger
      ? `Next Module: Module ${activeModule.id + 1}`
      : "View Certificate";

  const upNextLabel = nextStep
    ? `Up Next: ${nextStep.shortLabel}`
    : isNextModuleTrigger
      ? `Up Next: Module ${activeModule.id + 1}`
      : "Course Complete! Open your certificate";

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-4 pt-4 pb-3 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase">
            TABLE OF CONTENT
          </span>
          <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
            {globalSummary.completedModulesCount}/{CPP_MODULES.length}
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chapters or topics..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 focus:border-[#0f4c81] focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {filteredModules.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No modules or topics match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          filteredModules.map((mod) => {
            const isActive = mod.id === activeModule.id;
            const status = globalSummary.moduleStatuses[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => goToModule(mod.id, 0)}
                className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-sky-50/90 border-l-4 border-l-[#0f4c81]"
                    : "hover:bg-slate-50 border-l-4 border-l-transparent"
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs leading-snug ${
                      isActive
                        ? "font-bold text-[#0f4c81]"
                        : "font-semibold text-slate-800"
                    }`}
                  >
                    {mod.shortTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {status.completedPartsCount}/{status.totalParts} parts • Module {mod.id}
                  </p>
                </div>

                <div className="shrink-0">
                  {status.isModuleCompleted ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span
                      className={`w-5 h-5 rounded-full border-2 block ${
                        status.completedPartsCount > 0
                          ? "border-sky-500 bg-sky-50"
                          : "border-slate-300 bg-white"
                      }`}
                    />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900 font-sans">
      <Helmet>
        <title>C++ Programming (Complete Course) | 7CodeArena Certify</title>
      </Helmet>

      {/* ==================== TOP HEADER BAR ==================== */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#0a2540] via-[#0e3a5f] to-[#0f5b78] text-white shadow-md">
        <div className="px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/certify")}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title="Back to Certify"
              aria-label="Back to Certify"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileSidebarOpen((v) => !v);
                } else {
                  setSidebarOpen((v) => !v);
                }
              }}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title="Toggle Table of Contents"
              aria-label="Toggle Table of Contents"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Circular Progress Ring */}
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
              <svg className="w-10 h-10 -rotate-90" viewBox="0 0 42 42">
                <circle
                  cx="21"
                  cy="21"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="21"
                  cy="21"
                  r={radius}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute text-[10px] font-extrabold text-white">
                {globalSummary.overallPercent}%
              </span>
            </div>

            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold truncate">
                {CPP_COURSE_META.title}
              </h1>
              <p className="text-[11px] sm:text-xs text-sky-100/80 truncate">
                {globalSummary.completedModulesCount} / {CPP_MODULES.length} Modules Completed • Complete all parts for ✓
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCertModalOpen(true)}
            className="shrink-0 inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4 text-sky-200" />
            <span className="hidden sm:inline">DOWNLOAD CERTIFICATE</span>
            <span className="sm:hidden">Certificate</span>
          </button>
        </div>
      </header>

      {/* ==================== BODY LAYOUT ==================== */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:block w-80 shrink-0 border-r border-slate-200 bg-white sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
            {SidebarContent}
          </aside>
        )}

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <aside className="relative z-50 w-80 max-w-[85vw] h-full bg-white shadow-2xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                <span className="text-xs font-bold text-slate-700 uppercase">
                  Course Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 rounded hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="h-[calc(100%-3rem)]">{SidebarContent}</div>
            </aside>
          </div>
        )}

        {/* ==================== MAIN CONTENT + BOTTOM BAR ==================== */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 px-4 sm:px-8 py-6 max-w-5xl w-full mx-auto space-y-5">
            {/* Top Module Badges & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0f4c81] text-white text-xs font-bold tracking-wide uppercase">
                  MODULE {activeModule.id} OF {CPP_MODULES.length}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold">
                  {topicCoverage.coveredCount} / {topicCoverage.totalTopics} Topics Covered
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowObjectives((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    showObjectives
                      ? "bg-[#0f4c81] text-white border-[#0f4c81]"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  Objectives
                </button>

                <button
                  type="button"
                  onClick={() => setShowTopicFlow((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[#0f4c81]" />
                  {showTopicFlow ? "Hide Topic Flow" : "Show Topic Flow"}
                  {showTopicFlow ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Module Heading */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {activeModule.id}. {activeModule.title}
              </h2>
            </div>

            {/* Collapsible Learning Objectives Box */}
            {showObjectives && (
              <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#0f4c81] font-bold text-sm">
                    <Target className="w-4 h-4" />
                    Learning Objectives • Module {activeModule.id}
                  </div>
                  <span className="text-xs text-slate-500">
                    Topics: {activeModule.topicsCovered}
                  </span>
                </div>
                <ul className="grid sm:grid-cols-2 gap-2">
                  {activeModule.objectives.map((obj, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0f4c81] shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Collapsible Module Topic Flow Card */}
            {showTopicFlow && (
              <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#0f4c81] uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    MODULE {activeModule.id} TOPIC FLOW
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[#0f4c81] text-xs font-bold">
                    {topicCoverage.coveredCount} of {topicCoverage.totalTopics} Topics Covered (
                    {topicCoverage.percent}%)
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${topicCoverage.percent}%` }}
                  />
                </div>

                {/* Flow Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {activeModule.topics.map((topic) => {
                    const isCurrentTopic = currentStep?.topicId === topic.id;
                    const isCovered = topicCoverage.coveredMap[topic.id];

                    return (
                      <React.Fragment key={topic.id}>
                        <button
                          type="button"
                          onClick={() => jumpToTopic(topic.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            isCurrentTopic
                              ? "bg-[#0f4c81] border-[#0f4c81] text-white shadow-sm"
                              : isCovered
                                ? "bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100"
                                : "bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-slate-50"
                          }`}
                        >
                          {isCurrentTopic ? (
                            <span className="w-2 h-2 rounded-full bg-white" />
                          ) : isCovered ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : null}
                          <span>
                            {topic.id} {topic.title}
                          </span>
                        </button>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      </React.Fragment>
                    );
                  })}

                  <button
                    type="button"
                    onClick={jumpToSummary}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      currentStep?.type === "summary"
                        ? "bg-[#0f4c81] border-[#0f4c81] text-white shadow-sm"
                        : progress.completedAssignments[`m${activeModule.id}-assignment`]
                          ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                          : "bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-slate-50"
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Summary &amp; Task</span>
                  </button>
                </div>
              </section>
            )}

            {/* Step Indicator Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#0f172a] text-white text-xs font-bold">
                  Step {safeStepIndex + 1} of {steps.length}
                </span>
                <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0f4c81] text-xs font-bold">
                  {currentStep.badge}
                </span>
              </div>

              <span className="text-xs font-medium text-slate-500">
                {currentStep.type === "summary"
                  ? `Module ${activeModule.id} Wrap-up & Assignment`
                  : `Topic ${currentStep.topicId}: ${currentStep.topicTitle}`}
              </span>
            </div>

            {/* ==================== STEP BODY CONTENT ==================== */}
            {currentStep.type === "concept" && (
              <div className="space-y-4">
                <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0f4c81] text-white text-xs font-extrabold">
                      {currentStep.topic.id}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                      {currentStep.topic.title}
                    </h3>
                  </div>

                  <div className="space-y-3 text-slate-700 text-[15px] leading-relaxed">
                    {currentStep.topic.content.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  {/* Syntax Box */}
                  {currentStep.topic.syntax && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                      <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-[#0f4c81]" />
                          {currentStep.topic.syntax.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(
                              `${currentStep.id}-syntax`,
                              currentStep.topic.syntax.code
                            )
                          }
                          className="text-xs text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedKey === `${currentStep.id}-syntax` ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <pre className="p-4 text-xs sm:text-sm font-mono text-slate-800 overflow-x-auto whitespace-pre">
                        {currentStep.topic.syntax.code}
                      </pre>
                    </div>
                  )}

                  {/* Intuition (Hinglish) Box */}
                  {currentStep.topic.intuition && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3">
                      <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0 mt-0.5">
                        <Lightbulb className="w-4 h-4" />
                      </div>
                      <div className="text-sm text-amber-950 leading-relaxed">
                        <span className="font-bold block mb-0.5">Intuition (Hinglish)</span>
                        {currentStep.topic.intuition}
                      </div>
                    </div>
                  )}

                  {/* Compiled C++ Examples */}
                  {currentStep.topic.examples?.length > 0 && (
                    <div className="space-y-4 pt-1">
                      {currentStep.topic.examples.map((ex, idx) => {
                        const copyId = `${currentStep.id}-ex-${idx}`;
                        return (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200 overflow-hidden bg-white"
                          >
                            <div className="px-4 py-2.5 bg-slate-900 text-slate-100 flex items-center justify-between gap-2">
                              <span className="text-xs font-bold flex items-center gap-2">
                                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                                {ex.title}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(copyId, ex.code)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-slate-200 transition-colors cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                {copiedKey === copyId ? "Copied ✓" : "Copy Code"}
                              </button>
                            </div>

                            <pre className="p-4 bg-[#0f172a] text-slate-100 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
                              <code>{ex.code}</code>
                            </pre>

                            {(ex.input || ex.output) && (
                              <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50 border-t border-slate-200">
                                {ex.input && (
                                  <div className="p-3.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                      Input given
                                    </span>
                                    <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap">
                                      {ex.input}
                                    </pre>
                                  </div>
                                )}
                                <div className={`p-3.5 ${!ex.input ? "sm:col-span-2" : ""}`}>
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                                    Output (g++ C++17)
                                  </span>
                                  <pre className="text-xs font-mono text-slate-900 whitespace-pre-wrap">
                                    {ex.output}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              </div>
            )}

            {/* ==================== PRACTICE STEP (MCQs + CONCEPT Qs) ==================== */}
            {currentStep.type === "practice" && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm sm:text-base">
                    <Sparkles className="w-4 h-4 text-[#0f4c81]" />
                    Practice for {currentStep.topicId}: {currentStep.topicTitle}
                  </div>
                  <span className="text-xs text-slate-500">
                    Answer each question below before moving to the next topic
                  </span>
                </div>

                {/* MCQs */}
                {currentStep.mcqs.map((mcq) => {
                  const selectedIdx = progress.solvedMcqs[mcq.id];
                  const isSolved = selectedIdx === mcq.correctIndex;
                  const isWrong =
                    selectedIdx !== undefined && selectedIdx !== mcq.correctIndex;
                  const optionLetters = ["a", "b", "c", "d"];

                  return (
                    <div
                      key={mcq.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0f4c81] text-white text-xs font-bold">
                            <ListChecks className="w-3.5 h-3.5" />
                            MCQ #{mcq.number}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                            {mcq.level}
                          </span>
                        </div>

                        {isSolved && (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                            Correct <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                        {isWrong && (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                            Try Again
                          </span>
                        )}
                      </div>

                      <p className="font-bold text-slate-900 text-base">{mcq.question}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {mcq.options.map((opt, idx) => {
                          const isOptionSelected = selectedIdx === idx;
                          const isThisCorrect = isSolved && idx === mcq.correctIndex;
                          const isThisWrong = isOptionSelected && idx !== mcq.correctIndex;

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectMcqOption(mcq, idx)}
                              className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                                isThisCorrect
                                  ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold"
                                  : isThisWrong
                                    ? "bg-rose-50 border-rose-300 text-rose-900"
                                    : "bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/40"
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                                  isThisCorrect
                                    ? "bg-emerald-600 text-white"
                                    : isThisWrong
                                      ? "bg-rose-600 text-white"
                                      : "bg-sky-50 text-[#0f4c81]"
                                }`}
                              >
                                {optionLetters[idx]}
                              </span>
                              <span className="text-sm">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {isSolved && (
                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-4 py-3 text-sm text-emerald-950">
                          <span className="font-bold">Explanation: </span>
                          {mcq.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Concept Questions */}
                {currentStep.conceptQuestions.map((cq) => {
                  const isRevealed = Boolean(progress.revealedCqs[cq.id]);
                  const isReviewed = Boolean(progress.reviewedCqs[cq.id]);

                  return (
                    <div
                      key={cq.id}
                      className="bg-white border border-purple-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold">
                          Concept Question #{cq.number}
                        </span>

                        <button
                          type="button"
                          onClick={() => toggleReviewedCq(cq.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            isReviewed
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isReviewed ? "Understood ✓" : "Mark Understood"}
                        </button>
                      </div>

                      <p className="font-bold text-slate-900 text-base">{cq.question}</p>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => toggleRevealCq(cq.id)}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-xs font-bold transition-colors cursor-pointer"
                        >
                          {isRevealed ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Hide Answer
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Reveal Answer
                            </>
                          )}
                        </button>
                      </div>

                      {isRevealed && (
                        <div className="rounded-xl bg-purple-50 border border-purple-200 px-4 py-3 text-sm text-purple-950">
                          <span className="font-bold">Answer: </span>
                          {cq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ==================== CODING QUESTIONS STEP ==================== */}
            {currentStep.type === "coding" && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm sm:text-base">
                    <Code2 className="w-4 h-4 text-amber-600" />
                    Coding Practice for {currentStep.topicId}: {currentStep.topicTitle}
                  </div>
                  <span className="text-xs text-slate-500">
                    Write your C++ solution below and mark each problem completed
                  </span>
                </div>

                {currentStep.codingQuestions.map((cq) => {
                  const isDone = Boolean(progress.completedCoding[cq.id]);
                  const draft = progress.codingDrafts[cq.id] ?? STARTER_CPP;
                  const diffClass =
                    DIFFICULTY_STYLES[cq.difficulty] || DIFFICULTY_STYLES.Medium;

                  return (
                    <div
                      key={cq.id}
                      className="bg-white border border-amber-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold">
                            Coding Question #{cq.number}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${diffClass}`}
                          >
                            {cq.difficulty}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCodingCompleted(cq.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            isDone
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                              : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isDone ? "Completed ✓" : "Mark Completed"}
                        </button>
                      </div>

                      <p className="font-semibold text-slate-900 text-sm sm:text-base">
                        {cq.prompt}
                      </p>

                      <div className="rounded-xl border border-slate-200 overflow-hidden">
                        <div className="px-3.5 py-2 bg-slate-900 text-slate-300 text-xs flex items-center justify-between">
                          <span className="font-mono">solution.cpp</span>
                          <button
                            type="button"
                            onClick={() => updateCodingDraft(cq.id, STARTER_CPP)}
                            className="text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
                          >
                            Reset Template
                          </button>
                        </div>
                        <textarea
                          rows={6}
                          value={draft}
                          onChange={(e) => updateCodingDraft(cq.id, e.target.value)}
                          spellCheck={false}
                          className="w-full p-3.5 bg-[#0f172a] text-slate-100 font-mono text-xs sm:text-sm focus:outline-none resize-y"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ==================== SUMMARY & TASK STEP ==================== */}
            {currentStep.type === "summary" && (
              <div className="space-y-4">
                {/* Key Points */}
                <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-[#0f4c81] font-extrabold text-base">
                    <CheckCircle2 className="w-5 h-5" />
                    Key Points — Module {activeModule.id}
                  </div>
                  <ul className="space-y-2">
                    {currentStep.keyPoints.map((pt, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0f4c81] mt-2 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Common Mistakes */}
                <section className="bg-white border border-rose-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-rose-700 font-extrabold text-base">
                    <AlertTriangle className="w-5 h-5" />
                    Common Mistakes to Avoid
                  </div>
                  <ul className="space-y-2">
                    {currentStep.commonMistakes.map((mistake, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Assignment */}
                <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base">
                      <Flag className="w-5 h-5 text-amber-700" />
                      Module {activeModule.id} Assignment
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleAssignmentCompleted(activeModule.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        progress.completedAssignments[`m${activeModule.id}-assignment`]
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-white border-amber-300 text-amber-900 hover:bg-amber-100"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {progress.completedAssignments[`m${activeModule.id}-assignment`]
                        ? "Assignment Completed ✓"
                        : "Mark Assignment Done"}
                    </button>
                  </div>

                  <p className="text-sm text-amber-950 leading-relaxed font-medium">
                    {currentStep.assignment}
                  </p>

                  <textarea
                    rows={5}
                    value={
                      progress.assignmentDrafts[`m${activeModule.id}-assignment`] || ""
                    }
                    onChange={(e) =>
                      updateAssignmentDraft(activeModule.id, e.target.value)
                    }
                    placeholder="Paste your C++ assignment solution or notes here..."
                    className="w-full p-3.5 rounded-xl border border-amber-200 bg-white font-mono text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </section>
              </div>
            )}

            {/* ==================== PREVIOUS / UP NEXT CARD ==================== */}
            <div className="bg-white border border-slate-200 rounded-2xl px-4 sm:px-6 py-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrevAction}
                disabled={!prevStep}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                  prevStep
                    ? "border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    : "border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <span className="text-xs sm:text-sm text-slate-500 font-medium text-center">
                {upNextLabel}
              </span>

              <button
                type="button"
                onClick={handleNextAction}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0f4c81] hover:bg-[#0c3d68] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <span>{nextButtonLabel}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </main>

          {/* ==================== STICKY BOTTOM MODULE BAR ==================== */}
          <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 px-4 sm:px-8 py-3">
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  activeModule.id > 1 && goToModule(activeModule.id - 1, 0)
                }
                disabled={activeModule.id <= 1}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  activeModule.id > 1
                    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Module
              </button>

              <span className="text-xs sm:text-sm text-slate-500 font-medium hidden sm:inline">
                Module {activeModule.id}/{CPP_MODULES.length} • Step {safeStepIndex + 1}/
                {steps.length} ({currentStep.badge})
              </span>

              <button
                type="button"
                onClick={handleNextAction}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <span>{nextStep ? "Next Step" : isNextModuleTrigger ? "Next Module" : "Certificate"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        completedModulesCount={globalSummary.completedModulesCount}
        totalModules={CPP_MODULES.length}
        overallPercent={globalSummary.overallPercent}
        stats={globalSummary.stats}
      />
    </div>
  );
}
