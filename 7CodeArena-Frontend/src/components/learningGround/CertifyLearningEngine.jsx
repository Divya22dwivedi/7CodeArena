import { useMemo } from "react";
import { useNavigate, useParams } from "react-router";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import CertifyMixedWorkspace from "./CertifyMixedWorkspace";
import { useCertifyProgress } from "../../hooks/useCertifyProgress";
import { ensureTrackHasMixedModules } from "../../utils/certifyModuleEngine";

export default function CertifyLearningEngine() {
  const { trackId, lessonId } = useParams();
  const navigate = useNavigate();

  const {
    track,
    lessons,
    mixedProgress,
    assessment,
    loading,
    error,
  } = useCertifyProgress(trackId, lessonId);

  const unifiedMixedTrack = useMemo(() => {
    if (!track) return null;
    const lessonMap = Object.fromEntries(
      (lessons || []).map((l) => [l._id, l])
    );
    return ensureTrackHasMixedModules(track, lessonMap);
  }, [track, lessons]);

  if (!loading && !error && unifiedMixedTrack) {
    return (
      <CertifyMixedWorkspace
        key={`${unifiedMixedTrack._id}-${lessonId || "start"}`}
        track={unifiedMixedTrack}
        assessment={assessment}
        initialMixedProgress={mixedProgress}
        initialModuleId={lessonId || null}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb={track?.title || "Learning Engine"} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-4" />
            <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-8" />
          </div>
        ) : (
          <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center">
            <p className="text-base font-bold text-rose-700">
              {error || "Track not found"}
            </p>
            <button
              type="button"
              onClick={() => navigate("/certify")}
              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
            >
              Back to Certify Catalog
            </button>
          </div>
        )}
      </main>

      <Footer2 />
    </div>
  );
}
