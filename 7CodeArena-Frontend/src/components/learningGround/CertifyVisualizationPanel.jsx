import { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from "lucide-react";

function BinarySearchCanvas({ step }) {
  const arr = step.array || [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2.5 py-4">
        {arr.map((val, idx) => {
          const inWindow = idx >= step.low && idx <= step.high;
          const isMid = idx === step.mid;
          const isFound = idx === step.foundIndex;

          return (
            <div key={idx} className="flex flex-col items-center gap-2">
              <div className="flex h-6 items-center gap-1 text-[10px] font-bold uppercase">
                {idx === step.low && (
                  <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-blue-300">
                    low
                  </span>
                )}
                {isMid && (
                  <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-amber-300">
                    mid
                  </span>
                )}
                {idx === step.high && (
                  <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-purple-300">
                    high
                  </span>
                )}
              </div>

              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 font-mono text-base font-extrabold transition-all duration-300 ${
                  isFound
                    ? "scale-105 border-emerald-400 bg-emerald-500/25 text-emerald-200 shadow-lg shadow-emerald-500/20"
                    : isMid
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : inWindow
                        ? "border-cyan-400/60 bg-slate-800 text-white"
                        : "border-slate-800 bg-slate-900/60 text-slate-600 opacity-45"
                }`}
              >
                {val}
              </div>

              <span className="font-mono text-[11px] text-slate-500">
                [{idx}]
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-4 text-xs font-semibold text-slate-300">
        <span className="rounded-lg bg-slate-900 px-3 py-1.5">
          Target: <strong className="text-cyan-300">{step.target}</strong>
        </span>
        <span className="rounded-lg bg-slate-900 px-3 py-1.5">
          Active Range:{" "}
          <strong className="text-white">
            [{step.low}, {step.high}]
          </strong>
        </span>
        <span className="rounded-lg bg-slate-900 px-3 py-1.5">
          Mid Value:{" "}
          <strong className="text-amber-300">{arr[step.mid]}</strong>
        </span>
      </div>
    </div>
  );
}

function SlidingWindowCanvas({ step }) {
  const arr = step.array || [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2.5 py-4">
        {arr.map((val, idx) => {
          const inWindow = idx >= step.left && idx <= step.right;
          return (
            <div key={idx} className="flex flex-col items-center gap-2">
              <div className="h-5 text-[10px] font-bold text-cyan-300 uppercase">
                {idx === step.left && "L"}
                {idx === step.left && idx === step.right && " / "}
                {idx === step.right && "R"}
              </div>
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 font-mono text-base font-extrabold transition-all duration-300 ${
                  inWindow
                    ? "scale-105 border-cyan-400 bg-cyan-500/20 text-white shadow-md shadow-cyan-500/20"
                    : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                [{idx}]
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-4 text-xs font-semibold text-slate-300">
        <span className="rounded-lg bg-slate-900 px-3 py-1.5">
          Window Sum:{" "}
          <strong className="text-cyan-300">{step.windowSum}</strong>
        </span>
        <span className="rounded-lg bg-slate-900 px-3 py-1.5">
          Best Sum:{" "}
          <strong className="text-emerald-300">{step.bestSum}</strong>
        </span>
      </div>
    </div>
  );
}

function BfsGraphCanvas({ spec, step }) {
  const nodes = spec.nodes || [];
  const edges = spec.edges || [];
  const visitedSet = new Set(step.visited || []);

  const nodeMap = {};
  nodes.forEach((n) => {
    nodeMap[n.id] = n;
  });

  return (
    <div className="grid items-center gap-6 lg:grid-cols-12">
      <div className="flex justify-center lg:col-span-7">
        <svg viewBox="0 0 360 250" className="h-60 w-full max-w-md">
          {edges.map(([u, v], idx) => {
            const nu = nodeMap[u];
            const nv = nodeMap[v];
            if (!nu || !nv) return null;
            const bothVisited = visitedSet.has(u) && visitedSet.has(v);
            return (
              <line
                key={idx}
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke={bothVisited ? "#22d3ee" : "#334155"}
                strokeWidth={bothVisited ? 3 : 2}
              />
            );
          })}

          {nodes.map((node) => {
            const isActive = step.active === node.id;
            const isVisited = visitedSet.has(node.id);
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={22}
                  fill={
                    isActive
                      ? "#f59e0b"
                      : isVisited
                        ? "#06b6d4"
                        : "#1e293b"
                  }
                  stroke={isActive ? "#fde68a" : "#64748b"}
                  strokeWidth={2.5}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="700"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3 text-xs lg:col-span-5">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <span className="font-bold text-slate-400 uppercase">
            FIFO Queue
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(step.queue || []).length === 0 ? (
              <span className="text-slate-500">Empty</span>
            ) : (
              step.queue.map((qId, idx) => (
                <span
                  key={`${qId}-${idx}`}
                  className="rounded-md bg-cyan-500/20 px-2.5 py-1 font-mono font-bold text-cyan-300"
                >
                  {qId}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <span className="font-bold text-slate-400 uppercase">
            Visited Order
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(step.visited || []).map((vId) => (
              <span
                key={vId}
                className="rounded-md bg-emerald-500/20 px-2.5 py-1 font-mono font-bold text-emerald-300"
              >
                {vId}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-slate-300">
          Distance Level: <strong className="text-amber-300">{step.level}</strong>
        </div>
      </div>
    </div>
  );
}

function EventLoopCanvas({ step }) {
  const lanes = [
    {
      title: "Call Stack / Execution",
      items: step.callStack || [],
      accent: "border-cyan-500/40 bg-cyan-500/10 text-cyan-200",
    },
    {
      title: "Microtasks / Scheduling",
      items: step.microtasks || [],
      accent: "border-amber-500/40 bg-amber-500/10 text-amber-200",
    },
    {
      title: "Commit / Worker Queue",
      items: step.commitQueue || [],
      accent: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
    },
  ];

  return (
    <div className="grid gap-4 py-2 md:grid-cols-3">
      {lanes.map((lane) => (
        <div
          key={lane.title}
          className="rounded-xl border border-slate-800 bg-slate-900/90 p-4"
        >
          <p className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
            {lane.title}
          </p>
          <div className="mt-3 space-y-2">
            {lane.items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 p-3 text-center text-xs text-slate-500">
                Idle
              </div>
            ) : (
              lane.items.map((entry, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 font-mono text-xs font-semibold ${lane.accent}`}
                >
                  {entry}
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CertifyVisualizationPanel({
  lesson,
  isVisualized,
  onMarkVisualized,
  onGoToTab,
}) {
  const spec = lesson?.visualizationSpec || { steps: [] };
  const steps = spec.steps || [];

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1400);

  const safeIndex = Math.min(stepIndex, Math.max(steps.length - 1, 0));
  const currentStep = steps[safeIndex];

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return undefined;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, speedMs, steps.length]);

  const handleStepTo = (nextIdx) => {
    const clamped = Math.max(0, Math.min(nextIdx, steps.length - 1));
    setStepIndex(clamped);
    if (clamped === steps.length - 1 && !isVisualized) {
      onMarkVisualized(lesson._id);
    }
  };

  if (!currentStep) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        No interactive visualization configured for this lesson yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-cyan-400 uppercase">
              Interactive Visualizer
            </span>
            <h2 className="mt-1 text-xl font-extrabold">{spec.title}</h2>
            <p className="mt-1 text-xs text-slate-400">{spec.subtitle}</p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isVisualized
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isVisualized ? "Visualization Completed" : "Step Through to Complete"}
          </span>
        </div>

        {/* CANVAS */}
        <div className="my-6 rounded-xl border border-slate-800/90 bg-slate-900/50 p-4">
          {spec.type === "binary_search" && (
            <BinarySearchCanvas step={currentStep} />
          )}
          {spec.type === "sliding_window" && (
            <SlidingWindowCanvas step={currentStep} />
          )}
          {spec.type === "bfs_graph" && (
            <BfsGraphCanvas spec={spec} step={currentStep} />
          )}
          {spec.type === "event_loop" && (
            <EventLoopCanvas step={currentStep} />
          )}
        </div>

        {/* STEP EXPLANATION */}
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
            <span>
              Step {safeIndex + 1} of {steps.length}: {currentStep.label}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate-100">{currentStep.note}</p>
        </div>

        {/* CONTROLS */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                handleStepTo(0);
              }}
              className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                handleStepTo(safeIndex - 1);
              }}
              className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              title="Step Back"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (safeIndex >= steps.length - 1) {
                  setStepIndex(0);
                }
                setIsPlaying((prev) => !prev);
                if (!isVisualized) {
                  onMarkVisualized(lesson._id);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Play
                </>
              )}
            </button>

            <button
              type="button"
              disabled={safeIndex >= steps.length - 1}
              onClick={() => {
                setIsPlaying(false);
                handleStepTo(safeIndex + 1);
              }}
              className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              title="Step Forward"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <span>Speed</span>
            {[
              { label: "0.75x", ms: 2000 },
              { label: "1x", ms: 1400 },
              { label: "2x", ms: 700 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSpeedMs(opt.ms)}
                className={`cursor-pointer rounded-md px-2 py-1 font-bold ${
                  speedMs === opt.ms
                    ? "bg-white text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* STEP DOTS */}
        <div className="mt-4 flex gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                handleStepTo(idx);
              }}
              className={`h-2 flex-1 cursor-pointer rounded-full transition-all ${
                idx === safeIndex
                  ? "bg-cyan-400"
                  : idx < safeIndex
                    ? "bg-emerald-500/70"
                    : "bg-slate-800"
              }`}
              title={s.label}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs text-slate-600">
          Ready to apply this concept? Practice exercises update your lesson
          progress inside the same engine.
        </p>

        <div className="flex gap-3">
          {!isVisualized && (
            <button
              type="button"
              onClick={() => onMarkVisualized(lesson._id)}
              className="cursor-pointer rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
            >
              Mark Visualized
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              if (!isVisualized) {
                await onMarkVisualized(lesson._id);
              }
              onGoToTab("practice");
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            Continue to Practice
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
