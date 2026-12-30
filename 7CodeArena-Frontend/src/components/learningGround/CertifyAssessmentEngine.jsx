import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import CertifyAssessmentTimer from "./CertifyAssessmentTimer";
import { useCertifyAttempt } from "../../hooks/useCertifyAttempt";

export default function CertifyAssessmentEngine() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const candidateName = user?.username || "7CodeArena Learner";

  const {
    meta,
    attempt,
    answers,
    result,
    loading,
    starting,
    submitting,
    saveState,
    lastSavedAt,
    error,
    handleStart,
    updateAnswer,
    handleSubmit,
    handleRetake,
  } = useCertifyAttempt(assessmentId, candidateName);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const questions = attempt?.questions || [];
  const safeIdx = Math.min(currentIdx, Math.max(questions.length - 1, 0));
  const currentQ = questions[safeIdx];

  const answeredCount = questions.filter((q) => {
    const val = answers[q._id];
    return val !== undefined && val !== "";
  }).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb="Assessment Engine" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="h-80 animate-pulse rounded-2xl bg-white p-8" />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center">
            <p className="text-base font-bold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/certify")}
              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
            >
              Back to Catalog
            </button>
          </div>
        ) : result ? (
          /* RESULT SCREEN */
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                      result.attempt.status === "passed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {result.attempt.status === "passed" ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {result.attempt.status}
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
                    {meta?.assessment?.title}
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Attempt #{result.attempt.attemptNo} • Submitted{" "}
                    {result.attempt.submittedAt
                      ? new Date(result.attempt.submittedAt).toLocaleString()
                      : "Just now"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950 px-6 py-4 text-center text-white">
                  <p className="text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                    Final Score
                  </p>
                  <p className="mt-1 text-3xl font-extrabold">
                    {result.attempt.score}%
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Pass mark: {meta?.assessment?.passPercentage}%
                  </p>
                </div>
              </div>

              {result.attempt.breakdown?.length > 0 && (
                <div className="mt-6">
                  <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Question Grading Summary
                  </h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {result.attempt.breakdown.map((b, idx) => (
                      <div
                        key={b.questionId}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
                          b.passed
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-rose-200 bg-rose-50 text-rose-900"
                        }`}
                      >
                        <span>
                          Q{idx + 1} ({b.kind.toUpperCase()})
                        </span>
                        <span>
                          {b.earned}/{b.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.certificate ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 uppercase">
                        <Award className="h-4 w-4" />
                        Credential Issued
                      </div>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        Certificate ID:{" "}
                        <span className="font-mono">
                          {result.certificate.certificateId}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => navigate("/certify/certificates")}
                        className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        Preview & Download PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/certify/verify/${result.certificate.certificateId}`
                          )
                        }
                        className="cursor-pointer rounded-xl border border-emerald-700 bg-white px-4 py-2 text-xs font-bold text-emerald-800"
                      >
                        Public Verify Link
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">
                    Attempt retained under retake policy
                  </p>
                  <p className="mt-1">
                    No certificate is issued for non-passing attempts. Review
                    lessons in the Learning Engine or retry if attempts remain (
                    {meta?.eligibility?.attemptsUsed}/
                    {meta?.eligibility?.maxAttempts} used).
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/certify/learn/${meta?.track?._id}?tab=learn`)
                  }
                  className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Return to Learning Engine
                </button>

                {result.attempt.status !== "passed" &&
                  meta?.eligibility?.eligible && (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIdx(0);
                        handleRetake();
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Prepare Retake Attempt
                    </button>
                  )}
              </div>
            </div>
          </div>
        ) : attempt ? (
          /* LIVE TIMED ASSESSMENT WORKSPACE */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                  {meta?.assessment?.title}
                </h1>
                <p className="text-xs text-slate-500">
                  Attempt #{attempt.attemptNo} • {answeredCount}/
                  {questions.length} answered •{" "}
                  {saveState === "saving"
                    ? "Autosaving..."
                    : saveState === "saved"
                      ? `Saved ${lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : ""}`
                      : "Autosave active"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <CertifyAssessmentTimer
                  expiresAt={attempt.expiresAt}
                  onExpire={() => handleSubmit({ timedOut: true })}
                />

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowConfirmModal(true)}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Assessment"}
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* QUESTION PALETTE */}
              <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
                <p className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
                  Questions ({questions.length})
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2 lg:grid-cols-3">
                  {questions.map((q, idx) => {
                    const isAnswered =
                      answers[q._id] !== undefined && answers[q._id] !== "";
                    const isCurrent = idx === safeIdx;
                    return (
                      <button
                        key={q._id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`cursor-pointer rounded-xl border py-2.5 text-xs font-bold transition ${
                          isCurrent
                            ? "border-slate-900 bg-slate-900 text-white"
                            : isAnswered
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        Q{idx + 1}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* QUESTION BODY */}
              {currentQ && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-9">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs font-bold">
                    <span className="text-blue-700 uppercase">
                      Question {safeIdx + 1} ·{" "}
                      {currentQ.kind === "code" ? "Coding Challenge" : "MCQ"}
                    </span>
                    <span className="rounded bg-slate-100 px-2.5 py-1 text-slate-700">
                      {currentQ.points} pts
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
                    {currentQ.prompt}
                  </h2>

                  {currentQ.kind === "mcq" ? (
                    <div className="mt-5 space-y-3">
                      {(currentQ.options || []).map((opt, optIdx) => {
                        const picked = answers[currentQ._id] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => updateAnswer(currentQ._id, optIdx)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition ${
                              picked
                                ? "border-blue-600 bg-blue-50 font-semibold text-blue-950"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                                picked
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-300 text-slate-600"
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-5 space-y-3">
                      <div className="h-72 overflow-hidden rounded-xl border border-slate-300">
                        <Editor
                          height="100%"
                          language="javascript"
                          theme="vs-dark"
                          value={
                            answers[currentQ._id] ?? currentQ.starterCode ?? ""
                          }
                          onChange={(val) =>
                            updateAnswer(currentQ._id, val || "")
                          }
                          options={{
                            fontSize: 13,
                            minimap: { enabled: false },
                            scrollBeyondLastLine: false,
                            automaticLayout: true,
                          }}
                        />
                      </div>

                      {currentQ.sampleTests?.length > 0 && (
                        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <span className="font-bold text-slate-800">
                            Sample Input:{" "}
                          </span>
                          <span className="font-mono">
                            {JSON.stringify(currentQ.sampleTests[0].input)} →{" "}
                            {JSON.stringify(currentQ.sampleTests[0].expected)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-6 flex justify-between border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                    >
                      Previous
                    </button>

                    {safeIdx < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((i) =>
                            Math.min(questions.length - 1, i + 1)
                          )
                        }
                        className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowConfirmModal(true)}
                        className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Review & Submit
                      </button>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        ) : (
          /* PRE-EXAM ELIGIBILITY & POLICY GATE */
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <button
              type="button"
              onClick={() => navigate("/certify")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Certify Catalog
            </button>

            <div className="mt-4 flex items-center gap-2 text-xs font-extrabold tracking-wider text-blue-700 uppercase">
              <ClipboardCheck className="h-4 w-4" />
              Formal Certification Assessment
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {meta?.assessment?.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Track: <span className="font-semibold">{meta?.track?.title}</span>
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Clock className="h-4 w-4 text-blue-600" />
                  Duration
                </div>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {meta?.assessment?.durationMinutes} min
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Pass Threshold
                </div>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {meta?.assessment?.passPercentage}%
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <RefreshCw className="h-4 w-4 text-purple-600" />
                  Attempts Used
                </div>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {meta?.eligibility?.attemptsUsed} /{" "}
                  {meta?.eligibility?.maxAttempts}
                </p>
              </div>
            </div>

            {meta?.eligibility?.reason && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">Eligibility Notice</p>
                  <p className="mt-0.5">{meta.eligibility.reason}</p>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-6">
              <button
                type="button"
                onClick={() =>
                  navigate(`/certify/learn/${meta?.track?._id}?tab=learn`)
                }
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Review Track Lessons
              </button>

              <button
                type="button"
                disabled={!meta?.eligibility?.eligible || starting}
                onClick={handleStart}
                className="cursor-pointer rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {starting
                  ? "Starting Attempt..."
                  : meta?.activeAttempt
                    ? "Resume Active Attempt"
                    : "Start Timed Assessment"}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* SUBMIT CONFIRM MODAL */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Finalize & Submit Assessment?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              You have answered <strong>{answeredCount}</strong> of{" "}
              <strong>{questions.length}</strong> questions. Once submitted, the
              attempt transitions atomically to grading and cannot be edited.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Keep Working
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setShowConfirmModal(false);
                  handleSubmit({ timedOut: false });
                }}
                className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer2 />
    </div>
  );
}
