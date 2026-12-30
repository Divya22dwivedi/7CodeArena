import { useState, useEffect, useCallback, useMemo } from "react";
import {
  fetchTrackLessons,
  updateLessonProgress,
  submitLessonMcq,
  submitLessonCode,
} from "../utils/certifyApi";

export function useCertifyProgress(trackId, lessonIdFromRoute) {
  const [track, setTrack] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [mixedProgress, setMixedProgress] = useState({});
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const loadTrackWorkspace = useCallback(async () => {
    if (!trackId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTrackLessons(trackId);
      setTrack(data.track);
      setEnrollment(data.enrollment);
      setLessons(data.lessons || []);
      setMixedProgress(data.mixedProgress || {});
      setAssessment(data.assessment || null);
    } catch (err) {
      setError(err.message || "Failed to load learning workspace");
    } finally {
      setLoading(false);
    }
  }, [trackId]);

  useEffect(() => {
    loadTrackWorkspace();
  }, [loadTrackWorkspace]);

  const activeLesson = useMemo(() => {
    if (!lessons.length) return null;
    if (lessonIdFromRoute) {
      const match = lessons.find((l) => l._id === lessonIdFromRoute);
      if (match) return match;
    }
    return lessons[0];
  }, [lessons, lessonIdFromRoute]);

  const applyProgressUpdate = useCallback((lessonId, nextProgress) => {
    setLessons((prev) =>
      prev.map((item) =>
        item._id === lessonId ? { ...item, progress: nextProgress } : item
      )
    );
  }, []);

  const markRead = useCallback(
    async (lessonId) => {
      setSyncing(true);
      try {
        const res = await updateLessonProgress(lessonId, { read: true });
        if (res?.progress) applyProgressUpdate(lessonId, res.progress);
        return res?.progress;
      } finally {
        setSyncing(false);
      }
    },
    [applyProgressUpdate]
  );

  const markVisualized = useCallback(
    async (lessonId) => {
      setSyncing(true);
      try {
        const res = await updateLessonProgress(lessonId, { visualized: true });
        if (res?.progress) applyProgressUpdate(lessonId, res.progress);
        return res?.progress;
      } finally {
        setSyncing(false);
      }
    },
    [applyProgressUpdate]
  );

  const answerMcq = useCallback(
    async (lessonId, questionId, selectedIndex) => {
      setSyncing(true);
      try {
        const res = await submitLessonMcq(lessonId, {
          questionId,
          selectedIndex,
        });
        if (res?.progress) applyProgressUpdate(lessonId, res.progress);
        return res;
      } finally {
        setSyncing(false);
      }
    },
    [applyProgressUpdate]
  );

  const runPracticeCode = useCallback(
    async (lessonId, problemId, code, language) => {
      setSyncing(true);
      try {
        const res = await submitLessonCode(lessonId, {
          problemId,
          code,
          language,
        });
        if (res?.progress) applyProgressUpdate(lessonId, res.progress);
        return res;
      } finally {
        setSyncing(false);
      }
    },
    [applyProgressUpdate]
  );

  const completionPercent = useMemo(() => {
    if (!lessons.length) return 0;
    const completed = lessons.filter((l) => l.progress?.completedAt).length;
    return Math.round((completed / lessons.length) * 100);
  }, [lessons]);

  return {
    track,
    enrollment,
    lessons,
    mixedProgress,
    setMixedProgress,
    activeLesson,
    assessment,
    loading,
    error,
    syncing,
    completionPercent,
    markRead,
    markVisualized,
    answerMcq,
    runPracticeCode,
    reload: loadTrackWorkspace,
  };
}
