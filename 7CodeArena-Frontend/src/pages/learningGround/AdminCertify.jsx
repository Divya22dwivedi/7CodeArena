import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  AlertTriangle,
  Archive,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GitBranch,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";
import CertifyNav from "../../components/learningGround/CertifyNav";
import CertifyAdminModuleStudio from "../../components/learningGround/CertifyAdminModuleStudio";
import {
  addAdminAssessmentQuestion,
  createAdminTrack,
  deleteAdminAssessmentQuestion,
  deleteAdminTrack,
  fetchAdminCertifyOverview,
  resetCertifyDemoStore,
  revokeAdminCertificate,
  saveAdminTrackDetails,
  updateAdminAssessment,
  updateAdminTrack,
  updateAdminTrackStatus,
} from "../../utils/certifyApi";

export default function AdminCertify() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("tracks");
  const [overview, setOverview] = useState({
    tracks: [],
    lessons: {},
    assessments: [],
    attempts: [],
    certificates: [],
  });
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState("All");
  const [trackSearch, setTrackSearch] = useState("");

  // Create new unified mixed-flow track form
  const [newTrackTitle, setNewTrackTitle] = useState("");
  const [newTrackBadge, setNewTrackBadge] = useState("C");
  const [newTrackCategory, setNewTrackCategory] = useState("Skill Certification");
  const [newTrackLang, setNewTrackLang] = useState("c");
  const [newTrackDifficulty, setNewTrackDifficulty] = useState("Beginner");
  const [newTrackHours, setNewTrackHours] = useState(6);
  const [newTrackSummary, setNewTrackSummary] = useState("");

  // Studio modal state (trackId + optional initial moduleId)
  const [studioTrackId, setStudioTrackId] = useState(null);
  const [studioInitialModId, setStudioInitialModId] = useState(null);

  // Edit Track Details modal state
  const [editingTrack, setEditingTrack] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBadge, setEditBadge] = useState("");
  const [editLanguage, setEditLanguage] = useState("cpp");
  const [editCategory, setEditCategory] = useState("Skill Certification");
  const [editDifficulty, setEditDifficulty] = useState("Intermediate");
  const [editHours, setEditHours] = useState(6);
  const [editSummary, setEditSummary] = useState("");
  const [editPrereqs, setEditPrereqs] = useState("");

  // Assessment question builder toggle
  const [expandedAssessId, setExpandedAssessId] = useState(null);
  const [newExamQPrompt, setNewExamQPrompt] = useState("");
  const [newExamQOpts, setNewExamQOpts] = useState(
    "Option A | Option B | Option C | Option D"
  );
  const [newExamQCorrect, setNewExamQCorrect] = useState(0);

  // Revoke modal state
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminCertifyOverview();
      setOverview({
        tracks: data.tracks || [],
        lessons: data.lessons || {},
        assessments: data.assessments || [],
        attempts: data.attempts || [],
        certificates: data.certificates || [],
      });
    } catch {
      toast.error("Failed to load Admin Certify data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const studioTrack = overview.tracks.find((t) => t._id === studioTrackId);

  const handleCreateTrack = async (e) => {
    e.preventDefault();
    if (!newTrackTitle.trim()) return;
    try {
      const created = await createAdminTrack({
        title: newTrackTitle.trim(),
        badge: newTrackBadge.trim() || "CERT",
        category: newTrackCategory,
        learningMode: "mixed",
        language: newTrackLang,
        difficulty: newTrackDifficulty,
        estimatedHours: Number(newTrackHours) || 4,
        summary:
          newTrackSummary.trim() ||
          "Structured module-wise track in unified Certify flow.",
      });
      toast.success("Track draft created in unified Module Flow");
      setNewTrackTitle("");
      setNewTrackSummary("");
      await loadOverview();
      if (created?.track?._id) {
        setStudioInitialModId(null);
        setStudioTrackId(created.track._id);
      }
    } catch {
      toast.error("Could not create track");
    }
  };

  const openEditTrackModal = (track) => {
    setEditingTrack(track);
    setEditTitle(track.title || "");
    setEditBadge(track.badge || "CERT");
    setEditLanguage(track.language || "javascript");
    setEditCategory(track.category || "Skill Certification");
    setEditDifficulty(track.difficulty || "Intermediate");
    setEditHours(track.estimatedHours || 6);
    setEditSummary(track.summary || "");
    setEditPrereqs((track.prerequisites || []).join("\n"));
  };

  const handleSaveTrackDetails = async (e) => {
    e.preventDefault();
    if (!editingTrack || !editTitle.trim()) return;
    try {
      await saveAdminTrackDetails(editingTrack._id, {
        title: editTitle.trim(),
        badge: editBadge.trim() || "CERT",
        language: editLanguage,
        category: editCategory,
        difficulty: editDifficulty,
        estimatedHours: Number(editHours) || 4,
        summary: editSummary.trim(),
        prerequisites: editPrereqs
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success("Track details saved");
      setEditingTrack(null);
      await loadOverview();
    } catch {
      toast.error("Failed to save track details");
    }
  };

  const handleForkTrack = async (track) => {
    try {
      const res = await updateAdminTrack(track._id, {
        summary: track.summary,
      });
      if (res.forkedNewVersion) {
        toast.success(
          `Forked new draft v${res.track.version} (${res.track.title})`
        );
      } else {
        toast.success("Draft track saved");
      }
      await loadOverview();
    } catch {
      toast.error("Failed to fork draft track");
    }
  };

  const handleDeleteTrack = async (track) => {
    try {
      await deleteAdminTrack(track._id);
      toast.success(`Removed track "${track.title}"`);
      if (studioTrackId === track._id) {
        setStudioTrackId(null);
      }
      await loadOverview();
    } catch {
      toast.error("Failed to delete track");
    }
  };

  const handleStatusTransition = async (trackId, status) => {
    try {
      await updateAdminTrackStatus(trackId, status);
      toast.success(`Track transitioned to ${status}`);
      await loadOverview();
    } catch {
      toast.error("Failed to update track status");
    }
  };

  const handleAssessmentPatch = async (assessment, patch) => {
    try {
      await updateAdminAssessment(assessment._id, patch);
      toast.success("Assessment policy updated");
      await loadOverview();
    } catch {
      toast.error("Failed to update assessment");
    }
  };

  const handleAddExamQuestion = async (e, assessId) => {
    e.preventDefault();
    if (!newExamQPrompt.trim()) return;
    try {
      await addAdminAssessmentQuestion(assessId, {
        prompt: newExamQPrompt.trim(),
        options: newExamQOpts
          .split("|")
          .map((o) => o.trim())
          .filter(Boolean),
        correctIndex: Number(newExamQCorrect) || 0,
        points: 20,
      });
      toast.success("Exam question added");
      setNewExamQPrompt("");
      await loadOverview();
    } catch {
      toast.error("Could not add exam question");
    }
  };

  const handleDeleteExamQuestion = async (assessId, qId) => {
    try {
      await deleteAdminAssessmentQuestion(assessId, qId);
      toast.success("Exam question removed");
      await loadOverview();
    } catch {
      toast.error("Could not delete question");
    }
  };

  const handleConfirmRevoke = async (e) => {
    e.preventDefault();
    if (!revokeTarget) return;
    try {
      await revokeAdminCertificate(
        revokeTarget.certificateId,
        revokeReason.trim() || "Revoked by Certify Admin"
      );
      toast.success(`Revoked ${revokeTarget.certificateId}`);
      setRevokeTarget(null);
      setRevokeReason("");
      await loadOverview();
    } catch {
      toast.error("Failed to revoke certificate");
    }
  };

  const handleResetDemo = () => {
    resetCertifyDemoStore();
    toast.success("Local Certify preview store reset");
    loadOverview();
  };

  const visibleTracks = overview.tracks.filter((t) => {
    const statusOk = trackFilter === "All" || t.status === trackFilter;
    const q = trackSearch.trim().toLowerCase();
    const queryOk =
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.badge || "").toLowerCase().includes(q) ||
      (t.language || "").toLowerCase().includes(q);
    return statusOk && queryOk;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <CertifyNav breadcrumb="Admin Certify" />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Certify Admin Console
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage all certification tracks in one unified Module &amp;
              Sub-Topic flow — add, edit, reorder, or publish modules across
              C++, DSA, React, Node.js, or new languages like C.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Preview Data
          </button>
        </div>

        {/* TABS */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          {[
            { id: "tracks", label: "Tracks & Modules", icon: Layers },
            {
              id: "assessments",
              label: "Assessments & Exams",
              icon: ClipboardCheck,
            },
            { id: "credentials", label: "Attempts & Revocation", icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  activeTab === tab.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        ) : activeTab === "tracks" ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* CREATE NEW TRACK DRAFT (ALWAYS UNIFIED C++ FLOW) */}
            <form
              onSubmit={handleCreateTrack}
              className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4"
            >
              <div>
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Plus className="h-4 w-4 text-blue-600" />
                  Create New Track (C++ Flow)
                </div>
                <p className="mt-1 text-[11px] font-medium text-cyan-800">
                  All tracks automatically use the expandable Module → Sub-Topic
                  step flow.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  Track Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTrackTitle}
                  onChange={(e) => setNewTrackTitle(e.target.value)}
                  placeholder="e.g. C Programming (Complete Course)"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={newTrackBadge}
                    onChange={(e) => setNewTrackBadge(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Code Language
                  </label>
                  <select
                    value={newTrackLang}
                    onChange={(e) => setNewTrackLang(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="c">C</option>
                    <option value="cpp">C++</option>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="sql">SQL</option>
                    <option value="go">Go</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600">
                    Category
                  </label>
                  <select
                    value={newTrackCategory}
                    onChange={(e) => setNewTrackCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    <option value="Skill Certification">Skill Certification</option>
                    <option value="Role Certification">Role Certification</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">
                    Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newTrackHours}
                    onChange={(e) => setNewTrackHours(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  Difficulty
                </label>
                <select
                  value={newTrackDifficulty}
                  onChange={(e) => setNewTrackDifficulty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Beginner to Intermediate">
                    Beginner to Intermediate
                  </option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={newTrackSummary}
                  onChange={(e) => setNewTrackSummary(e.target.value)}
                  placeholder="What will learners prove?"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                Create Draft &amp; Add Modules
              </button>
            </form>

            {/* UNIFIED TRACK LIST */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={trackSearch}
                    onChange={(e) => setTrackSearch(e.target.value)}
                    placeholder="Filter tracks by title, badge, language..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex gap-1">
                  {["All", "published", "draft", "retired"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTrackFilter(st)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase ${
                        trackFilter === st
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {visibleTracks.map((track) => {
                const modCount = track.modules?.length || 0;
                const topicCount = (track.modules || []).reduce(
                  (sum, m) => sum + (m.topics?.length || 0),
                  0
                );

                return (
                  <div
                    key={track._id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-cyan-300">
                            {track.badge} · v{track.version}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              track.status === "published"
                                ? "bg-emerald-100 text-emerald-700"
                                : track.status === "retired"
                                  ? "bg-slate-200 text-slate-600"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {track.status}
                          </span>
                          <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-bold text-cyan-800">
                            Module &amp; Sub-Topic Flow ·{" "}
                            {(track.language || "js").toUpperCase()}
                          </span>
                        </div>
                        <h2 className="mt-2 text-lg font-extrabold text-slate-900">
                          {track.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-600">
                          {track.summary}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-slate-500">
                          Modules: {modCount} · Topics: {topicCount} ·{" "}
                          {track.estimatedHours || 4}h
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStudioInitialModId(track.modules?.[0]?.id || null);
                            setStudioTrackId(track._id);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-cyan-600 bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-900 hover:bg-cyan-100"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          Manage Modules ({modCount})
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditTrackModal(track)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit Track
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/certify/learn/${track.slug || track._id}`
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Preview
                        </button>

                        {track.status === "published" && (
                          <button
                            type="button"
                            onClick={() => handleForkTrack(track)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
                          >
                            <GitBranch className="h-3.5 w-3.5" />
                            Fork Draft
                          </button>
                        )}

                        {track.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusTransition(track._id, "published")
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusTransition(track._id, "retired")
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300"
                          >
                            <Archive className="h-3.5 w-3.5" />
                            Retire
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteTrack(track)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          title="Delete Track"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* CLICKABLE MODULE CHIPS QUICK-OPEN */}
                    {modCount > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                        {track.modules.map((mod) => (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => {
                              setStudioInitialModId(mod.id);
                              setStudioTrackId(track._id);
                            }}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-900"
                          >
                            {mod.number}. {mod.title} ({mod.topics?.length || 0})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === "assessments" ? (
          <div className="grid gap-4 md:grid-cols-2">
            {overview.assessments.map((assess) => {
              const isOpen = expandedAssessId === assess._id;
              return (
                <div
                  key={assess._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 uppercase">
                        v{assess.version} · {assess.status}
                      </span>
                      <h2 className="mt-2 text-lg font-extrabold text-slate-900">
                        {assess.title}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="text-slate-500">Duration</span>
                      <p className="mt-1 font-extrabold text-slate-900">
                        {assess.durationMinutes} min
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="text-slate-500">Pass Score</span>
                      <p className="mt-1 font-extrabold text-slate-900">
                        {assess.passPercentage}%
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="text-slate-500">Questions</span>
                      <p className="mt-1 font-extrabold text-slate-900">
                        {assess.questions?.length || 0}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAssessmentPatch(assess, {
                          durationMinutes: assess.durationMinutes + 5,
                        })
                      }
                      className="cursor-pointer rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      +5 Min Duration
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleAssessmentPatch(assess, {
                          passPercentage:
                            assess.passPercentage >= 80
                              ? 65
                              : assess.passPercentage + 5,
                        })
                      }
                      className="cursor-pointer rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Cycle Pass %
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedAssessId(isOpen ? null : assess._id)
                      }
                      className="cursor-pointer rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      {isOpen ? "Hide Questions" : "Manage Exam Questions"}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
                      <div className="max-h-44 space-y-2 overflow-y-auto">
                        {(assess.questions || []).map((q, idx) => (
                          <div
                            key={q._id}
                            className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 p-2.5"
                          >
                            <span className="font-semibold text-slate-800">
                              Q{idx + 1}. {q.prompt}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteExamQuestion(assess._id, q._id)
                              }
                              className="cursor-pointer text-rose-600 hover:text-rose-800"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={(e) => handleAddExamQuestion(e, assess._id)}
                        className="space-y-2 rounded-xl bg-blue-50/70 p-3"
                      >
                        <input
                          type="text"
                          required
                          value={newExamQPrompt}
                          onChange={(e) => setNewExamQPrompt(e.target.value)}
                          placeholder="New Exam Question prompt..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={newExamQOpts}
                            onChange={(e) => setNewExamQOpts(e.target.value)}
                            placeholder="A | B | C | D"
                            className="col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={newExamQCorrect}
                            onChange={(e) => setNewExamQCorrect(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value={0}>Ans: A</option>
                            <option value={1}>Ans: B</option>
                            <option value={2}>Ans: C</option>
                            <option value={3}>Ans: D</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="cursor-pointer rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          + Add Exam Question
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* CREDENTIALS TABLE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="text-lg font-extrabold text-slate-900">
                Issued &amp; Revoked Credentials
              </h2>
              <div className="mt-4 space-y-3">
                {overview.certificates.map((cert) => (
                  <div
                    key={cert.certificateId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {cert.certificateId}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            cert.status === "revoked"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {cert.status}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-800">
                        {cert.displayNameSnapshot} — {cert.titleSnapshot}
                      </p>
                      {cert.reason && (
                        <p className="mt-0.5 text-rose-600">
                          Reason: {cert.reason}
                        </p>
                      )}
                    </div>

                    {cert.status === "issued" && (
                      <button
                        type="button"
                        onClick={() => setRevokeTarget(cert)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ATTEMPTS LOG */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Recent Assessment Attempts
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                {overview.attempts.length === 0 ? (
                  <p className="text-slate-500">
                    No assessment attempts recorded yet.
                  </p>
                ) : (
                  overview.attempts.map((att) => (
                    <div
                      key={att._id}
                      className="rounded-xl border border-slate-200 p-3.5"
                    >
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{att.assessmentId}</span>
                        <span className="uppercase">{att.status}</span>
                      </div>
                      <p className="mt-1 text-slate-500">
                        Attempt #{att.attemptNo} • Score:{" "}
                        {att.score !== null ? `${att.score}%` : "In Progress"}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* UNIFIED MODULE & TOPIC STUDIO MODAL */}
      {studioTrack && (
        <CertifyAdminModuleStudio
          key={`${studioTrack._id}-${studioInitialModId || "first"}`}
          tracks={overview.tracks}
          track={studioTrack}
          initialModuleId={studioInitialModId}
          onSelectTrack={(nextTrackId) => {
            setStudioInitialModId(null);
            setStudioTrackId(nextTrackId);
          }}
          onReload={loadOverview}
          onClose={() => {
            setStudioTrackId(null);
            setStudioInitialModId(null);
          }}
        />
      )}

      {/* EDIT TRACK DETAILS MODAL */}
      {editingTrack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setEditingTrack(null)}
        >
          <form
            onSubmit={handleSaveTrackDetails}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Edit Track Details · {editingTrack.badge}
            </h3>

            <div>
              <label className="text-xs font-bold text-slate-600">
                Track Title
              </label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Badge
                </label>
                <input
                  type="text"
                  value={editBadge}
                  onChange={(e) => setEditBadge(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Language
                </label>
                <select
                  value={editLanguage}
                  onChange={(e) => setEditLanguage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="c">C</option>
                  <option value="cpp">C++</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="sql">SQL</option>
                  <option value="go">Go</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Hours
                </label>
                <input
                  type="number"
                  min={1}
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Skill Certification">Skill Certification</option>
                  <option value="Role Certification">Role Certification</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Difficulty
                </label>
                <select
                  value={editDifficulty}
                  onChange={(e) => setEditDifficulty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Beginner to Intermediate">
                    Beginner to Intermediate
                  </option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600">
                Summary
              </label>
              <textarea
                rows={2}
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600">
                Prerequisites (1 per line)
              </label>
              <textarea
                rows={2}
                value={editPrereqs}
                onChange={(e) => setEditPrereqs(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingTrack(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Save Track
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REVOCATION MODAL */}
      {revokeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setRevokeTarget(null)}
        >
          <form
            onSubmit={handleConfirmRevoke}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-lg font-extrabold">Revoke Credential</h3>
            </div>
            <p className="text-xs text-slate-600">
              Revoking{" "}
              <span className="font-mono font-bold">
                {revokeTarget.certificateId}
              </span>{" "}
              immediately updates public verification status to{" "}
              <strong>revoked</strong>.
            </p>
            <input
              type="text"
              required
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="Audit reason for revocation..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Revoke
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}
