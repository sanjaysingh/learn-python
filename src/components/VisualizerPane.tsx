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
      className="border p-2.5 text-xs transition-colors"
      style={{
        borderColor: isChanged ? 'var(--trace-border)' : 'var(--border)',
        backgroundColor: isChanged ? 'var(--trace-soft)' : 'var(--surface)',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono font-semibold text-[var(--ink)]">
            {variable.name}
          </span>
          <span
            className="px-1.5 py-0.5 text-[10px] font-mono bg-[var(--bg-subtle)] text-[var(--ink-muted)]"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            {variable.type}
          </span>
          {isChanged && (
            <span
              className="px-1.5 py-0.5 text-[10px] font-mono font-medium"
              style={{
                backgroundColor: 'var(--trace)',
                color: 'var(--trace-ink)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              updated
            </span>
          )}
        </div>
        <span
          className="font-mono text-[10px] px-1.5 py-0.5 bg-[var(--accent-soft)] text-[var(--accent)]"
          style={{ borderRadius: 'var(--radius-sm)' }}
          title="Object memory reference ID"
        >
          {variable.objectId}
        </span>
      </div>

      {sharedWith.length > 0 && (
        <div className="mt-1.5 text-[11px] text-[var(--accent)] flex items-center gap-1">
          <GitBranch className="w-3 h-3 shrink-0" />
          <span>Shares memory object with: {sharedWith.join(', ')}</span>
        </div>
      )}

      {variable.isContainer && variable.items && variable.items.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {variable.items.map((item, idx) => (
            <div
              key={`${item.key}-${idx}`}
              className="flex items-stretch border border-[var(--border)] overflow-hidden font-mono text-[11px]"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <span className="px-1.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--ink-muted)] border-r border-[var(--border)]">
                {item.key}
              </span>
              <span className="px-1.5 py-0.5 bg-[var(--surface)] text-[var(--ink)] max-w-[160px] truncate">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-1.5 font-mono text-[var(--ink-secondary)] break-all">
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
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)]">
        <Sparkles className="w-7 h-7 text-[var(--trace)] mb-3" />
        <p className="text-sm font-medium text-[var(--ink)]">
          Step-by-Step Execution Visualizer
        </p>
        <p className="text-xs mt-1 max-w-sm leading-relaxed">
          Trace your Python code line-by-line to inspect the live call stack, variable values,
          memory object IDs, and list aliasing.
        </p>
        <button
          type="button"
          onClick={onStartTrace}
          disabled={isRunning}
          className="mt-4 px-4 py-2 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
          style={{
            backgroundColor: 'var(--trace)',
            color: 'var(--trace-ink)',
            borderRadius: 'var(--radius-sm)',
          }}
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
      <div className="px-3 py-2 border-b border-[var(--border)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onStepChange(0);
            }}
            disabled={clampedIndex === 0}
            className="p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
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
            className="p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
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
            className="px-2.5 py-1 text-xs font-medium flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: 'var(--trace)',
              color: 'var(--trace-ink)',
              borderRadius: 'var(--radius-sm)',
            }}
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
            className="p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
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
            className="p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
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
            className="w-full cursor-pointer"
            style={{ accentColor: 'var(--trace)' }}
            aria-label="Execution step scrubber"
          />
          <span className="text-xs font-mono text-[var(--ink-secondary)] whitespace-nowrap">
            {clampedIndex + 1}/{totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className="px-2 py-0.5 bg-[var(--bg-subtle)] border border-[var(--border)] font-mono text-[var(--ink)]"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            Line {currentStep?.line} ({currentStep?.event})
          </span>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] px-1.5 py-0.5 text-xs font-mono"
            style={{ borderRadius: 'var(--radius-sm)' }}
            aria-label="Playback speed"
          >
            <option value={950}>0.5x</option>
            <option value={550}>1x</option>
            <option value={250}>2x</option>
          </select>
        </div>
      </div>

      {trace.truncated && (
        <div
          className="px-3 py-1.5 text-xs border-b"
          style={{
            backgroundColor: 'var(--trace-soft)',
            borderColor: 'var(--trace-border)',
            color: 'var(--trace)',
          }}
        >
          Trace capped at {totalSteps} steps to keep the visualizer fast.
        </div>
      )}

      {/* Main inspector grid */}
      <div className="flex-1 overflow-auto p-3.5 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {/* Call Stack & Locals */}
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Call Stack ({currentStep?.stack.length ?? 0} frame
            {(currentStep?.stack.length ?? 0) === 1 ? '' : 's'})
          </h4>

          {currentStep?.returnValue !== undefined && (
            <div
              className="px-2.5 py-1.5 border text-xs font-mono"
              style={{
                backgroundColor: 'var(--run-soft)',
                borderColor: 'var(--run-border)',
                color: 'var(--run)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              return {'->'} {currentStep.returnValue}
            </div>
          )}

          {currentStep?.exceptionText && (
            <div
              className="px-2.5 py-1.5 border text-xs font-mono"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Exception: {currentStep.exceptionText}
            </div>
          )}

          <div className="space-y-2">
            {currentStep?.stack.map((frame, idx) => {
              const isActiveFrame = idx === currentStep.stack.length - 1;
              return (
                <div
                  key={`${frame.funcName}-${idx}`}
                  className="border p-3"
                  style={{
                    borderColor: isActiveFrame ? 'var(--accent-border)' : 'var(--border)',
                    backgroundColor: isActiveFrame ? 'var(--accent-soft)' : 'var(--bg)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono font-semibold text-[var(--ink)]">
                      {frame.funcName === '<module>' ? 'Global Module' : `${frame.funcName}()`}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                      line {frame.line}
                    </span>
                  </div>
                  {frame.locals.length === 0 ? (
                    <p className="text-[11px] text-[var(--ink-muted)] italic">
                      No local variables yet
                    </p>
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
            <h4 className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2">
              Console Output at Step {clampedIndex + 1}
            </h4>
            <pre
              className="p-3 border text-xs font-mono whitespace-pre-wrap min-h-[72px] max-h-[180px] overflow-auto"
              style={{
                backgroundColor: 'var(--code-bg)',
                borderColor: 'var(--code-border)',
                color: 'var(--code-fg)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {currentStep?.stdout || '(no output yet)'}
            </pre>
          </div>

          {currentStep && currentStep.stack.length > 1 && currentStep.globals.length > 0 && (
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2">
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
