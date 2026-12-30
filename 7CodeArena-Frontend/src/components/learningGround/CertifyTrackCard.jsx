import { ArrowRight, BookOpen, Clock, Layers, ShieldCheck } from "lucide-react";

export default function CertifyTrackCard({
  track,
  onStartLearning,
  onInspectTrack,
  onOpenAssessment,
}) {
  const totalLessons = track.lessonCount ?? track.lessonOrder?.length ?? 0;
  const completedLessons = track.completedLessons ?? 0;
  const progressPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/60 hover:shadow-lg">
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-wide text-cyan-300">
              {track.badge || "CERT"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              v{track.version || 1}
            </span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {track.category}
            </span>
          </div>

          <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            {track.difficulty}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-blue-700">
          {track.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {track.summary}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-cyan-600" />
            <span>
              {totalLessons}{" "}
              {track.learningMode === "mixed" || (track.modules?.length || 0) > 0
                ? "Modules"
                : "Lessons"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-blue-600" />
            <span>{track.estimatedHours || 4}h Study</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Pass {track.assessment?.passPercentage ?? 70}%
            </span>
          </div>
        </div>

        {track.enrolled && (
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600">Learning Progress</span>
              <span className="text-blue-700">
                {completedLessons}/{totalLessons} ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => onStartLearning(track)}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
        >
          <BookOpen className="h-3.5 w-3.5" />
          {track.enrolled ? "Continue Learning" : "Enroll & Learn"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        {track.assessment?._id && (
          <button
            type="button"
            onClick={() => onOpenAssessment(track)}
            className="cursor-pointer rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-slate-900 hover:bg-slate-50"
          >
            Exam
          </button>
        )}

        <button
          type="button"
          onClick={() => onInspectTrack(track)}
          className="cursor-pointer rounded-xl border border-transparent px-2.5 py-2.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          Syllabus
        </button>
      </div>
    </div>
  );
}
