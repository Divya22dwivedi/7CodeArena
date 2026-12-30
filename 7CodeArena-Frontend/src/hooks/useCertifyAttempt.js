import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchAssessmentMeta,
  startAssessmentAttempt,
  autosaveAttemptAnswers,
  submitAssessmentAttempt,
  fetchAttemptResult,
} from "../utils/certifyApi";

export function useCertifyAttempt(assessmentId, candidateName) {
  const [meta, setMeta] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState("idle");
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [error, setError] = useState(null);

  const autosaveTimerRef = useRef(null);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const loadMeta = useCallback(async () => {
    if (!assessmentId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAssessmentMeta(assessmentId);
      setMeta(data);
      if (data.activeAttempt) {
        setAttempt(data.activeAttempt);
        setAnswers(data.activeAttempt.answers || {});
      } else if (data.attempts?.length > 0 && data.eligibility?.passedAlready) {
        const passedAttempt = data.attempts.find((a) => a.status === "passed");
        if (passedAttempt) {
          const resData = await fetchAttemptResult(passedAttempt._id);
          setResult(resData);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to load assessment");
    } finally {
      setLoading(false);
    }
  }, [assessmentId]);

  useEffect(() => {
    loadMeta();
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [loadMeta]);

  const handleStart = useCallback(async () => {
    setStarting(true);
    setError(null);
    try {
      const res = await startAssessmentAttempt(assessmentId);
      setAttempt(res.attempt);
      setAnswers(res.attempt.answers || {});
      setResult(null);
    } catch (err) {
      setError(err.message || "Unable to start assessment");
    } finally {
      setStarting(false);
    }
  }, [assessmentId]);

  const updateAnswer = useCallback(
    (questionId, value) => {
      setAnswers((prev) => {
        const next = { ...prev, [questionId]: value };
        if (attempt?._id && attempt.status === "in_progress") {
          setSaveState("saving");
          if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
          autosaveTimerRef.current = setTimeout(async () => {
            try {
              const saved = await autosaveAttemptAnswers(attempt._id, next);
              setLastSavedAt(saved.savedAt || new Date().toISOString());
              setSaveState("saved");
            } catch {
              setSaveState("error");
            }
          }, 500);
        }
        return next;
      });
    },
    [attempt]
  );

  const handleSubmit = useCallback(
    async ({ timedOut = false } = {}) => {
      if (!attempt?._id || submitting) return;
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      setSubmitting(true);
      setError(null);
      try {
        const res = await submitAssessmentAttempt(
          attempt._id,
          answersRef.current,
          { candidateName, timedOut }
        );
        setAttempt(null);
        setResult(res);
        const refreshed = await fetchAssessmentMeta(assessmentId);
        setMeta(refreshed);
      } catch (err) {
        setError(err.message || "Failed to submit assessment");
      } finally {
        setSubmitting(false);
      }
    },
    [attempt, assessmentId, candidateName, submitting]
  );

  const handleRetake = useCallback(() => {
    setResult(null);
    setAttempt(null);
    setAnswers({});
    setSaveState("idle");
  }, []);

  return {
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
    reload: loadMeta,
  };
}
