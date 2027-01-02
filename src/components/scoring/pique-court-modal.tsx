'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CourtZone } from '@/core/scoring/rally.types';
import { resolveAllowedCourtArea } from '@/core/scoring/court-allowed-zone.logic';
import { inferServeDirection } from '@/core/scoring/serve-direction-infer.logic';
import type { CourtConstraintTrigger, RallyErrorOutcome, ServeCourtSide } from '@/core/scoring/court-allowed-zone.types';
import { CourtClickPicker } from './CourtClickPicker';
import { PiqueCourtActions } from './pique-court-actions';
import { PiqueCourtHeader } from './pique-court-header';
import { PiqueErrorOutcomeToggle, PiqueServeSideToggle } from './pique-mode-selectors';
import { PiqueServeEffectSelector } from './pique-serve-effect-selector';
import { formatPiqueSideBadge, isErrorPiqueTrigger, isServePiqueTrigger, resolveEffectiveServeSide } from './pique-court-modal.logic';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

export interface PiqueRegisterMeta { errorOutcome?: RallyErrorOutcome; effect?: string; direction?: 'fechado' | 'centro' | 'aberto'; serveCourtSide?: ServeCourtSide; }
export interface PiqueCourtModalProps {
  isOpen: boolean; courtType: string | null; initialSide: CourtZone['side']; actionLabel?: string; serverName?: string; receiverName?: string;
  allowInvertSide?: boolean; disabled?: boolean; trigger?: CourtConstraintTrigger | null; serveCourtSide?: ServeCourtSide;
  serveSideOverride?: ServeCourtSide | null; onServeSideOverrideChange?: (side: ServeCourtSide) => void;
  isDoubles?: boolean; isDecidingPoint?: boolean; onRegister: (zone: CourtZone | null, meta?: PiqueRegisterMeta) => void; onCancel: () => void;
}

/** Popup da quadra para marcação do pique da bola com restrição contextual, efeito e inferência de direção. */
export function PiqueCourtModal({
  isOpen, courtType, initialSide, actionLabel, serverName, receiverName,
  allowInvertSide = true, disabled = false, trigger = null, serveCourtSide = 'deuce',
  serveSideOverride = null, onServeSideOverrideChange, isDoubles = false, isDecidingPoint = false, onRegister, onCancel,
}: PiqueCourtModalProps) {
  const [mounted, setMounted] = useState(false);
  const [zone, setZone] = useState<CourtZone | null>(null);
  const [side, setSide] = useState<CourtZone['side']>(initialSide);
  const [errorOutcome, setErrorOutcome] = useState<RallyErrorOutcome>('out');
  const [localOverride, setLocalOverride] = useState<ServeCourtSide | null>(null);
  const [serveEffect, setServeEffect] = useState<string | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  const dismiss = useDismissConfirm({ onClose: onCancel, isBusy: disabled });
  const { isConfirmOpen, requestDismiss } = dismiss;

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (isOpen) { setZone(null); setSide(initialSide); setErrorOutcome('out'); setLocalOverride(null); setServeEffect(null); setBlockedMessage(null); }
  }, [isOpen, initialSide]);
  useEffect(() => {
    if (!mounted || !isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape' && !isConfirmOpen) { e.preventDefault(); requestDismiss(); } };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, isOpen, isConfirmOpen, requestDismiss]);

  if (!mounted || !isOpen) return null;

  const isErrorTrigger = isErrorPiqueTrigger(trigger);
  const isServeTrigger = isServePiqueTrigger(trigger);
  const activeOverride = onServeSideOverrideChange ? serveSideOverride : localOverride;
  const effectiveServeSide = resolveEffectiveServeSide(isDecidingPoint, activeOverride, serveCourtSide);
  const allowedArea = trigger ? resolveAllowedCourtArea({ trigger, side, serveCourtSide: effectiveServeSide, isDoubles, errorOutcome }) : undefined;
  const sideBadge = formatPiqueSideBadge(side, serverName, receiverName);
  const resetSelection = () => { setZone(null); setBlockedMessage(null); };
  const invertSide = () => { if (!allowInvertSide) return; setSide((p) => (p === 'server' ? 'receiver' : 'server')); resetSelection(); };
  const changeServeSide = (v: ServeCourtSide) => { if (onServeSideOverrideChange) onServeSideOverrideChange(v); else setLocalOverride(v); resetSelection(); };
  const handleRegister = () => {
    if (!zone) return;
    if (isServeTrigger) {
      const direction = inferServeDirection({ trigger, xPct: zone.x, serveCourtSide: effectiveServeSide });
      onRegister(zone, { effect: serveEffect ?? undefined, direction, serveCourtSide: effectiveServeSide });
      return;
    }
    if (isErrorTrigger) onRegister(zone, { errorOutcome });
    else onRegister(zone);
  };

  return createPortal(
    <div className="fixed inset-0 z-[2100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" role="button" tabIndex={-1} aria-label="Fechar popup de quique" onClick={dismiss.requestDismiss} onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') dismiss.requestDismiss(); }} />
      <div role="dialog" aria-modal="true" aria-label="Marcar quique da bola" className="relative bg-telemetry-card border border-telemetry-border/15 rounded-2xl shadow-2xl max-w-xs w-full p-4 flex flex-col gap-2.5 items-center animate-[fadeInSlideUp_0.2s_ease-out]">
        <PiqueCourtHeader side={side} serverName={serverName} receiverName={receiverName} hint={allowedArea?.hint} onClose={requestDismiss} />
        {isServeTrigger && isDecidingPoint && <PiqueServeSideToggle value={effectiveServeSide} disabled={disabled} onChange={changeServeSide} />}
        {isErrorTrigger && <PiqueErrorOutcomeToggle value={errorOutcome} disabled={disabled} onChange={(v) => { if (v === 'net') { onRegister(null, { errorOutcome: 'net' }); return; } setErrorOutcome(v); resetSelection(); }} />}
        <CourtClickPicker courtType={courtType} side={side} selected={zone} sideBadge={sideBadge} allowedArea={allowedArea} onChange={(z) => { setZone(z); setBlockedMessage(null); }} onBlockedClick={setBlockedMessage} />
        {isServeTrigger && <PiqueServeEffectSelector value={serveEffect} disabled={disabled} onChange={setServeEffect} />}
        {blockedMessage && <p role="status" aria-live="polite" className="text-xs font-medium text-telemetry-alert text-center leading-snug">{blockedMessage}</p>}
        <PiqueCourtActions disabled={disabled} hasZone={Boolean(zone)} actionLabel={actionLabel} allowInvertSide={allowInvertSide} onRegister={handleRegister} onInvertSide={invertSide} onClear={resetSelection} />
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} zIndexClass="z-[2200]" onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>,
    document.body,
  );
}
