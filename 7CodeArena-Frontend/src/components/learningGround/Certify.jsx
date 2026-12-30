import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import CertifyTrackCard from "./CertifyTrackCard";
import {
  enrollInTrack,
  fetchCertifyTrackById,
  fetchCertifyTracks,
} from "../../utils/certifyApi";

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Learning Engine",
    desc: "Learn structured concepts, step through visualizers, and practice inside one workspace.",
    icon: BookOpen,
  },
  {
    step: "02",
    title: "Timed Assessment",
    desc: "Prove mastery in a server-timed exam with autosave and clear retake rules.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Certification",
    desc: "Earn an idempotent credential with opaque certificate ID and instant PDF download.",
    icon: Award,
  },
  {
    step: "04",
    title: "Public Verification",
    desc: "Share QR-linked verification showing valid or revoked status to employers.",
    icon: ShieldCheck,
  },
];

const CertifyPage = () => {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [inspectedTrack, setInspectedTrack] = useState(null);

  useEffect(() => {
    let active = true;
    fetchCertifyTracks()
      .then((list) => {
        if (active) setTracks(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) toast.error("Failed to load Certify catalog");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartLearning = async (track) => {
    try {
      await enrollInTrack(track._id);
      navigate(`/certify/learn/${track.slug || track._id}`);
    } catch {
      toast.error("Could not open track workspace");
    }
  };

  const handleOpenAssessment = (track) => {
    if (!track.assessment?._id) return;
    navigate(`/certify/assessment/${track.assessment._id}`);
  };

  const handleInspectTrack = async (track) => {
    try {
      const detail = await fetchCertifyTrackById(track._id);
      setInspectedTrack(detail);
    } catch {
      toast.error("Unable to fetch track syllabus");
    }
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    const cleaned = verifyCode.trim();
    if (!cleaned) {
      navigate("/certify/verify");
      return;
    }
    navigate(`/certify/verify/${encodeURIComponent(cleaned)}`);
  };

  const filteredTracks = tracks.filter((t) => {
    const matchesCategory = category === "All" || t.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      (t.badge || "").toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb="Catalog" />

      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#0e2a4f] to-slate-900 px-4 py-14 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-cyan-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Learn • Understand • Practice • Prove • Certify
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                7CodeArena Certification Engine
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Master technical tracks inside one unified Learn, Visualize, and
                Practice engine — then earn verifiable credentials through
                timed certification exams.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/certify/dashboard")}
                  className="cursor-pointer rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  Open Student Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/certify/certificates")}
                  className="cursor-pointer rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  My Certificates
                </button>
              </div>
            </div>

            {/* PUBLIC QUICK VERIFY CARD */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleVerifySubmit}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <ShieldCheck className="h-4 w-4" />
                  Public Credential Verification
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  Verify any 7CodeArena certificate ID or QR link instantly.
                </p>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                    placeholder="e.g. 7CA-CERT-9F4A2C8B1E"
                    className="w-full rounded-xl border border-white/20 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200"
                  >
                    Verify
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
                  <span>Try sample:</span>
                  <button
                    type="button"
                    onClick={() => navigate("/certify/verify/7CA-CERT-9F4A2C8B1E")}
                    className="cursor-pointer rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-emerald-300 hover:bg-emerald-500/30"
                  >
                    Valid ID
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/certify/verify/7CA-CERT-REV0K3D99")}
                    className="cursor-pointer rounded bg-rose-500/20 px-2 py-0.5 font-mono text-rose-300 hover:bg-rose-500/30"
                  >
                    Revoked ID
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* 4-STAGE JOURNEY STRIP */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      STEP {item.step}
                    </span>
                    <Icon className="h-4 w-4 text-cyan-300" />
                  </div>
                  <h2 className="mt-2 text-sm font-bold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CATALOG FILTERS & TRACK GRID */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Published Certification Tracks
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a track to enter the integrated Learning Engine or jump to
              its assessment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks..."
                className="w-56 rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex rounded-xl border border-slate-200 bg-white p-1">
              {["All", "Role Certification", "Skill Certification"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    category === cat
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-700">
              No matching published tracks found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search filter or publish a draft from Admin
              Certify.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTracks.map((track) => (
              <CertifyTrackCard
                key={track._id}
                track={track}
                onStartLearning={handleStartLearning}
                onInspectTrack={handleInspectTrack}
                onOpenAssessment={handleOpenAssessment}
              />
            ))}
          </div>
        )}
      </main>

      {/* TRACK SYLLABUS MODAL */}
      {inspectedTrack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setInspectedTrack(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-cyan-300">
                  {inspectedTrack.badge} • v{inspectedTrack.version}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  {inspectedTrack.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedTrack(null)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {inspectedTrack.summary}
            </p>

            {inspectedTrack.prerequisites?.length > 0 && (
              <div className="mt-5">
                <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Prerequisites
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {inspectedTrack.prerequisites.map((pre, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {pre}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                {inspectedTrack.learningMode === "mixed" ||
                (inspectedTrack.modules?.length || 0) > 0
                  ? "Course Modules (Concept · MCQs · Concept Qs · Coding · Summary)"
                  : "Integrated Lessons (Learn · Visualize · Practice)"}
              </h4>
              <div className="mt-2 space-y-2">
                {(inspectedTrack.modules?.length || 0) > 0
                  ? inspectedTrack.modules.map((mod) => (
                      <div
                        key={mod.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm"
                      >
                        <div>
                          <span className="text-xs font-bold text-blue-600">
                            Module {mod.number} · {mod.topics?.length || 0} Topics
                          </span>
                          <p className="font-semibold text-slate-900">
                            {mod.title}
                          </p>
                        </div>
                        <CheckCircle2 className="h-4 w-4 text-slate-300" />
                      </div>
                    ))
                  : (inspectedTrack.lessons || []).map((lesson, idx) => (
                      <div
                        key={lesson._id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm"
                      >
                        <div>
                          <span className="text-xs font-bold text-blue-600">
                            {lesson.moduleKey || `Lesson ${idx + 1}`}
                          </span>
                          <p className="font-semibold text-slate-900">
                            {lesson.title}
                          </p>
                        </div>
                        <CheckCircle2 className="h-4 w-4 text-slate-300" />
                      </div>
                    ))}
              </div>
            </div>

            {inspectedTrack.assessment && (
              <div className="mt-6 rounded-xl bg-blue-50 p-4 text-xs text-blue-900">
                <p className="font-bold">Certification Assessment Policy</p>
                <p className="mt-1">
                  Duration: {inspectedTrack.assessment.durationMinutes} min •
                  Pass score: {inspectedTrack.assessment.passPercentage}% • Max
                  attempts:{" "}
                  {inspectedTrack.assessment.retakePolicy?.maxAttempts ?? 3}
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setInspectedTrack(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = inspectedTrack;
                  setInspectedTrack(null);
                  handleStartLearning(target);
                }}
                className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Enter Learning Engine
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer2 />
    </div>
  );
};

export default CertifyPage;
