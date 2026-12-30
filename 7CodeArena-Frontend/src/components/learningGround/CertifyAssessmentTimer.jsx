import { useState, useEffect, useRef } from "react";
import { Clock } from "lucide-react";

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function CertifyAssessmentTimer({ expiresAt, onExpire }) {
  const [remainingMs, setRemainingMs] = useState(() =>
    expiresAt ? Math.max(0, new Date(expiresAt).getTime() - Date.now()) : 0
  );
  const firedRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!expiresAt) return undefined;
    const targetTime = new Date(expiresAt).getTime();

    const interval = setInterval(() => {
      const next = Math.max(0, targetTime - Date.now());
      setRemainingMs(next);
      if (next === 0 && !firedRef.current) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const isCritical = remainingMs > 0 && remainingMs <= 60 * 1000;
  const isWarning = remainingMs > 60 * 1000 && remainingMs <= 5 * 60 * 1000;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-extrabold ${
        isCritical
          ? "animate-pulse border-rose-500 bg-rose-500/15 text-rose-600"
          : isWarning
            ? "border-amber-400 bg-amber-50 text-amber-700"
            : "border-slate-200 bg-slate-900 text-cyan-300"
      }`}
      title="Display timer only — server enforces official expiry"
    >
      <Clock className="h-4 w-4" />
      <span>{formatDuration(remainingMs)}</span>
    </div>
  );
}
