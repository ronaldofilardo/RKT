'use client';

interface ContextBadgesProps {
  isMatchPoint: boolean;
  isSetPoint: boolean;
  isBreakPoint: boolean;
  isTiebreak: boolean;
  isSuperTiebreak: boolean;
  pointsHistory?: string[];
}

export function ContextBadges({ isMatchPoint, isSetPoint, isBreakPoint, isTiebreak, isSuperTiebreak, pointsHistory = [] }: ContextBadgesProps) {
  const badges: { text: string; color: string }[] = [];

  if (isSuperTiebreak) {
    badges.push({ text: 'Super Tie-Break!', color: 'bg-telemetry-error/15 text-telemetry-error border-telemetry-error/30' });
  } else if (isTiebreak) {
    badges.push({ text: 'Tie-Break!', color: 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/30' });
  }

  if (isMatchPoint) {
    badges.push({ text: 'Match Point!', color: 'bg-telemetry-purple/15 text-telemetry-purple border-telemetry-purple/30' });
  } else if (isSetPoint) {
    badges.push({ text: 'Set Point!', color: 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/30' });
  } else if (isBreakPoint) {
    badges.push({ text: 'Break Point!', color: 'bg-telemetry-blue/15 text-telemetry-blue-light border-telemetry-blue/30' });
  }

  if (pointsHistory.length >= 3) {
    const last3 = pointsHistory.slice(-3);
    if (last3.every((p) => p === last3[0]) && last3[0]) {
      badges.push({ text: '3 pontos seguidos', color: 'bg-telemetry-elevated text-telemetry-text-primary border-telemetry-border/20' });
    }
  }

  if (badges.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center my-1 sm:my-2" aria-live="polite">
      {badges.map((b) => (
        <span key={b.text} className={`inline-flex items-center text-[11px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border ${b.color}`}>
          {b.text}
        </span>
      ))}
    </div>
  );
}
