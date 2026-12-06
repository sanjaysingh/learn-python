import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import type { TraceResult, TracedVariable } from '../types/curriculum';

interface VisualizerPaneProps {
  trace: TraceResult | null;
  stepIndex: number;
  onStepChange: (index: number) => void;
  onStartTrace: () => void;
  isRunning: boolean;
}

function VariableCard({
  variable,
  isChanged,
  sharedWith,
}: {
  variable: TracedVariable;
  isChanged: boolean;
  sharedWith: string[];
}) {
  return (
    <div
      className={`rounded-lg border p-2.5 text-xs transition-colors ${
        isChanged
          ? 'border-amber-400/70 bg-amber-50/70 dark:border-amber-500/60 dark:bg-amber-500/10'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {variable.name}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {variable.type}
          </span>
          {isChanged && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-200/80 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">
              updated
            </span>
          )}
        </div>
        <span
          className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
          title="Object memory reference ID"
        >
          {variable.objectId}
        </span>
      </div>

      {sharedWith.length > 0 && (
        <div className="mt-1.5 text-[11px] text-violet-700 dark:text-violet-300 flex items-center gap-1">
          <GitBranch className="w-3 h-3 shrink-0" />
          <span>Shares memory object with: {sharedWith.join(', ')}</span>
        </div>
      )}

      {variable.isContainer && variable.items && variable.items.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {variable.items.map((item, idx) => (
            <div
              key={`${item.key}-${idx}`}
              className="flex items-stretch rounded border border-slate-200 dark:border-slate-700 overflow-hidden font-mono text-[11px]"
            >
              <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-r border-slate-200 dark:border-slate-700">
                {item.key}
              </span>
              <span className="px-1.5 py-0.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 max-w-[160px] truncate">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-1.5 font-mono text-slate-700 dark:text-slate-200 break-all">
          {variable.repr}
        </div>
      )}
    </div>
  );
}

export function VisualizerPane({
  trace,
  stepIndex,
  onStepChange,
  onStartTrace,
  isRunning,
}: VisualizerPaneProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);

  const steps = trace?.steps ?? [];
  const totalSteps = steps.length;
  const clampedIndex = Math.min(Math.max(stepIndex, 0), Math.max(totalSteps - 1, 0));
  const currentStep = totalSteps > 0 ? steps[clampedIndex] : null;

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;
    if (clampedIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onStepChange(clampedIndex + 1);
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedIndex, totalSteps, speedMs, onStepChange]);

  // Detect shared object IDs (aliasing) among mutable containers in globals & top frame
  const aliasMap = useMemo(() => {
    if (!currentStep) return new Map<string, string[]>();
    const byObjId = new Map<string, string[]>();
    const allVars: TracedVariable[] = [
      ...currentStep.globals,
      ...(currentStep.stack.length > 0
        ? currentStep.stack[currentStep.stack.length - 1].locals
        : []),
    ];
    const seenName = new Set<string>();
    for (const v of allVars) {
      if (!v.isContainer) continue;
      if (seenName.has(v.name)) continue;
      seenName.add(v.name);
      const list = byObjId.get(v.objectId) ?? [];
      list.push(v.name);
      byObjId.set(v.objectId, list);
    }
    return byObjId;
  }, [currentStep]);

  if (!trace || totalSteps === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400">
        <Sparkles className="w-8 h-8 text-amber-500 mb-3" />
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          Step-by-Step Execution Visualizer
        </p>
        <p className="text-xs mt-1 max-w-sm">
          Trace your Python code line-by-line to inspect the live call stack, variable values,
          memory object IDs, and list aliasing.
        </p>
        <button
          type="button"
          onClick={onStartTrace}
          disabled={isRunning}
          className="mt-4 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors disabled:opacity-50"
        >
          {isRunning ? 'Tracing...' : 'Run Step Trace'}
        </button>
      </div>
    );
  }

  const changedSet = new Set(currentStep?.changedVars ?? []);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Controls Bar */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onStepChange(0);
            }}
            disabled={clampedIndex === 0}
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
            title="First step"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onStepChange(Math.max(0, clampedIndex - 1));
            }}
            disabled={clampedIndex === 0}
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
            title="Step back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (clampedIndex >= totalSteps - 1) onStepChange(0);
              setIsPlaying((p) => !p);
            }}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onStepChange(Math.min(totalSteps - 1, clampedIndex + 1));
            }}
            disabled={clampedIndex >= totalSteps - 1}
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
            title="Step forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onStepChange(totalSteps - 1);
            }}
            disabled={clampedIndex >= totalSteps - 1}
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
            title="Last step"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 flex-1 min-w-[160px] max-w-xs">
          <input
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={clampedIndex}
            onChange={(e) => {
              setIsPlaying(false);
              onStepChange(Number(e.target.value));
            }}
            className="w-full accent-amber-500 cursor-pointer"
            aria-label="Execution step scrubber"
          />
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
            {clampedIndex + 1}/{totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
            Line {currentStep?.line} ({currentStep?.event})
          </span>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs"
            aria-label="Playback speed"
          >
            <option value={950}>0.5x</option>
            <option value={550}>1x</option>
            <option value={250}>2x</option>
          </select>
        </div>
      </div>

      {trace.truncated && (
        <div className="px-3 py-1.5 text-xs bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-b border-amber-200 dark:border-amber-500/20">
          Trace capped at {totalSteps} steps to keep the visualizer fast.
        </div>
      )}

      {/* Main inspector grid */}
      <div className="flex-1 overflow-auto p-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Call Stack & Locals */}
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Call Stack ({currentStep?.stack.length ?? 0} frame
            {(currentStep?.stack.length ?? 0) === 1 ? '' : 's'})
          </h4>

          {currentStep?.returnValue !== undefined && (
            <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs font-mono text-emerald-800 dark:text-emerald-300">
              return {'->'} {currentStep.returnValue}
            </div>
          )}

          {currentStep?.exceptionText && (
            <div className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-mono text-rose-800 dark:text-rose-300">
              Exception: {currentStep.exceptionText}
            </div>
          )}

          <div className="space-y-2">
            {currentStep?.stack.map((frame, idx) => {
              const isActiveFrame = idx === currentStep.stack.length - 1;
              return (
                <div
                  key={`${frame.funcName}-${idx}`}
                  className={`rounded-lg border p-2.5 ${
                    isActiveFrame
                      ? 'border-blue-400/60 bg-blue-50/40 dark:border-blue-500/40 dark:bg-blue-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {frame.funcName === '<module>' ? 'Global Module' : `${frame.funcName}()`}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      line {frame.line}
                    </span>
                  </div>
                  {frame.locals.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">No local variables yet</p>
                  ) : (
                    <div className="space-y-1.5">
                      {frame.locals.map((v) => {
                        const shared = (aliasMap.get(v.objectId) ?? []).filter(
                          (other) => other !== v.name,
                        );
                        return (
                          <VariableCard
                            key={v.name}
                            variable={v}
                            isChanged={
                              changedSet.has(`${frame.funcName}.${v.name}`) ||
                              changedSet.has(v.name)
                            }
                            sharedWith={shared}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Output So Far & Globals Summary */}
        <div className="space-y-3">
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Console Output at Step {clampedIndex + 1}
            </h4>
            <pre className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 text-xs font-mono whitespace-pre-wrap min-h-[72px] max-h-[180px] overflow-auto">
              {currentStep?.stdout || '(no output yet)'}
            </pre>
          </div>

          {currentStep && currentStep.stack.length > 1 && currentStep.globals.length > 0 && (
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Global Variables
              </h4>
              <div className="space-y-1.5">
                {currentStep.globals.map((v) => {
                  const shared = (aliasMap.get(v.objectId) ?? []).filter(
                    (other) => other !== v.name,
                  );
                  return (
                    <VariableCard
                      key={v.name}
                      variable={v}
                      isChanged={changedSet.has(v.name)}
                      sharedWith={shared}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
