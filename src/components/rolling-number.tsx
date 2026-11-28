"use client";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface RollingNumberProps {
  value: number;
}

export function RollingNumber({ value }: RollingNumberProps) {
  const isNegative = value < 0;
  const digits = Math.abs(value).toString().split("");

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="digit-mask inline-flex items-center justify-center overflow-hidden py-2 font-mono text-7xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-8xl"
    >
      <span className="sr-only">{value}</span>

      <span
        aria-hidden="true"
        className={`inline-block overflow-hidden transition-[max-width,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isNegative
            ? "max-w-[1ch] translate-x-0 opacity-100"
            : "max-w-0 -translate-x-2 opacity-0"
        }`}
      >
        −
      </span>

      {digits.map((char, index) => {
        const digit = Number(char);
        // Key by place value from right (units, tens, hundreds...) so adding a leading digit doesn't reset lower reels.
        const placeFromRight = digits.length - 1 - index;

        return (
          <span
            key={placeFromRight}
            aria-hidden="true"
            className="relative inline-block h-[1.15em] w-[0.65em] overflow-hidden"
          >
            <span
              className="flex flex-col will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(0, -${digit * 10}%, 0)`,
              }}
            >
              {DIGITS.map((d) => (
                <span
                  key={d}
                  className="flex h-[1.15em] items-center justify-center leading-none"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}
