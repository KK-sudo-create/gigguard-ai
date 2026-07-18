import type { ProtectionScore } from "@/lib/protection-score";

// Hand-rolled SVG donut — avoids recharts' useSyncExternalStore loops under React 19.
export function ScoreRing({ score, size = 200 }: { score: ProtectionScore; size?: number }) {
  const overall = Math.max(0, Math.min(100, score.overall));
  const stroke = size * 0.12;
  const r = size / 2 - stroke / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - overall / 100);
  const color =
    overall >= 70 ? "var(--success)" : overall >= 40 ? "var(--warning)" : "var(--destructive)";
  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--muted)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-5xl font-semibold leading-none">{overall}</div>
          <div className="mt-1 text-xs text-muted-foreground tracking-wider uppercase">of 100</div>
        </div>
      </div>
    </div>
  );
}
