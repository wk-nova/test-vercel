import { CounterCard } from "@/components/counter-card";
import { Snowfall } from "@/components/snowfall";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-[var(--bg-canvas)]">
      {/* Subtle ambient background grid & radial light */}
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[44rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--glow-primary) 0%, var(--glow-secondary) 45%, transparent 72%)",
        }}
      />
      <Snowfall />

      {/* Top navigation bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.85)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Pulse
            </span>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              Next.js · Tailwind v4
            </span>
          </div>
        </div>

        <ThemeToggle />
      </header>

      {/* Main centered interactive showcase */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-8">
        <div className="mb-8 max-w-md text-center">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Czysty start, płynny ruch.
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            Minimalistyczna strona testowa w Next.js App Router z animacją
            odometru na GPU i natychmiastowym przełącznikiem motywu.
          </p>
        </div>

        <CounterCard />
      </main>

      {/* Subtle keyboard shortcut legend */}
      <footer className="relative z-10 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-6 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
            Spacja
          </kbd>
          lub
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
            ↑
          </kbd>
          dodaj
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
            ↓
          </kbd>
          odejmij
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
            R
          </kbd>
          reset
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
            T
          </kbd>
          motyw
        </span>
      </footer>
    </div>
  );
}
