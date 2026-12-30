import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Sparkles,
} from "lucide-react";

export default function CertifyLessonContent({
  lesson,
  isRead,
  syncing,
  onMarkRead,
  onGoToTab,
}) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  const content = lesson?.content || {};

  const handleCopy = (code, idx) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <BookOpen className="h-3.5 w-3.5" />
            {lesson.moduleKey}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isRead
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isRead ? "Read Completed" : "Unread"}
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          {lesson.title}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          {content.overview}
        </p>

        {content.keyTakeaways?.length > 0 && (
          <div className="mt-6 rounded-xl border border-cyan-200 bg-cyan-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-cyan-900 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
              Key Takeaways
            </div>
            <ul className="mt-3 space-y-2">
              {content.keyTakeaways.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-800"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {(content.sections || []).map((sec, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-900">{sec.heading}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {sec.body}
          </p>

          {sec.code && (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                <span className="font-mono uppercase">
                  {sec.language || "javascript"}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(sec.code, idx)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
                <code>{sec.code}</code>
              </pre>
            </div>
          )}
        </div>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="text-xs text-slate-500">
          <span className="font-bold text-slate-700">Completion Rule: </span>
          {lesson.completionRule}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isRead && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => onMarkRead(lesson._id)}
              className="cursor-pointer rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
            >
              {syncing ? "Saving..." : "Mark Lesson as Read"}
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              if (!isRead) {
                await onMarkRead(lesson._id);
              }
              onGoToTab("visualize");
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            Continue to Visualize
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
