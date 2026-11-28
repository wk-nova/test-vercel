"use client";

import { useCallback, useEffect, useState } from "react";
import { RollingNumber } from "./rolling-number";

const STEPS = [1, 5, 10] as const;
const MILESTONE_STEP = 25;

type StepValue = (typeof STEPS)[number];

interface DeltaBurst {
  id: number;
  amount: number;
}

interface CounterState {
  count: number;
  interactions: number;
  peak: number;
  pulseKey: number;
}

const INITIAL_STATE: CounterState = {
  count: 0,
  interactions: 0,
  peak: 0,
  pulseKey: 0,
};

export function CounterCard() {
  const [state, setState] = useState<CounterState>(INITIAL_STATE);
  const [step, setStep] = useState<StepValue>(1);
  const [bursts, setBursts] = useState<DeltaBurst[]>([]);

  const { count, interactions, peak, pulseKey } = state;

  const applyDelta = useCallback((delta: number) => {
    setState((prev) => {
      const nextCount = prev.count + delta;
      return {
        count: nextCount,
        interactions: prev.interactions + 1,
        peak: Math.max(prev.peak, nextCount),
        pulseKey: prev.pulseKey + 1,
      };
    });

    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-4), { id, amount: delta }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 650);
  }, []);

  const increment = useCallback(() => applyDelta(step), [applyDelta, step]);
  const decrement = useCallback(() => applyDelta(-step), [applyDelta, step]);

  const reset = useCallback(() => {
    setState(INITIAL_STATE);
    setBursts([]);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      if (
        event.key === "ArrowUp" ||
        event.key === "+" ||
        event.key === "=" ||
        event.code === "Space"
      ) {
        event.preventDefault();
        increment();
      } else if (event.key === "ArrowDown" || event.key === "-") {
        event.preventDefault();
        decrement();
      } else if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        reset();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [increment, decrement, reset]);

  const positiveCount = Math.max(0, count);
  const currentMilestone =
    (Math.floor(positiveCount / MILESTONE_STEP) + 1) * MILESTONE_STEP;
  const milestoneProgress =
    positiveCount === 0
      ? 0
      : ((positiveCount % MILESTONE_STEP) / MILESTONE_STEP) || 1;
  const activeStepIndex = STEPS.indexOf(step);

  return (
    <section
      aria-label="Interaktywny licznik kliknięć"
      className="relative w-full max-w-md"
    >
      {/* Subtle reactive glow behind the surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] opacity-75 blur-3xl transition-opacity duration-500"
        style={{
          background:
            count < 0
              ? "radial-gradient(circle at 50% 45%, rgba(244, 63, 94, 0.22), transparent 68%)"
              : "radial-gradient(circle at 50% 45%, var(--glow-primary), transparent 68%)",
        }}
      />

      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
        {/* Top specular highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
        />

        {/* Card header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Licznik impulsów
            </span>
          </div>

          <button
            type="button"
            onClick={reset}
            disabled={count === 0 && interactions === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 cursor-pointer"
          >
            Reset
            <kbd className="font-mono text-[10px] opacity-70">R</kbd>
          </button>
        </div>

        {/* Rolling counter display */}
        <div className="relative my-8 flex min-h-[7.5rem] flex-col items-center justify-center">
          {/* Pulse halo on each click */}
          {pulseKey > 0 && (
            <span
              key={pulseKey}
              aria-hidden="true"
              className={`animate-pulse-ring pointer-events-none absolute h-28 w-28 rounded-full border ${
                count < 0
                  ? "border-rose-500/40"
                  : "border-indigo-400/45"
              }`}
            />
          )}

          {/* Floating +N / -N deltas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-8"
          >
            {bursts.map((burst) => (
              <span
                key={burst.id}
                className={`animate-float-delta absolute left-1/2 top-0 font-mono text-sm font-semibold ${
                  burst.amount > 0
                    ? "text-indigo-500 dark:text-indigo-400"
                    : "text-rose-500 dark:text-rose-400"
                }`}
              >
                {burst.amount > 0 ? `+${burst.amount}` : burst.amount}
              </span>
            ))}
          </div>

          <RollingNumber value={count} />

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {count === 0
              ? "Gotowy — kliknij lub naciśnij Spację"
              : count > 0 && positiveCount % MILESTONE_STEP === 0
                ? `Próg ${positiveCount} osiągnięty`
                : count > 0
                  ? `Do kolejnego progu (${currentMilestone}): ${currentMilestone - positiveCount}`
                  : "Tryb ujemny — wróć powyżej zera"}
          </p>
        </div>

        {/* Milestone progress track (compositor-only scaleX) */}
        <div className="mb-6">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `scaleX(${milestoneProgress})` }}
            />
          </div>
        </div>

        {/* Primary controls */}
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <button
            type="button"
            onClick={decrement}
            aria-label={`Odejmij ${step}`}
            className="group flex h-14 items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-base font-medium text-[var(--text-primary)] transition-[transform,border-color,background-color] duration-150 hover:border-[var(--border-strong)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 cursor-pointer"
          >
            <span className="font-mono text-lg leading-none">−{step}</span>
          </button>

          <button
            type="button"
            onClick={increment}
            aria-label={`Dodaj ${step}`}
            className="group relative flex h-14 items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-indigo-600 text-base font-semibold text-white shadow-[0_10px_28px_-10px_rgba(99,102,241,0.75)] transition-[transform,background-color,box-shadow] duration-150 hover:bg-indigo-500 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/35"
            />
            <span className="font-mono text-lg leading-none">+{step}</span>
            <span className="text-sm font-medium text-indigo-100">Kliknij</span>
          </button>
        </div>

        {/* Step size segmented selector with sliding pill */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
          <span className="pl-2.5 text-xs font-medium text-[var(--text-muted)]">
            Krok
          </span>
          <div
            role="radiogroup"
            aria-label="Wielkość kroku licznika"
            className="relative grid grid-cols-3 rounded-xl bg-[var(--bg-canvas)]/70 p-0.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-[10px] bg-[var(--bg-surface)] shadow-xs ring-1 ring-[var(--border-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(${activeStepIndex * 100}%, 0, 0)`,
              }}
            />
            {STEPS.map((value) => {
              const active = step === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setStep(value)}
                  className={`relative z-10 min-w-[3rem] rounded-[10px] px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-indigo-500 cursor-pointer ${
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  +{value}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact session metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-5">
          <div className="rounded-xl bg-[var(--bg-elevated)]/65 px-3 py-2.5 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">Kliknięcia</div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
              {interactions}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)]/65 px-3 py-2.5 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">Rekord</div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
              {peak}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)]/65 px-3 py-2.5 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">Cel</div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-indigo-500 dark:text-indigo-400">
              {currentMilestone}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
