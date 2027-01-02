import Image from 'next/image';
import { Badge, type BadgeVariant } from '@/components/ui/badge';

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'Agendada',
  IN_PROGRESS: 'Em Andamento',
  FINISHED: 'Finalizada',
  CANCELLED: 'Cancelada',
};

const STATUS_IMAGES: Record<string, { src: string; title: string; label: string }> = {
  IN_PROGRESS: { src: '/status/live.webp', title: 'Em andamento', label: 'Em Andamento' },
  FINISHED: { src: '/status/finalizada.webp', title: 'Partida finalizada', label: 'Finalizada' },
  SCHEDULED: { src: '/status/agendada.webp', title: 'Partida agendada', label: 'Agendada' },
};

const STATE_VARIANT: Record<string, BadgeVariant> = {
  IN_PROGRESS: 'info',
  FINISHED: 'success',
  SCHEDULED: 'purple',
  CANCELLED: 'neutral',
};

interface MatchStatusBadgeProps {
  isSuspended: boolean;
  state: string;
}

export function MatchStatusBadge({ isSuspended, state }: MatchStatusBadgeProps) {
  if (!isSuspended && STATUS_IMAGES[state]) {
    const info = STATUS_IMAGES[state];
    return (
      <span
        title={info.title}
        className="inline-flex items-center gap-1.5 cursor-default"
      >
        <Image
          src={info.src}
          alt={info.title}
          width={40}
          height={28}
          className="h-7 w-auto object-contain"
          priority={state === 'IN_PROGRESS'}
        />
        <span className="sr-only">{info.title}</span>
        {state === 'FINISHED' ? (
          <Badge variant="success" size="sm" className="shadow-sm">
            Finalizada
          </Badge>
        ) : (
          <span className="sr-only">{info.label}</span>
        )}
      </span>
    );
  }

  const variant: BadgeVariant = isSuspended ? 'warning' : (STATE_VARIANT[state] ?? 'info');

  return (
    <Badge variant={variant} size="md">
      {isSuspended ? 'Suspensa' : STATUS_LABELS[state] || state}
    </Badge>
  );
}


