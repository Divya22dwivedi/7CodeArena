import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Code2,
  Compass,
  Download,
  ExternalLink,
  Flame,
  GraduationCap,
  History,
  Mail,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import {
  downloadCertificatePdf,
  enrollInTrack,
  fetchStudentDashboard,
  saveLearnerProfile,
} from "../../utils/certifyApi";

const DASHBOARD_TABS = [
  { id: "overview", label: "Overview" },
  { id: "courses", label: "Courses & Progress" },
  { id: "certificates", label: "My Certificates" },
  { id: "analytics", label: "Analytics & Milestones" },
];

export default function CertifyDashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("overview");
  const [courseFilter, setCourseFilter] = useState("all");
  const [expandedModulesCard, setExpandedModulesCard] = useState({});
  const [downloadingCertId, setDownloadingCertId] = useState(null);
  const [enrollingTrackId, setEnrollingTrackId] = useState(null);

  // Edit Profile modal state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    displayName: "",
    headline: "",
    goalRole: "",
    weeklyTargetModules: 4,
    bio: "",
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchStudentDashboard();
      setData(res);
    } catch {
      toast.error("Failed to load Certify dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const enrolledTracks = data?.enrolledTracks || [];
  const availableTracks = data?.availableTracks || [];
  const practiceHistory = data?.practiceHistory || [];
  const attempts = data?.attempts || [];
  const certificates = data?.certificates || [];
  const learnerProfile = data?.learnerProfile || {};
  const stats = data?.learningStats || {};

  const issuedCertificates = certificates.filter((c) => c.status === "issued");
  const enrolledCount = stats.enrolledCount ?? enrolledTracks.length;
  const completedCoursesCount =
    stats.completedCoursesCount ??
    enrolledTracks.filter((t) => t.isCompleted).length;
  const inProgressCoursesCount = Math.max(
    0,
    enrolledCount - completedCoursesCount
  );
  const completedModulesCount =
    stats.completedModulesCount ??
    enrolledTracks.reduce((sum, t) => sum + (t.completedCount || 0), 0);
  const totalModulesCount =
    stats.totalModulesCount ??
    enrolledTracks.reduce((sum, t) => sum + (t.totalLessons || 0), 0);

  const displayName =
    learnerProfile.displayName?.trim() ||
    user?.username ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "7CodeArena Learner";

  const avatarInitials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const userEmail = user?.emailId || user?.email || "";
  const weeklyTarget = Math.max(
    1,
    Number(learnerProfile.weeklyTargetModules) || 4
  );
  const weeklyProgressPct = Math.min(
    100,
    Math.round((completedModulesCount / weeklyTarget) * 100)
  );

  const resumeCandidate =
    enrolledTracks.find((e) => !e.isCompleted) || enrolledTracks[0] || null;

  const filteredCourses = enrolledTracks.filter((entry) => {
    if (courseFilter === "completed") return Boolean(entry.isCompleted);
    if (courseFilter === "in_progress") return !entry.isCompleted;
    return true;
  });

  const milestones = [
    {
      id: "first-enroll",
      title: "Track Explorer",
      desc: "Enrolled in your first certification track",
      unlocked: enrolledCount >= 1,
      icon: Compass,
    },
    {
      id: "quiz-starter",
      title: "MCQ Challenger",
      desc: "Solved topic MCQs inside interactive modules",
      unlocked: (stats.mcqsCorrect || 0) >= 1 || practiceHistory.length >= 1,
      icon: Sparkles,
    },
    {
      id: "module-finisher",
      title: "Module Finisher",
      desc: "Completed at least 1 full course module",
      unlocked: completedModulesCount >= 1,
      icon: Flame,
    },
    {
      id: "certified-earner",
      title: "Certified Graduate",
      desc: "Earned an official 7CodeArena credential",
      unlocked: issuedCertificates.length >= 1,
      icon: Trophy,
    },
  ];

  const handleOpenEditProfile = () => {
    setProfileForm({
      displayName: learnerProfile.displayName || user?.username || "",
      headline: learnerProfile.headline || "Full-Stack & Systems Learner",
      goalRole: learnerProfile.goalRole || "Software Engineer",
      weeklyTargetModules: Number(learnerProfile.weeklyTargetModules) || 4,
      bio:
        learnerProfile.bio ||
        "Mastering core computer science, programming languages, and verifiable engineering skills on 7CodeArena.",
    });
    setEditingProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await saveLearnerProfile({
        displayName: profileForm.displayName.trim(),
        headline: profileForm.headline.trim(),
        goalRole: profileForm.goalRole.trim(),
        weeklyTargetModules: Math.max(
          1,
          Number(profileForm.weeklyTargetModules) || 4
        ),
        bio: profileForm.bio.trim(),
      });
      toast.success("Student profile updated");
      setEditingProfile(false);
      await loadDashboard();
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleDownloadCert = async (cert) => {
    setDownloadingCertId(cert.certificateId);
    try {
      await downloadCertificatePdf(cert);
      toast.success("Certificate PDF downloaded");
    } catch {
      toast.error("Unable to generate PDF");
    } finally {
      setDownloadingCertId(null);
    }
  };

  const handleEnrollTrack = async (track) => {
    setEnrollingTrackId(track._id);
    try {
      await enrollInTrack(track._id);
      toast.success(`Enrolled in ${track.title}`);
      await loadDashboard();
    } catch {
      toast.error("Could not enroll in track");
    } finally {
      setEnrollingTrackId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb="Student Dashboard" />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* STUDENT PROFILE HERO SECTION */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-[#0e2a4f] to-[#0c4b6e] p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {/* Avatar */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-cyan-400/50 bg-slate-900 text-2xl font-extrabold text-cyan-300 shadow-md">
                {user?.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{avatarInitials || "7C"}</span>
                )}
              </div>

              {/* Identity & Bio */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200 ring-1 ring-cyan-400/30">
                    <UserCheck className="h-3 w-3" />
                    {isAuthenticated ? "Verified Learner" : "Student Profile"}
                  </span>
                  {user?.role && (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-200">
                      {user.role}
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    Goal: {learnerProfile.goalRole || "Software Engineer"}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {displayName}&apos;s Certify Dashboard
                </h1>

                <p className="text-sm font-medium text-cyan-100">
                  {learnerProfile.headline || "Full-Stack & Systems Learner"}
                  {userEmail && (
                    <span className="ml-3 inline-flex items-center gap-1 text-xs text-slate-300">
                      <Mail className="h-3 w-3" />
                      {userEmail}
                    </span>
                  )}
                </p>

                {learnerProfile.bio && (
                  <p className="max-w-2xl text-xs leading-relaxed text-slate-300">
                    {learnerProfile.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Profile Action Buttons */}
            <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-end">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleOpenEditProfile}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView("certificates")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  <Award className="h-3.5 w-3.5" />
                  My Certificates ({issuedCertificates.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/certify")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-300"
                >
                  Explore All Tracks
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Study Target Strip inside Profile Banner */}
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-cyan-200">
                <Target className="h-3.5 w-3.5" />
                Module Completion Goal: {completedModulesCount} / {weeklyTarget}{" "}
                modules finished
              </span>
              <span className="font-extrabold text-emerald-300">
                {weeklyProgressPct}% of Goal
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                style={{ width: `${weeklyProgressPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* 5 SUMMARY METRIC CARDS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => {
              setCourseFilter("all");
              setActiveView("courses");
            }}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-400"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <BookOpen className="h-4 w-4 text-blue-600" />
              Enrolled Courses
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {enrolledCount}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-blue-700">
              {inProgressCoursesCount} active in progress
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setCourseFilter("completed");
              setActiveView("courses");
            }}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-emerald-400"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <GraduationCap className="h-4 w-4 text-emerald-600" />
              Courses Completed
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {completedCoursesCount}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-emerald-700">
              of {enrolledCount} enrolled tracks
            </p>
          </button>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <CheckCircle2 className="h-4 w-4 text-cyan-600" />
              Modules Completed
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {completedModulesCount}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              out of {totalModulesCount} total modules
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveView("certificates")}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-amber-400"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <Award className="h-4 w-4 text-amber-500" />
              My Certificates
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {issuedCertificates.length}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-700">
              View &amp; download PDFs
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveView("analytics")}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-purple-400"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <ClipboardCheck className="h-4 w-4 text-purple-600" />
              Practice Mastery
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats.mcqAccuracyPercent || 0}%
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {stats.mcqsCorrect || 0} MCQs · {stats.codingSolved || 0} Coding
            </p>
          </button>
        </div>

        {/* DASHBOARD NAVIGATION TABS */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {DASHBOARD_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeView === tab.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/certify/certificates")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Open Certificate Wallet
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        ) : activeView === "certificates" ? (
          /* DEDICATED MY CERTIFICATES SECTION INSIDE DASHBOARD */
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  My Earned &amp; Issued Certificates ({certificates.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Download official PDF credentials or open verification links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/certify/verify")}
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Verify Credential ID
              </button>
            </div>

            {certificates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <Award className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-800">
                  No certificates issued yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Complete any course modules or pass its certification exam to
                  unlock your certificate.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {certificates.map((cert) => {
                  const isRevoked = cert.status === "revoked";
                  return (
                    <div
                      key={cert.certificateId}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              isRevoked
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {isRevoked ? (
                              <ShieldAlert className="h-3 w-3" />
                            ) : (
                              <ShieldCheck className="h-3 w-3" />
                            )}
                            {cert.status}
                          </span>
                          <span className="font-mono text-xs font-semibold text-slate-500">
                            {cert.certificateId}
                          </span>
                        </div>

                        <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                          {cert.titleSnapshot}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          Awarded to{" "}
                          <span className="font-bold text-slate-800">
                            {cert.displayNameSnapshot}
                          </span>{" "}
                          • Score: {cert.score}% •{" "}
                          {new Date(cert.issuedAt).toLocaleDateString()}
                        </p>
                        {cert.reason && (
                          <p className="mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
                            Note: {cert.reason}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          disabled={downloadingCertId === cert.certificateId}
                          onClick={() => handleDownloadCert(cert)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingCertId === cert.certificateId
                            ? "Generating..."
                            : "Download PDF"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/certify/verify/${cert.certificateId}`)
                          }
                          className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Verify Link
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : activeView === "analytics" ? (
          /* PRACTICE MASTERY + MILESTONES + ATTEMPTS */
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
              <h2 className="text-base font-extrabold text-slate-900">
                Learning &amp; Practice Mastery
              </h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-blue-50 p-4">
                  <span className="font-bold text-blue-800 uppercase">
                    MCQs Solved
                  </span>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.mcqsCorrect || 0} / {stats.mcqsAnswered || 0}
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    {stats.mcqAccuracyPercent || 0}% first-check accuracy
                  </p>
                </div>
                <div className="rounded-xl bg-purple-50 p-4">
                  <span className="font-bold text-purple-800 uppercase">
                    Theory Q&amp;As Checked
                  </span>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.conceptsReviewed || 0}
                  </p>
                  <p className="mt-0.5 text-slate-600">Concept answers reviewed</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4">
                  <span className="font-bold text-amber-800 uppercase">
                    Coding Challenges
                  </span>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.codingSolved || 0}
                  </p>
                  <p className="mt-0.5 text-slate-600">Marked solved in IDE</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <span className="font-bold text-emerald-800 uppercase">
                    Module Assignments
                  </span>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.assignmentsDone || 0}
                  </p>
                  <p className="mt-0.5 text-slate-600">Tasks completed</p>
                </div>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
              <h2 className="text-base font-extrabold text-slate-900">
                Achievement Milestones
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {milestones.map((m) => {
                  const Icon = m.icon;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-4 text-xs ${
                        m.unlocked
                          ? "border-emerald-200 bg-emerald-50/60"
                          : "border-slate-200 bg-slate-50 opacity-70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`h-4 w-4 ${
                            m.unlocked ? "text-emerald-600" : "text-slate-400"
                          }`}
                        />
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            m.unlocked
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {m.unlocked ? "Unlocked" : "Locked"}
                        </span>
                      </div>
                      <p className="mt-2 font-extrabold text-slate-900">
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-slate-600">{m.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* OVERVIEW OR COURSES TAB */
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT 7 COLS: RESUME SPOTLIGHT + ENROLLED & DISCOVER TRACKS */}
            <section className="space-y-5 lg:col-span-7">
              {activeView === "overview" && resumeCandidate && (
                <div className="rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0d4a82] px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
                        <Code2 className="h-3 w-3" />
                        Continue Learning
                      </span>
                      <h2 className="mt-2 text-lg font-extrabold text-slate-900">
                        {resumeCandidate.track.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {resumeCandidate.completedCount}/
                        {resumeCandidate.totalLessons} modules done •{" "}
                        {resumeCandidate.completionPercent}% overall progress
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/certify/learn/${resumeCandidate.track.slug || resumeCandidate.track._id}`
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0d4a82] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      Resume Course
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Enrolled Courses ({filteredCourses.length})
                </h2>

                <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
                  {[
                    { id: "all", label: `All (${enrolledCount})` },
                    {
                      id: "in_progress",
                      label: `In Progress (${inProgressCoursesCount})`,
                    },
                    {
                      id: "completed",
                      label: `Completed (${completedCoursesCount})`,
                    },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCourseFilter(f.id)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                        courseFilter === f.id
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  {courseFilter === "completed"
                    ? "No completed courses yet — finish all modules in an enrolled track to earn 100% completion!"
                    : "No matching enrolled tracks found. Enroll in a course below to get started."}
                </div>
              ) : (
                filteredCourses.map((entry) => {
                  const showAllMods = Boolean(
                    expandedModulesCard[entry.track._id]
                  );
                  const displayedLessons = showAllMods
                    ? entry.lessons
                    : entry.lessons.slice(0, 4);

                  return (
                    <div
                      key={entry.track._id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-cyan-300">
                              {entry.track.badge}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                entry.isCompleted
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {entry.isCompleted ? "Completed ✓" : "In Progress"}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                            {entry.track.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {entry.completedCount}/{entry.totalLessons} modules •{" "}
                            {entry.completedTopics || 0}/{entry.totalTopics || 0}{" "}
                            topics covered
                          </p>
                        </div>

                        <span className="text-sm font-extrabold text-blue-700">
                          {entry.completionPercent}%
                        </span>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
                          style={{ width: `${entry.completionPercent}%` }}
                        />
                      </div>

                      <div className="mt-4 space-y-2">
                        {displayedLessons.map((l) => (
                          <div
                            key={l._id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/certify/learn/${entry.track._id}/${l._id}`
                                )
                              }
                              className="cursor-pointer text-left font-bold text-slate-800 hover:text-blue-700"
                            >
                              {l.title}
                            </button>

                            <div className="flex gap-1.5 font-bold">
                              <span
                                className={`rounded px-2 py-0.5 ${
                                  l.progress?.readAt
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                Started
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 ${
                                  l.progress?.visualizedAt
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                Topics
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 ${
                                  (l.progress?.practicePassedRefs?.length ||
                                    0) > 0
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                Done
                              </span>
                            </div>
                          </div>
                        ))}

                        {entry.lessons.length > 4 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedModulesCard((prev) => ({
                                ...prev,
                                [entry.track._id]: !prev[entry.track._id],
                              }))
                            }
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                          >
                            {showAllMods ? (
                              <>
                                Show fewer modules
                                <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                Show all {entry.lessons.length} modules
                                <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/certify/learn/${entry.track._id}`)
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          Resume Workspace <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        {entry.track.assessmentId && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/certify/assessment/${entry.track.assessmentId}`
                              )
                            }
                            className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            Open Assessment
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* DISCOVER & QUICK-ENROLL OTHER COURSES */}
              {availableTracks.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Recommended Courses to Enroll ({availableTracks.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigate("/certify")}
                      className="cursor-pointer text-xs font-bold text-blue-700 hover:underline"
                    >
                      View Catalog
                    </button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {availableTracks.map((t) => (
                      <div
                        key={t._id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                            {t.badge}
                          </span>
                          <p className="mt-1 truncate font-bold text-slate-900">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {t.modules?.length || 0} Modules
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={enrollingTrackId === t._id}
                          onClick={() => handleEnrollTrack(t)}
                          className="shrink-0 cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {enrollingTrackId === t._id ? "..." : "Enroll"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* RIGHT 5 COLS: MY CERTIFICATES WIDGET + MILESTONES + ATTEMPTS + PRACTICE */}
            <section className="space-y-6 lg:col-span-5">
              {/* MY CERTIFICATES QUICK PANEL */}
              <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <Award className="h-4 w-4 text-amber-500" />
                    My Certificates ({issuedCertificates.length})
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView("certificates")}
                    className="cursor-pointer text-xs font-bold text-blue-700 hover:underline"
                  >
                    See All
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {certificates.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Complete a course or pass its exam to earn a verifiable
                      certificate.
                    </p>
                  ) : (
                    certificates.slice(0, 3).map((cert) => (
                      <div
                        key={cert.certificateId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                cert.status === "issued"
                                  ? "bg-emerald-500"
                                  : "bg-rose-500"
                              }`}
                            />
                            <p className="truncate font-bold text-slate-900">
                              {cert.titleSnapshot}
                            </p>
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                            {cert.certificateId}
                          </p>
                        </div>

                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadCert(cert)}
                            className="cursor-pointer rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700"
                            title="Download Certificate PDF"
                          >
                            PDF
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/certify/verify/${cert.certificateId}`)
                            }
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                          >
                            Verify
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* SKILL MILESTONES STRIP */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <Trophy className="h-4 w-4 text-emerald-600" />
                    Learner Milestones
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView("analytics")}
                    className="cursor-pointer text-xs font-bold text-blue-700 hover:underline"
                  >
                    Details
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl border px-3 py-2 text-xs ${
                        m.unlocked
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-slate-200 bg-slate-50 text-slate-400"
                      }`}
                    >
                      <p className="font-bold">{m.title}</p>
                      <p className="text-[10px]">
                        {m.unlocked ? "Unlocked ✓" : "Locked"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* OFFICIAL EXAM ATTEMPTS */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <ClipboardCheck className="h-4 w-4 text-purple-600" />
                  Official Assessment Attempts
                </div>
                <div className="mt-3 space-y-2.5">
                  {attempts.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No official certification attempts taken yet.
                    </p>
                  ) : (
                    attempts.map((att) => (
                      <div
                        key={att._id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            Attempt #{att.attemptNo} ({att.assessmentId})
                          </p>
                          <p className="text-slate-500">
                            Status: {att.status}
                            {att.score !== null ? ` • Score: ${att.score}%` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/certify/assessment/${att.assessmentId}`)
                          }
                          className="cursor-pointer font-bold text-blue-700 hover:underline"
                        >
                          View
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* RECENT PRACTICE HISTORY */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <History className="h-4 w-4 text-cyan-600" />
                  Recent Practice History
                </div>
                <div className="mt-3 space-y-2">
                  {practiceHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Complete MCQs or coding exercises inside a module.
                    </p>
                  ) : (
                    practiceHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {item.lessonTitle}
                          </p>
                          <p className="text-[11px] text-slate-500 uppercase">
                            {item.kind} •{" "}
                            {new Date(item.at).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            item.passed
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {item.passed ? "Passed" : "Retry"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* EDIT STUDENT PROFILE MODAL */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setEditingProfile(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Edit Student Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600">
                Display Name (shown on Dashboard &amp; Certificates)
              </label>
              <input
                type="text"
                value={profileForm.displayName}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, displayName: e.target.value }))
                }
                placeholder="e.g. Divya Dwivedi"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Headline
                </label>
                <input
                  type="text"
                  value={profileForm.headline}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, headline: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Target Role
                </label>
                <input
                  type="text"
                  value={profileForm.goalRole}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, goalRole: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600">
                Module Target Goal
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={profileForm.weeklyTargetModules}
                onChange={(e) =>
                  setProfileForm((f) => ({
                    ...f,
                    weeklyTargetModules: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600">Bio</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, bio: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer2 />
    </div>
  );
}
