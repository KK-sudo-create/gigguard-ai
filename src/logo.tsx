// GigGuard AI logo — emerald shield with a subtle heart/checkmark cutout.
// Minimal, SVG, scales cleanly, uses semantic tokens.
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

export function Logo({ className, showWordmark = true, size = 36 }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <div className="leading-none">
          <div className="font-display text-lg font-bold tracking-tight">GigGuard</div>
          <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
            AI Protection
          </div>
        </div>
      )}
    </div>
  );
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden
    >
      <defs>
        <linearGradient id="ggShield" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0" stopColor="oklch(0.72 0.17 158)" />
          <stop offset="1" stopColor="oklch(0.58 0.16 168)" />
        </linearGradient>
        <filter id="ggBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>
      <path
        d="M20 2.5 L34 7.2 C34.8 7.5 35.4 8.3 35.4 9.2 L35.4 20.5 C35.4 28.4 30 34.8 20.8 37.4 C20.3 37.5 19.7 37.5 19.2 37.4 C10 34.8 4.6 28.4 4.6 20.5 L4.6 9.2 C4.6 8.3 5.2 7.5 6 7.2 L20 2.5 Z"
        fill="url(#ggShield)"
      />
      <path
        d="M20 2.5 L34 7.2 C34.8 7.5 35.4 8.3 35.4 9.2 L35.4 20.5 C35.4 28.4 30 34.8 20.8 37.4 C20.3 37.5 19.7 37.5 19.2 37.4 C10 34.8 4.6 28.4 4.6 20.5 L4.6 9.2 C4.6 8.3 5.2 7.5 6 7.2 L20 2.5 Z"
        fill="white"
        opacity="0.08"
        filter="url(#ggBlur)"
      />
      {/* Heart-check inside */}
      <path
        d="M13.5 19.5 L18 24 L27 14.5"
        stroke="white"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
