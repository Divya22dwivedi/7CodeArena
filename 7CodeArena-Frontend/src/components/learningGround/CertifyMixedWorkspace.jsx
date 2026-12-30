import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Copy,
  Flag,
  HelpCircle,
  Lightbulb,
  Menu,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  computeModuleStats,
  computeTrackStats,
  isStepCompleted,
} from "../../utils/certifyModuleEngine";
import {
  downloadCertificatePdf,
  issueTrackCompletionCertificate,
  saveMixedModuleProgress,
} from "../../utils/certifyApi";

const OPTION_LETTERS = ["a", "b", "c", "d", "e"];

export default function CertifyMixedWorkspace({
  track,
  assessment,
  initialMixedProgress = {},
  initialModuleId = null,
}) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const candidateName = user?.username || "7CodeArena Learner";

  const modules = useMemo(() => track?.modules || [], [track]);
  const initialIdx = useMemo(() => {
    if (!initialModuleId || !modules.length) return 0;
    const found = modules.findIndex((m) => m.id === initialModuleId);
    return found >= 0 ? found : 0;
  }, [modules, initialModuleId]);

  const [mixedProgress, setMixedProgress] = useState(initialMixedProgress);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModIdx, setActiveModIdx] = useState(initialIdx);
  const [stepIdx, setStepIdx] = useState(0);
  const [expandedModules, setExpandedModules] = useState(() =>
    modules[initialIdx]
      ? { [modules[initialIdx].id]: true }
      : modules[0]
        ? { [modules[0].id]: true }
        : {}
  );
  const [showObjectives, setShowObjectives] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [openEditors, setOpenEditors] = useState({});

  const safeModIdx = Math.min(activeModIdx, Math.max(modules.length - 1, 0));
  const activeModule = modules[safeModIdx] || null;

  const trackStats = useMemo(
    () => computeTrackStats(track, mixedProgress),
    [track, mixedProgress]
  );

  const activeModProgress = useMemo(
    () => (activeModule ? mixedProgress[activeModule.id] || {} : {}),
    [activeModule, mixedProgress]
  );

  const modStats = useMemo(
    () =>
      activeModule
        ? computeModuleStats(activeModule, activeModProgress)
        : {
            steps: [],
            topicCoveredMap: {},
            topicsCovered: 0,
            totalTopics: 0,
            partsCompleted: 0,
            totalParts: 4,
          },
    [activeModule, activeModProgress]
  );

  const steps = modStats.steps;
  const safeStepIdx = Math.min(stepIdx, Math.max(steps.length - 1, 0));
  const currentStep = steps[safeStepIdx] || null;
  const nextStep = steps[safeStepIdx + 1] || null;

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter((m) => {
      if (
        m.title.toLowerCase().includes(q) ||
        (m.slugPrefix || "").toLowerCase().includes(q)
      ) {
        return true;
      }
      return (m.topics || []).some(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q)
      );
    });
  }, [modules, searchQuery]);

  const persistProgress = async (moduleId, updater) => {
    const res = await saveMixedModuleProgress(track._id, moduleId, updater);
    if (res?.mixedProgress) {
      setMixedProgress(res.mixedProgress);
    }
  };

  const markStepVisited = (moduleId, step) => {
    if (!moduleId || !step) return;
    if (step.kind === "concept" || step.kind === "summary") {
      persistProgress(moduleId, (cur) => ({
        ...cur,
        visitedSteps: {
          ...(cur.visitedSteps || {}),
          [step.id]: true,
        },
      }));
    }
  };

  const handleSelectModule = (idx) => {
    const targetMod = modules[idx];
    if (!targetMod) return;
    if (idx === safeModIdx) {
      setExpandedModules((prev) => ({
        ...prev,
        [targetMod.id]: !prev[targetMod.id],
      }));
      return;
    }
    setActiveModIdx(idx);
    setStepIdx(0);
    setExpandedModules((prev) => ({
      ...prev,
      [targetMod.id]: true,
    }));
    setShowObjectives(false);
  };

  const handleJumpToModuleTopic = (targetModIdx, topicCode) => {
    const targetMod = modules[targetModIdx];
    if (!targetMod) return;
    if (activeModule && currentStep) {
      markStepVisited(activeModule.id, currentStep);
    }
    const targetModSteps = computeModuleStats(
      targetMod,
      mixedProgress[targetMod.id] || {}
    ).steps;
    const targetStepIdx = targetModSteps.findIndex(
      (s) => s.topicCode === topicCode
    );
    setActiveModIdx(targetModIdx);
    setExpandedModules((prev) => ({ ...prev, [targetMod.id]: true }));
    setStepIdx(targetStepIdx !== -1 ? targetStepIdx : 0);
    setShowObjectives(false);
  };

  const handleNextStep = () => {
    if (!activeModule) return;
    if (currentStep) {
      markStepVisited(activeModule.id, currentStep);
    }
    if (safeStepIdx < steps.length - 1) {
      setStepIdx(safeStepIdx + 1);
    } else if (safeModIdx < modules.length - 1) {
      const nextMod = modules[safeModIdx + 1];
      setActiveModIdx(safeModIdx + 1);
      setStepIdx(0);
      if (nextMod) {
        setExpandedModules((prev) => ({ ...prev, [nextMod.id]: true }));
      }
      setShowObjectives(false);
    }
  };

  const handlePrevStep = () => {
    if (safeStepIdx > 0) {
      setStepIdx(safeStepIdx - 1);
    } else if (safeModIdx > 0) {
      const prevMod = modules[safeModIdx - 1];
      const prevSteps = computeModuleStats(
        prevMod,
        mixedProgress[prevMod.id] || {}
      ).steps;
      setActiveModIdx(safeModIdx - 1);
      setStepIdx(Math.max(prevSteps.length - 1, 0));
      setExpandedModules((prev) => ({ ...prev, [prevMod.id]: true }));
      setShowObjectives(false);
    }
  };

  const handleSelectMcqOption = (q, optionIdx) => {
    if (!activeModule) return;
    const isCorrect = optionIdx === q.correctIndex;
    persistProgress(activeModule.id, (cur) => ({
      ...cur,
      mcqAnswers: {
        ...(cur.mcqAnswers || {}),
        [q.id]: { selectedIndex: optionIdx, isCorrect },
      },
    }));
  };

  const handleToggleConceptAnswer = (cqId) => {
    if (!activeModule) return;
    persistProgress(activeModule.id, (cur) => ({
      ...cur,
      revealedConcepts: {
        ...(cur.revealedConcepts || {}),
        [cqId]: true,
      },
    }));
  };

  const handleToggleCodingSolved = (codingId) => {
    if (!activeModule) return;
    persistProgress(activeModule.id, (cur) => ({
      ...cur,
      solvedCoding: {
        ...(cur.solvedCoding || {}),
        [codingId]: !cur.solvedCoding?.[codingId],
      },
    }));
  };

  const handleCodingDraftChange = (codingId, val) => {
    if (!activeModule) return;
    persistProgress(activeModule.id, (cur) => ({
      ...cur,
      codingDrafts: {
        ...(cur.codingDrafts || {}),
        [codingId]: val,
      },
    }));
  };

  const handleToggleAssignment = () => {
    if (!activeModule) return;
    persistProgress(activeModule.id, (cur) => ({
      ...cur,
      assignmentDone: !cur.assignmentDone,
      visitedSteps: {
        ...(cur.visitedSteps || {}),
        ...(currentStep ? { [currentStep.id]: true } : {}),
      },
    }));
  };

  const handleCopyCode = (text, key) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1400);
  };

  const handleDownloadCertificate = async () => {
    if (trackStats.completedModules < trackStats.totalModules) {
      toast(
        `Complete all ${trackStats.totalModules} modules (${trackStats.completedModules}/${trackStats.totalModules} done) or pass the formal exam to unlock your official certificate.`
      );
      if (assessment?._id) {
        navigate(`/certify/assessment/${assessment._id}`);
      }
      return;
    }

    try {
      const res = await issueTrackCompletionCertificate(track._id, candidateName);
      if (res?.certificate) {
        await downloadCertificatePdf(res.certificate);
        toast.success("Certificate downloaded!");
      }
    } catch {
      toast.error("Unable to generate certificate");
    }
  };

  if (!activeModule) {
    return (
      <div className="min-h-screen bg-slate-50 p-10 text-center">
        <h1 className="text-xl font-bold text-slate-900">{track.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          No modules added to this mixed-format track yet. Add modules from Admin
          Certify!
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/certify")}
            className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
          >
            Open Admin Certify
          </button>
          <button
            type="button"
            onClick={() => navigate("/certify")}
            className="cursor-pointer rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
      {/* TOP COURSE PROGRESS HEADER */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#0b233b] via-[#0c4b6e] to-[#0e7490] px-4 py-3 text-white shadow-md sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate("/certify")}
              className="cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              title="Back to Certify Catalog"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              className="cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              title="Toggle Table of Content"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Circular progress ring */}
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
              <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="3"
                  strokeDasharray={`${Math.max(trackStats.percent, 4)}, 100`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[10px] font-extrabold">
                {trackStats.percent}%
              </span>
            </div>

            <div>
              <h1 className="text-sm font-extrabold tracking-tight sm:text-base">
                {track.title}
              </h1>
              <p className="text-[11px] text-cyan-100/85">
                {trackStats.completedModules} / {trackStats.totalModules}{" "}
                Modules Completed • Complete all parts for ✓
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {assessment?._id && (
              <button
                type="button"
                onClick={() => navigate(`/certify/assessment/${assessment._id}`)}
                className="cursor-pointer rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
              >
                Take Exam
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadCertificate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold tracking-wide text-white uppercase hover:bg-white/20"
            >
              <Award className="h-4 w-4" />
              Download Certificate
            </button>
          </div>
        </div>
      </header>

      {/* BODY: TABLE OF CONTENT + MAIN WORKSPACE */}
      <div className="flex flex-1">
        {sidebarOpen && (
          <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-4">
              <div className="flex items-center justify-between text-xs font-extrabold tracking-wider text-slate-600 uppercase">
                <span>Table of Content</span>
                <span className="text-emerald-700">
                  {trackStats.completedModules}/{trackStats.totalModules} ✓
                </span>
              </div>

              <div className="relative mt-3">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters or topics..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {filteredModules.map((mod) => {
                const modIdx = modules.findIndex((m) => m.id === mod.id);
                const modProg = mixedProgress[mod.id] || {};
                const stats = computeModuleStats(mod, modProg);
                const isSelected = modIdx === safeModIdx;
                const isExpanded =
                  searchQuery.trim().length > 0 ||
                  Boolean(expandedModules[mod.id]);
                const displayTitle =
                  mod.slugPrefix ||
                  `${String(mod.number).padStart(2, "0")}_${mod.title}`;

                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectModule(modIdx)}
                      aria-expanded={isExpanded}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2.5 px-4 py-3.5 text-left transition ${
                        isSelected
                          ? "border-r-4 border-[#0e7490] bg-sky-50/70"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-xs font-bold leading-snug ${
                            isSelected ? "text-[#0b233b]" : "text-slate-800"
                          }`}
                        >
                          {displayTitle}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {stats.partsCompleted}/4 parts • Module {mod.number}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {stats.isCompleted ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <span className="h-4 w-4 rounded-full border-2 border-slate-300" />
                        )}
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="space-y-1 border-t border-slate-100 bg-slate-50/80 px-3 py-2.5">
                        {(mod.topics || []).map((topic) => {
                          const isActiveTopic =
                            isSelected &&
                            currentStep?.topicCode === topic.code;
                          const isCovered = stats.topicCoveredMap[topic.code];

                          return (
                            <button
                              key={topic.code}
                              type="button"
                              onClick={() =>
                                handleJumpToModuleTopic(modIdx, topic.code)
                              }
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                                isActiveTopic
                                  ? "bg-[#104982] text-white shadow-sm"
                                  : isCovered
                                    ? "bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100"
                                    : "text-slate-700 hover:bg-white"
                              }`}
                            >
                              <span className="truncate">
                                {topic.code} {topic.title}
                              </span>
                              {isCovered && !isActiveTopic && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              )}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() =>
                            handleJumpToModuleTopic(modIdx, "Summary")
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                            isSelected && currentStep?.kind === "summary"
                              ? "bg-[#104982] text-white shadow-sm"
                              : modProg.assignmentDone
                                ? "bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100"
                                : "text-slate-600 hover:bg-white"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Flag className="h-3 w-3 shrink-0" />
                            Summary &amp; Task
                          </span>
                          {modProg.assignmentDone &&
                            !(
                              isSelected && currentStep?.kind === "summary"
                            ) && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* MAIN MODULE STEPPER */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-5xl space-y-5">
            {/* TOP MODULE HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0d4a82] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase">
                  Module {activeModule.number} of {modules.length}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                  {modStats.topicsCovered} / {modStats.totalTopics} Topics Covered
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowObjectives((o) => !o)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Target className="h-3.5 w-3.5 text-blue-600" />
                  Objectives
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {activeModule.number}. {activeModule.title}
              </h2>
              {currentStep && (
                <p className="mt-1 text-sm font-semibold text-[#0d4a82]">
                  {currentStep.topicCode === "Summary"
                    ? "Summary & Task"
                    : `${currentStep.topicCode} ${currentStep.topicTitle}`}
                </p>
              )}
            </div>

            {/* OBJECTIVES CALLOUT */}
            {showObjectives && activeModule.learningObjectives?.length > 0 && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold tracking-wider text-blue-900 uppercase">
                    Learning Objectives
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowObjectives(false)}
                    className="cursor-pointer text-blue-700 hover:text-blue-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-800">
                  {activeModule.learningObjectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP INDICATOR */}
            {currentStep && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white">
                      Step {safeStepIdx + 1} of {steps.length}
                    </span>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      {currentStep.label}
                    </span>
                    {isStepCompleted(currentStep, activeModProgress) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Done
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-semibold text-slate-500">
                    Topic {currentStep.topicCode}: {currentStep.topicTitle}
                  </span>
                </div>

                {/* STEP BODY: CONCEPT */}
                {currentStep.kind === "concept" && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="rounded-md bg-[#0d4a82] px-2.5 py-1 font-mono text-xs font-extrabold text-white">
                          {currentStep.topic.code}
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-900">
                          {currentStep.topic.title}
                        </h3>
                      </div>

                      <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                        {(currentStep.topic.paragraphs || []).map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      {currentStep.topic.syntax && (
                        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100">
                          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs font-bold text-cyan-300">
                            <span>Syntax: {currentStep.topic.syntax.title}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyCode(
                                  currentStep.topic.syntax.code,
                                  "syntax"
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 text-slate-300 hover:text-white"
                            >
                              {copiedKey === "syntax" ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Copy
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                            <code>{currentStep.topic.syntax.code}</code>
                          </pre>
                        </div>
                      )}

                      {currentStep.topic.intuition && (
                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                          <div>
                            <p className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
                              Intuition (Hinglish)
                            </p>
                            <p className="mt-1 leading-relaxed">
                              {currentStep.topic.intuition}
                            </p>
                          </div>
                        </div>
                      )}

                      {(currentStep.topic.examples || []).map((ex, eIdx) => (
                        <div
                          key={eIdx}
                          className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100"
                        >
                          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs font-bold text-emerald-300">
                            <span>{ex.title}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyCode(ex.code, `ex-${eIdx}`)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 text-slate-300 hover:text-white"
                            >
                              {copiedKey === `ex-${eIdx}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Copy
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                            <code>{ex.code}</code>
                          </pre>
                          {ex.input && (
                            <div className="border-t border-slate-800 bg-slate-900/70 px-4 py-2.5 font-mono text-xs text-amber-200">
                              <span className="font-bold text-slate-400">
                                Input given:{" "}
                              </span>
                              {ex.input}
                            </div>
                          )}
                          {ex.output && (
                            <div className="border-t border-slate-800 bg-slate-900 px-4 py-3 font-mono text-xs text-emerald-300">
                              <span className="block font-bold text-slate-400">
                                Output:
                              </span>
                              <pre className="mt-1 whitespace-pre-wrap">
                                {ex.output}
                              </pre>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP BODY: PRACTICE (MCQs + CONCEPT Qs) */}
                {currentStep.kind === "practice" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                        <Sparkles className="h-4 w-4 text-blue-600" />
                        Practice for {currentStep.topicCode}:{" "}
                        {currentStep.topicTitle}
                      </div>
                      <span className="text-xs text-slate-500">
                        Answer each question below before moving to the next topic
                      </span>
                    </div>

                    {(currentStep.mcqs || []).map((q) => {
                      const ansState = activeModProgress.mcqAnswers?.[q.id];
                      const answered = ansState !== undefined;
                      const isCorrect = ansState?.isCorrect;

                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-extrabold text-white">
                                MCQ #{q.number}
                              </span>
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                {q.difficulty || "Basic"}
                              </span>
                            </div>

                            {answered && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                                  isCorrect
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {isCorrect ? "Correct ✓" : "Incorrect — retry"}
                              </span>
                            )}
                          </div>

                          <h4 className="mt-4 text-base font-bold text-slate-900">
                            {q.question}
                          </h4>

                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {q.options.map((opt, idx) => {
                              const picked = ansState?.selectedIndex === idx;
                              let btnClass =
                                "border-slate-200 bg-white text-slate-700 hover:border-blue-400";
                              let badgeClass = "bg-slate-100 text-slate-600";

                              if (picked && isCorrect) {
                                btnClass =
                                  "border-emerald-500 bg-emerald-50 font-bold text-emerald-950";
                                badgeClass = "bg-emerald-600 text-white";
                              } else if (picked && !isCorrect) {
                                btnClass =
                                  "border-rose-500 bg-rose-50 font-bold text-rose-950";
                                badgeClass = "bg-rose-600 text-white";
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleSelectMcqOption(q, idx)}
                                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${btnClass}`}
                                >
                                  <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${badgeClass}`}
                                  >
                                    {OPTION_LETTERS[idx] || idx + 1}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {answered && q.explanation && (
                            <div
                              className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                                isCorrect
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                  : "border-rose-200 bg-rose-50 text-rose-900"
                              }`}
                            >
                              <span className="font-extrabold">
                                Explanation:{" "}
                              </span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {(currentStep.conceptQuestions || []).map((cq) => {
                      const revealed =
                        activeModProgress.revealedConcepts?.[cq.id];
                      return (
                        <div
                          key={cq.id}
                          className="rounded-2xl border border-purple-200 bg-white p-6 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-purple-600 px-2.5 py-1 text-xs font-extrabold text-white">
                              <HelpCircle className="h-3.5 w-3.5" />
                              Concept Question #{cq.number}
                            </span>

                            {revealed && (
                              <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                                Reviewed ✓
                              </span>
                            )}
                          </div>

                          <h4 className="mt-3 text-base font-bold text-slate-900">
                            {cq.question}
                          </h4>

                          {!revealed ? (
                            <button
                              type="button"
                              onClick={() => handleToggleConceptAnswer(cq.id)}
                              className="mt-4 cursor-pointer rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700"
                            >
                              Reveal Answer & Mark Checked
                            </button>
                          ) : (
                            <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50 p-4 text-sm text-purple-950">
                              <span className="font-extrabold">Answer: </span>
                              {cq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STEP BODY: CODING PRACTICE */}
                {currentStep.kind === "coding" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                        <Code2 className="h-4 w-4 text-amber-600" />
                        Coding Questions for {currentStep.topicCode}:{" "}
                        {currentStep.topicTitle}
                      </div>
                      <span className="text-xs text-slate-500">
                        Write and mark your solution completed
                      </span>
                    </div>

                    {(currentStep.codingQuestions || []).map((cq) => {
                      const solved = Boolean(
                        activeModProgress.solvedCoding?.[cq.id]
                      );
                      const editorOpen = Boolean(openEditors[cq.id]);
                      const draftCode =
                        activeModProgress.codingDrafts?.[cq.id] ??
                        cq.starterCode ??
                        "";

                      return (
                        <div
                          key={cq.id}
                          className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-extrabold text-white">
                                Coding Question #{cq.number}
                              </span>
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                                {cq.difficulty}
                              </span>
                            </div>

                            {solved && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Completed
                              </span>
                            )}
                          </div>

                          <p className="mt-3 text-sm font-bold text-slate-900">
                            {cq.prompt}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenEditors((prev) => ({
                                  ...prev,
                                  [cq.id]: !prev[cq.id],
                                }))
                              }
                              className="cursor-pointer rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                            >
                              {editorOpen ? "Hide Code Editor" : "Open Code Editor"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleCodingSolved(cq.id)}
                              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
                                solved
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                  : "bg-slate-900 text-white hover:bg-blue-700"
                              }`}
                            >
                              {solved ? "Solved ✓" : "Mark as Solved"}
                            </button>
                          </div>

                          {editorOpen && (
                            <div className="mt-4 h-64 overflow-hidden rounded-xl border border-slate-300">
                              <Editor
                                height="100%"
                                language={track.language || "cpp"}
                                theme="vs-dark"
                                value={draftCode}
                                onChange={(val) =>
                                  handleCodingDraftChange(cq.id, val || "")
                                }
                                options={{
                                  fontSize: 13,
                                  minimap: { enabled: false },
                                  scrollBeyondLastLine: false,
                                  automaticLayout: true,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STEP BODY: SUMMARY & TASK */}
                {currentStep.kind === "summary" && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                      <h3 className="text-base font-extrabold text-emerald-900">
                        Key Points
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700">
                        {currentStep.keyPoints.map((kp, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
                      <h3 className="flex items-center gap-2 text-base font-extrabold text-rose-900">
                        <AlertTriangle className="h-4 w-4 text-rose-600" />
                        Common Mistakes
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700">
                        {currentStep.commonMistakes.map((cm, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                            <span>{cm}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {currentStep.assignment && (
                      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-extrabold tracking-wider text-blue-800 uppercase">
                              Module Assignment
                            </span>
                            <p className="mt-2 text-sm leading-relaxed text-slate-800">
                              {currentStep.assignment}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={handleToggleAssignment}
                            className={`cursor-pointer rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                              activeModProgress.assignmentDone
                                ? "bg-emerald-600 text-white"
                                : "bg-[#0d4a82] text-white hover:bg-blue-800"
                            }`}
                          >
                            {activeModProgress.assignmentDone
                              ? "Assignment Completed ✓"
                              : "Mark Assignment Done"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* IN-CARD PREV / UP NEXT BAR */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
                  <button
                    type="button"
                    disabled={safeStepIdx === 0 && safeModIdx === 0}
                    onClick={handlePrevStep}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <span className="text-xs font-medium text-slate-500">
                    {nextStep
                      ? `Up Next: ${nextStep.shortLabel || nextStep.title || nextStep.topicTitle}`
                      : safeModIdx < modules.length - 1
                        ? `Up Next: Module ${modules[safeModIdx + 1].number}`
                        : "Final step of track"}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0d4a82] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    {nextStep
                      ? `Next: ${nextStep.shortLabel || nextStep.label}`
                      : safeModIdx < modules.length - 1
                        ? "Next Module"
                        : "Finish Track"}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* BOTTOM PERSISTENT MODULE BAR */}
      <footer className="sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        <button
          type="button"
          disabled={safeModIdx === 0}
          onClick={() => handleSelectModule(safeModIdx - 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous Module
        </button>

        <span className="text-xs font-semibold text-slate-500">
          Module {activeModule.number}/{modules.length} • Step {safeStepIdx + 1}/
          {steps.length} ({currentStep?.label || "Concept"})
        </span>

        <button
          type="button"
          onClick={handleNextStep}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0d4a82] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
        >
          {safeStepIdx < steps.length - 1 ? "Next Step" : "Next Module"}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </footer>
    </div>
  );
}
