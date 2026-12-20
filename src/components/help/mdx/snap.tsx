import Image from 'next/image';

export interface SnapProps {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  pending?: boolean;
}

/** Captura de tela (ou placeholder limpo enquanto pendente) para artigos da Academy. */
export function Snap({
  src,
  alt,
  caption,
  width = 1280,
  height = 720,
  pending = false,
}: SnapProps) {
  return (
    <figure className="my-5 overflow-hidden rounded-lg border border-telemetry-border/30 bg-telemetry-surface/30">
      {pending ? (
        <div className="flex flex-col items-center justify-center gap-1.5 border-b border-dashed border-telemetry-border/30 px-4 py-8 text-center">
          <span aria-hidden="true" className="text-2xl">🖼️</span>
          <p className="text-sm font-medium text-telemetry-text-primary">{alt}</p>
          <p className="text-xs text-telemetry-text-muted">Print da tela em preparação</p>
        </div>
      ) : (
        <Image src={src} alt={alt} width={width} height={height} className="h-auto w-full" />
      )}
      {caption && (
        <figcaption className="px-3.5 py-2 text-xs text-telemetry-text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
