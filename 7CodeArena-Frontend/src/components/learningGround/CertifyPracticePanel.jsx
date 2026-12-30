import { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  CheckCircle2,
  Code2,
  HelpCircle,
  Play,
  ShieldAlert,
  XCircle,
} from "lucide-react";

export default function CertifyPracticePanel({
  lesson,
  passedRefs = [],
  syncing,
  onAnswerMcq,
  onRunCode,
}) {
  const practice = lesson?.practice || { mcqs: [], coding: null };
  const mcqs = practice.mcqs || [];
  const coding = practice.coding || null;

  const [selectedChoices, setSelectedChoices] = useState({});
  const [mcqFeedback, setMcqFeedback] = useState({});
  const [codeValue, setCodeValue] = useState(coding?.starterCode || "");
  const [codeResult, setCodeResult] = useState(null);

  const handleMcqSubmit = async (qId) => {
    const selectedIndex = selectedChoices[qId];
    if (selectedIndex === undefined) return;
    const res = await onAnswerMcq(lesson._id, qId, selectedIndex);
    setMcqFeedback((prev) => ({ ...prev, [qId]: res }));
  };

  const handleCodeSubmit = async () => {
    if (!coding) return;
    const res = await onRunCode(lesson._id, coding._id, codeValue, "javascript");
    setCodeResult(res);
  };

  const passedSet = new Set(passedRefs);

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <p className="font-bold">Lesson-Scoped Practice</p>
          <p className="mt-0.5">
            Practice exercises update your Learning Engine progress only and are
            never mixed with official timed assessment scores.
          </p>
        </div>
      </div>

      {/* MCQs */}
      {mcqs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <HelpCircle className="h-4 w-4 text-blue-600" />
            Concept Check MCQs
          </div>

          {mcqs.map((q, qIdx) => {
            const feedback = mcqFeedback[q._id];
            const alreadyPassed = passedSet.has(q._id);
            const selected = selectedChoices[q._id];

            return (
              <div
                key={q._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-600">
                    Question {qIdx + 1}
                  </span>
                  {(alreadyPassed || feedback?.isCorrect) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Passed
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {q.prompt}
                </h3>

                <div className="mt-4 space-y-2.5">
                  {q.options.map((opt, idx) => {
                    const isPicked = selected === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setSelectedChoices((prev) => ({
                            ...prev,
                            [q._id]: idx,
                          }))
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                          isPicked
                            ? "border-blue-600 bg-blue-50 font-semibold text-blue-950"
                            : "border-slate-200 bg-slate-50/50 text-slate-800 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            isPicked
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-300 bg-white text-slate-600"
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={selected === undefined || syncing}
                    onClick={() => handleMcqSubmit(q._id)}
                    className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {syncing ? "Checking..." : "Check Answer"}
                  </button>
                </div>

                {feedback && (
                  <div
                    className={`mt-4 rounded-xl border p-3.5 text-xs ${
                      feedback.isCorrect
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-900"
                    }`}
                  >
                    <p className="flex items-center gap-1.5 font-bold">
                      {feedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Correct! Lesson practice progress updated.
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-600" />
                          Not quite — review the explanation and try again.
                        </>
                      )}
                    </p>
                    {feedback.explanation && (
                      <p className="mt-1 leading-relaxed">
                        {feedback.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CODING EXERCISE */}
      {coding && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 uppercase">
                <Code2 className="h-4 w-4" />
                Coding Practice
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                {coding.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{coding.prompt}</p>
            </div>

            {(passedSet.has(coding._id) || codeResult?.passed) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                All Sample Tests Passed
              </span>
            )}
          </div>

          <div className="h-72 border-b border-slate-200">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={codeValue}
              onChange={(val) => setCodeValue(val || "")}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 px-6 py-3">
            <span className="text-xs text-slate-500">
              {coding.sampleTests?.length || 0} sample tests configured
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setCodeValue(coding.starterCode || "");
                  setCodeResult(null);
                }}
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Reset Starter
              </button>
              <button
                type="button"
                disabled={syncing}
                onClick={handleCodeSubmit}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
                {syncing ? "Evaluating..." : "Run & Submit Practice"}
              </button>
            </div>
          </div>

          {codeResult && (
            <div className="border-t border-slate-200 p-6">
              {codeResult.error ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-mono text-xs text-rose-800">
                  {codeResult.error}
                </div>
              ) : (
                <div className="space-y-2">
                  <p
                    className={`text-xs font-bold ${
                      codeResult.passed ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {codeResult.passed
                      ? "Accepted — sample tests passed and practice progress synced!"
                      : "Some test cases failed — inspect outputs below."}
                  </p>

                  <div className="grid gap-2 md:grid-cols-2">
                    {(codeResult.results || []).map((r) => (
                      <div
                        key={r.index}
                        className={`rounded-xl border p-3 font-mono text-xs ${
                          r.passed
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                            : "border-rose-200 bg-rose-50/70 text-rose-950"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>Case #{r.index}</span>
                          <span>{r.passed ? "PASS" : "FAIL"}</span>
                        </div>
                        <div className="mt-1 truncate">Input: {r.input}</div>
                        <div>Expected: {r.expected}</div>
                        <div>Actual: {r.actual}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
