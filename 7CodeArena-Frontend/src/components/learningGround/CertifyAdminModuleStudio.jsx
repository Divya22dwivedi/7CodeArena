import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  ExternalLink,
  FolderPlus,
  HelpCircle,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  addAdminModuleTopic,
  addAdminTrackModule,
  deleteAdminModuleTopic,
  deleteAdminTrackModule,
  reorderAdminModuleTopic,
  reorderAdminTrackModule,
  updateAdminModuleTopic,
  updateAdminTrackModule,
} from "../../utils/certifyApi";

function makeBlankModuleForm() {
  return {
    editingId: null,
    title: "",
    topicsCoveredSummary: "",
    learningObjectives: "",
    keyPoints: "",
    commonMistakes: "",
    assignment: "",
  };
}

function makeBlankTopicForm(moduleId = "", nextCode = "") {
  return {
    targetModuleId: moduleId,
    editingIndex: null,
    code: nextCode,
    title: "",
    paragraphsText: "",
    syntaxTitle: "",
    syntaxCode: "",
    intuition: "",
    examples: [],
    mcqs: [],
    conceptQuestions: [],
    codingQuestions: [],
  };
}

export default function CertifyAdminModuleStudio({
  tracks,
  track,
  initialModuleId = null,
  onSelectTrack,
  onReload,
  onClose,
}) {
  const navigate = useNavigate();
  const modules = track?.modules || [];
  const defaultMod =
    modules.find((m) => m.id === initialModuleId) || modules[0] || null;

  const [expandedMods, setExpandedMods] = useState(() =>
    defaultMod ? { [defaultMod.id]: true } : {}
  );
  const [editorMode, setEditorMode] = useState(
    modules.length > 0 ? "topic" : "module"
  );
  const [moduleForm, setModuleForm] = useState(() => makeBlankModuleForm());
  const [topicForm, setTopicForm] = useState(() =>
    makeBlankTopicForm(
      defaultMod?.id || "",
      defaultMod
        ? `${defaultMod.number}.${(defaultMod.topics?.length || 0) + 1}`
        : "1.1"
    )
  );
  const [saving, setSaving] = useState(false);

  const openCreateModule = () => {
    setEditorMode("module");
    setModuleForm(makeBlankModuleForm());
  };

  const openEditModule = (mod) => {
    setEditorMode("module");
    setExpandedMods((prev) => ({ ...prev, [mod.id]: true }));
    setModuleForm({
      editingId: mod.id,
      title: mod.title || "",
      topicsCoveredSummary: mod.topicsCoveredSummary || "",
      learningObjectives: (mod.learningObjectives || []).join("\n"),
      keyPoints: (mod.keyPoints || []).join("\n"),
      commonMistakes: (mod.commonMistakes || []).join("\n"),
      assignment: mod.assignment || "",
    });
  };

  const openCreateTopic = (mod) => {
    if (!mod) return;
    setEditorMode("topic");
    setExpandedMods((prev) => ({ ...prev, [mod.id]: true }));
    setTopicForm(
      makeBlankTopicForm(
        mod.id,
        `${mod.number}.${(mod.topics?.length || 0) + 1}`
      )
    );
  };

  const openEditTopic = (mod, topic, topicIdx) => {
    setEditorMode("topic");
    setExpandedMods((prev) => ({ ...prev, [mod.id]: true }));
    setTopicForm({
      targetModuleId: mod.id,
      editingIndex: topicIdx,
      code: topic.code || `${mod.number}.${topicIdx + 1}`,
      title: topic.title || "",
      paragraphsText: (topic.paragraphs || []).join("\n\n"),
      syntaxTitle: topic.syntax?.title || "",
      syntaxCode: topic.syntax?.code || "",
      intuition: topic.intuition || "",
      examples: (topic.examples || []).map((ex) => ({
        title: ex.title || "",
        code: ex.code || "",
        input: ex.input || "",
        output: ex.output || "",
      })),
      mcqs: (topic.mcqs || []).map((q, idx) => ({
        id: q.id || `mcq-${idx}`,
        difficulty: q.difficulty || "Basic",
        question: q.question || "",
        optionsText: (q.options || []).join(" | "),
        correctIndex: Number(q.correctIndex) || 0,
        explanation: q.explanation || "",
      })),
      conceptQuestions: (topic.conceptQuestions || []).map((cq, idx) => ({
        id: cq.id || `cq-${idx}`,
        question: cq.question || "",
        answer: cq.answer || "",
      })),
      codingQuestions: (topic.codingQuestions || []).map((codeQ, idx) => ({
        id: codeQ.id || `code-${idx}`,
        difficulty: codeQ.difficulty || "Easy",
        prompt: codeQ.prompt || "",
        starterCode: codeQ.starterCode || "",
      })),
    });
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: moduleForm.title.trim(),
        topicsCoveredSummary: moduleForm.topicsCoveredSummary.trim(),
        learningObjectives: moduleForm.learningObjectives
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        keyPoints: moduleForm.keyPoints
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        commonMistakes: moduleForm.commonMistakes
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        assignment: moduleForm.assignment.trim(),
      };

      if (moduleForm.editingId) {
        await updateAdminTrackModule(track._id, moduleForm.editingId, payload);
        toast.success(`Module "${payload.title}" updated`);
      } else {
        const res = await addAdminTrackModule(track._id, payload);
        toast.success(`Module "${res.module.title}" added`);
        setExpandedMods((prev) => ({ ...prev, [res.module.id]: true }));
        setEditorMode("topic");
        setTopicForm(makeBlankTopicForm(res.module.id, `${res.module.number}.1`));
      }
      await onReload();
    } catch {
      toast.error("Failed to save module");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteModule = async (modId) => {
    setSaving(true);
    try {
      await deleteAdminTrackModule(track._id, modId);
      toast.success("Module deleted");
      if (moduleForm.editingId === modId) {
        setModuleForm(makeBlankModuleForm());
      }
      await onReload();
    } catch {
      toast.error("Failed to remove module");
    } finally {
      setSaving(false);
    }
  };

  const handleReorderModule = async (modId, direction) => {
    try {
      await reorderAdminTrackModule(track._id, modId, direction);
      await onReload();
    } catch {
      toast.error("Could not reorder module");
    }
  };

  const handleReorderTopic = async (modId, topicIdx, direction) => {
    try {
      await reorderAdminModuleTopic(track._id, modId, topicIdx, direction);
      await onReload();
    } catch {
      toast.error("Could not reorder topic");
    }
  };

  const handleDeleteTopic = async (modId, topicIdx) => {
    try {
      await deleteAdminModuleTopic(track._id, modId, topicIdx);
      toast.success("Topic deleted");
      await onReload();
    } catch {
      toast.error("Could not delete topic");
    }
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    const targetModId = topicForm.targetModuleId || modules[0]?.id;
    if (!targetModId || !topicForm.title.trim()) {
      toast.error("Select a module and enter a topic title");
      return;
    }

    const paragraphs = topicForm.paragraphsText
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const syntax = topicForm.syntaxCode.trim()
      ? {
          title: topicForm.syntaxTitle.trim() || "Syntax",
          code: topicForm.syntaxCode,
        }
      : undefined;

    const examples = topicForm.examples
      .filter((ex) => ex.code.trim() || ex.title.trim())
      .map((ex, idx) => ({
        title: ex.title.trim() || `Example ${idx + 1}`,
        code: ex.code,
        input: ex.input.trim() || undefined,
        output: ex.output.trim() || undefined,
      }));

    const stamp = Date.now();
    const mcqs = topicForm.mcqs
      .filter((q) => q.question.trim())
      .map((q, idx) => ({
        id: q.id || `mcq-${stamp}-${idx + 1}`,
        number: idx + 1,
        difficulty: q.difficulty || "Basic",
        question: q.question.trim(),
        options: q.optionsText
          .split("|")
          .map((o) => o.trim())
          .filter(Boolean),
        correctIndex: Number(q.correctIndex) || 0,
        explanation: q.explanation.trim() || "Verified in Admin Studio.",
      }));

    const conceptQuestions = topicForm.conceptQuestions
      .filter((cq) => cq.question.trim())
      .map((cq, idx) => ({
        id: cq.id || `cq-${stamp}-${idx + 1}`,
        number: idx + 1,
        question: cq.question.trim(),
        answer: cq.answer.trim() || "Review the concept explanation above.",
      }));

    const codingQuestions = topicForm.codingQuestions
      .filter((codeQ) => codeQ.prompt.trim())
      .map((codeQ, idx) => ({
        id: codeQ.id || `code-${stamp}-${idx + 1}`,
        number: idx + 1,
        difficulty: codeQ.difficulty || "Easy",
        prompt: codeQ.prompt.trim(),
        starterCode:
          codeQ.starterCode ||
          `// Write your ${track.language || "cpp"} solution here`,
      }));

    const payload = {
      code: topicForm.code.trim(),
      title: topicForm.title.trim(),
      paragraphs,
      syntax,
      intuition: topicForm.intuition.trim() || undefined,
      examples,
      mcqs,
      conceptQuestions,
      codingQuestions,
    };

    setSaving(true);
    try {
      if (topicForm.editingIndex !== null) {
        await updateAdminModuleTopic(
          track._id,
          targetModId,
          topicForm.editingIndex,
          payload
        );
        toast.success(`Topic "${payload.title}" updated`);
      } else {
        await addAdminModuleTopic(track._id, targetModId, payload);
        toast.success(`Topic "${payload.title}" added`);
        const modObj = modules.find((m) => m.id === targetModId);
        const nextNum = (modObj?.topics?.length || 0) + 2;
        setTopicForm(
          makeBlankTopicForm(
            targetModId,
            `${modObj?.number || 1}.${nextNum}`
          )
        );
      }
      await onReload();
    } catch {
      toast.error("Failed to save topic");
    } finally {
      setSaving(false);
    }
  };

  const toggleExpandMod = (modId) => {
    setExpandedMods((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const activeTargetModId = topicForm.targetModuleId || modules[0]?.id || "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-bold text-cyan-300">
              <Layers className="h-3.5 w-3.5" />
              Unified Course Studio
            </span>

            <select
              aria-label="Switch Track in Studio"
              value={track._id}
              onChange={(e) => onSelectTrack(e.target.value)}
              className="rounded-lg border border-white/20 bg-slate-800 px-3 py-1.5 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
            >
              {tracks.map((t) => (
                <option key={t._id} value={t._id}>
                  [{t.badge}] {t.title} ({t.modules?.length || 0} mods)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const slug = track.slug || track._id;
                onClose();
                navigate(`/certify/learn/${slug}`);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Live Course UI
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* LEFT: MODULES & SUB-TOPICS TREE */}
          <aside className="flex flex-col border-b border-slate-200 bg-slate-50 p-4 lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold tracking-wider text-slate-600 uppercase">
                  Modules &amp; Sub-Topics ({modules.length})
                </h4>
                <p className="text-[11px] text-slate-500">
                  Matches live learner sidebar flow
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateModule}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                + New Module
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {modules.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
                  No modules in this track yet. Fill the module form on the right
                  to create Module 1!
                </div>
              ) : (
                modules.map((mod, mIdx) => {
                  const isOpen = Boolean(expandedMods[mod.id]);
                  const isEditingThisMod =
                    editorMode === "module" && moduleForm.editingId === mod.id;

                  return (
                    <div
                      key={mod.id}
                      className={`overflow-hidden rounded-xl border bg-white ${
                        isEditingThisMod
                          ? "border-blue-600 ring-1 ring-blue-600/20"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpandMod(mod.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
                        >
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-slate-900">
                              {mod.number}. {mod.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {mod.topics?.length || 0} sub-topics
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            disabled={mIdx === 0}
                            onClick={() => handleReorderModule(mod.id, "up")}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                            title="Move Module Up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={mIdx === modules.length - 1}
                            onClick={() => handleReorderModule(mod.id, "down")}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                            title="Move Module Down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModule(mod)}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                            title="Edit Module & Summary"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteModule(mod.id)}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Module"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="space-y-1 border-t border-slate-100 bg-slate-50/70 px-3 py-2">
                          {(mod.topics || []).map((topic, tIdx) => {
                            const isEditingTopic =
                              editorMode === "topic" &&
                              topicForm.targetModuleId === mod.id &&
                              topicForm.editingIndex === tIdx;

                            return (
                              <div
                                key={`${mod.id}-${tIdx}-${topic.code}`}
                                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                                  isEditingTopic
                                    ? "border-blue-500 bg-blue-50"
                                    : "border-transparent bg-white hover:border-slate-200"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    openEditTopic(mod, topic, tIdx)
                                  }
                                  className="min-w-0 flex-1 cursor-pointer text-left"
                                >
                                  <span className="font-bold text-slate-800">
                                    {topic.code} {topic.title}
                                  </span>
                                  <span className="ml-1.5 text-[10px] text-slate-400">
                                    {[
                                      topic.mcqs?.length
                                        ? `${topic.mcqs.length} MCQ`
                                        : null,
                                      topic.conceptQuestions?.length
                                        ? `${topic.conceptQuestions.length} CQ`
                                        : null,
                                      topic.codingQuestions?.length
                                        ? `${topic.codingQuestions.length} Code`
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </span>
                                </button>

                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    type="button"
                                    disabled={tIdx === 0}
                                    onClick={() =>
                                      handleReorderTopic(mod.id, tIdx, "up")
                                    }
                                    className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                                    title="Move Topic Up"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      tIdx === (mod.topics?.length || 1) - 1
                                    }
                                    onClick={() =>
                                      handleReorderTopic(mod.id, tIdx, "down")
                                    }
                                    className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                                    title="Move Topic Down"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEditTopic(mod, topic, tIdx)
                                    }
                                    className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-blue-700"
                                    title="Edit Topic"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteTopic(mod.id, tIdx)
                                    }
                                    className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-rose-600"
                                    title="Delete Topic"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => openCreateTopic(mod)}
                            className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-dashed border-blue-300 bg-blue-50/50 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100/70"
                          >
                            <Plus className="h-3 w-3" />
                            Add Topic to Mod {mod.number}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* RIGHT: CONTEXTUAL MODULE OR TOPIC BUILDER */}
          <div className="p-5 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openCreateModule}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold ${
                    editorMode === "module"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {moduleForm.editingId ? "Editing Module" : "Module Editor"}
                </button>
                <button
                  type="button"
                  disabled={modules.length === 0}
                  onClick={() => {
                    const target =
                      modules.find((m) => m.id === activeTargetModId) ||
                      modules[0];
                    if (target) openCreateTopic(target);
                  }}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${
                    editorMode === "topic"
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {topicForm.editingIndex !== null
                    ? "Editing Topic"
                    : "Topic Editor"}
                </button>
              </div>

              <span className="text-[11px] font-semibold text-slate-500">
                Flow: Concept → MCQs &amp; Concept Qs → Coding → Summary &amp; Task
              </span>
            </div>

            {editorMode === "module" ? (
              <form onSubmit={handleSaveModule} className="space-y-3.5">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {moduleForm.editingId
                    ? "Edit Module & Summary"
                    : "+ Add New Module"}
                </h3>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Module Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={moduleForm.title}
                    onChange={(e) =>
                      setModuleForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Module title (e.g. Pointers in C)"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Topics Covered Summary
                  </label>
                  <input
                    type="text"
                    value={moduleForm.topicsCoveredSummary}
                    onChange={(e) =>
                      setModuleForm((f) => ({
                        ...f,
                        topicsCoveredSummary: e.target.value,
                      }))
                    }
                    placeholder="Short syllabus line..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-slate-600">
                      Learning Objectives (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      value={moduleForm.learningObjectives}
                      onChange={(e) =>
                        setModuleForm((f) => ({
                          ...f,
                          learningObjectives: e.target.value,
                        }))
                      }
                      placeholder="Explain pointer dereferencing..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">
                      Key Points for Summary (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      value={moduleForm.keyPoints}
                      onChange={(e) =>
                        setModuleForm((f) => ({
                          ...f,
                          keyPoints: e.target.value,
                        }))
                      }
                      placeholder="Key takeaways shown in Summary & Task..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Common Mistakes (1 per line)
                  </label>
                  <textarea
                    rows={2}
                    value={moduleForm.commonMistakes}
                    onChange={(e) =>
                      setModuleForm((f) => ({
                        ...f,
                        commonMistakes: e.target.value,
                      }))
                    }
                    placeholder="Frequent pitfalls learners should avoid..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Module Assignment Task
                  </label>
                  <input
                    type="text"
                    value={moduleForm.assignment}
                    onChange={(e) =>
                      setModuleForm((f) => ({
                        ...f,
                        assignment: e.target.value,
                      }))
                    }
                    placeholder="Hands-on homework task for this module..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {moduleForm.editingId ? "Update Module" : "Add Module"}
                  </button>
                  {moduleForm.editingId && (
                    <button
                      type="button"
                      onClick={openCreateModule}
                      className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
                    >
                      New Module Instead
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <form onSubmit={handleSaveTopic} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {topicForm.editingIndex !== null
                      ? `Edit Topic ${topicForm.code}`
                      : "+ Add Topic to Module"}
                  </h3>
                  <select
                    value={activeTargetModId}
                    onChange={(e) =>
                      setTopicForm((f) => ({
                        ...f,
                        targetModuleId: e.target.value,
                        editingIndex: null,
                      }))
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                  >
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        Mod {m.number}: {m.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">
                      Topic Code
                    </label>
                    <input
                      type="text"
                      value={topicForm.code}
                      onChange={(e) =>
                        setTopicForm((f) => ({ ...f, code: e.target.value }))
                      }
                      placeholder="1.1"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[11px] font-bold text-slate-600">
                      Topic Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={topicForm.title}
                      onChange={(e) =>
                        setTopicForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="e.g. Variables & Memory Layout"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600">
                    Concept Paragraphs (separate paragraphs by blank lines)
                  </label>
                  <textarea
                    rows={3}
                    value={topicForm.paragraphsText}
                    onChange={(e) =>
                      setTopicForm((f) => ({
                        ...f,
                        paragraphsText: e.target.value,
                      }))
                    }
                    placeholder="Clear explanation of the concept..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">
                      Optional Syntax Title
                    </label>
                    <input
                      type="text"
                      value={topicForm.syntaxTitle}
                      onChange={(e) =>
                        setTopicForm((f) => ({
                          ...f,
                          syntaxTitle: e.target.value,
                        }))
                      }
                      placeholder="e.g. Declaration Syntax"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">
                      Optional Intuition Tip
                    </label>
                    <input
                      type="text"
                      value={topicForm.intuition}
                      onChange={(e) =>
                        setTopicForm((f) => ({
                          ...f,
                          intuition: e.target.value,
                        }))
                      }
                      placeholder="Short intuitive or Hinglish note..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-600">
                      Optional Syntax Code Snippet
                    </label>
                    <textarea
                      rows={2}
                      value={topicForm.syntaxCode}
                      onChange={(e) =>
                        setTopicForm((f) => ({
                          ...f,
                          syntaxCode: e.target.value,
                        }))
                      }
                      placeholder="int* ptr = &value;"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>

                {/* EXAMPLES SECTION */}
                <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                      <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                      Code Examples ({topicForm.examples.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTopicForm((f) => ({
                          ...f,
                          examples: [
                            ...f.examples,
                            { title: "", code: "", input: "", output: "" },
                          ],
                        }))
                      }
                      className="cursor-pointer rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      + Add Example
                    </button>
                  </div>
                  {topicForm.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-lg bg-slate-50 p-2.5"
                    >
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={ex.title}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              examples: f.examples.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder={`Example ${idx + 1} title`}
                          className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setTopicForm((f) => ({
                              ...f,
                              examples: f.examples.filter((_, i) => i !== idx),
                            }))
                          }
                          className="cursor-pointer text-xs font-bold text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <textarea
                          rows={2}
                          value={ex.code}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              examples: f.examples.map((item, i) =>
                                i === idx
                                  ? { ...item, code: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Code snippet..."
                          className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                        />
                        <textarea
                          rows={2}
                          value={ex.output}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              examples: f.examples.map((item, i) =>
                                i === idx
                                  ? { ...item, output: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Expected output..."
                          className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* MCQS SECTION */}
                <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-900">
                      <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                      MCQs ({topicForm.mcqs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTopicForm((f) => ({
                          ...f,
                          mcqs: [
                            ...f.mcqs,
                            {
                              id: "",
                              difficulty: "Basic",
                              question: "",
                              optionsText:
                                "Option A | Option B | Option C | Option D",
                              correctIndex: 0,
                              explanation: "",
                            },
                          ],
                        }))
                      }
                      className="cursor-pointer rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                    >
                      + Add MCQ
                    </button>
                  </div>
                  {topicForm.mcqs.map((q, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-lg border border-blue-100 bg-white p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-blue-700">
                          MCQ #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTopicForm((f) => ({
                              ...f,
                              mcqs: f.mcqs.filter((_, i) => i !== idx),
                            }))
                          }
                          className="cursor-pointer text-[11px] font-bold text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            mcqs: f.mcqs.map((item, i) =>
                              i === idx
                                ? { ...item, question: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="MCQ question prompt..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={q.optionsText}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              mcqs: f.mcqs.map((item, i) =>
                                i === idx
                                  ? { ...item, optionsText: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Opt A | Opt B | Opt C | Opt D"
                          className="col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={q.correctIndex}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              mcqs: f.mcqs.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      correctIndex: Number(e.target.value),
                                    }
                                  : item
                              ),
                            }))
                          }
                          className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                        >
                          <option value={0}>Correct: A</option>
                          <option value={1}>Correct: B</option>
                          <option value={2}>Correct: C</option>
                          <option value={3}>Correct: D</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={q.explanation}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            mcqs: f.mcqs.map((item, i) =>
                              i === idx
                                ? { ...item, explanation: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Explanation shown after answering..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* CONCEPT QUESTIONS SECTION */}
                <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-900">
                      <HelpCircle className="h-3.5 w-3.5 text-purple-600" />
                      Concept Questions ({topicForm.conceptQuestions.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTopicForm((f) => ({
                          ...f,
                          conceptQuestions: [
                            ...f.conceptQuestions,
                            { id: "", question: "", answer: "" },
                          ],
                        }))
                      }
                      className="cursor-pointer rounded-md bg-purple-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-purple-700"
                    >
                      + Add Concept Q
                    </button>
                  </div>
                  {topicForm.conceptQuestions.map((cq, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-lg border border-purple-100 bg-white p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-purple-700">
                          Concept Q #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTopicForm((f) => ({
                              ...f,
                              conceptQuestions: f.conceptQuestions.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="cursor-pointer text-[11px] font-bold text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={cq.question}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            conceptQuestions: f.conceptQuestions.map((item, i) =>
                              i === idx
                                ? { ...item, question: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Concept question..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={cq.answer}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            conceptQuestions: f.conceptQuestions.map((item, i) =>
                              i === idx
                                ? { ...item, answer: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Answer revealed when learner clicks Reveal Answer..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* CODING QUESTIONS SECTION */}
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                      <Code2 className="h-3.5 w-3.5 text-amber-600" />
                      Coding Challenges ({topicForm.codingQuestions.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTopicForm((f) => ({
                          ...f,
                          codingQuestions: [
                            ...f.codingQuestions,
                            {
                              id: "",
                              difficulty: "Easy",
                              prompt: "",
                              starterCode: `// ${track.language || "cpp"} starter code`,
                            },
                          ],
                        }))
                      }
                      className="cursor-pointer rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                    >
                      + Add Coding Q
                    </button>
                  </div>
                  {topicForm.codingQuestions.map((codeQ, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-lg border border-amber-100 bg-white p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={codeQ.difficulty}
                          onChange={(e) =>
                            setTopicForm((f) => ({
                              ...f,
                              codingQuestions: f.codingQuestions.map((item, i) =>
                                i === idx
                                  ? { ...item, difficulty: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setTopicForm((f) => ({
                              ...f,
                              codingQuestions: f.codingQuestions.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="cursor-pointer text-[11px] font-bold text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={codeQ.prompt}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            codingQuestions: f.codingQuestions.map((item, i) =>
                              i === idx
                                ? { ...item, prompt: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Coding challenge prompt..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        rows={2}
                        value={codeQ.starterCode}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            codingQuestions: f.codingQuestions.map((item, i) =>
                              i === idx
                                ? { ...item, starterCode: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Starter code shown inside Monaco editor..."
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {topicForm.editingIndex !== null
                      ? "Save Topic Changes"
                      : "Save Topic into Module"}
                  </button>
                  {topicForm.editingIndex !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        const modObj = modules.find(
                          (m) => m.id === activeTargetModId
                        );
                        if (modObj) openCreateTopic(modObj);
                      }}
                      className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
                    >
                      New Topic Instead
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
