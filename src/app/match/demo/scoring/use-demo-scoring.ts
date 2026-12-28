'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getOnboardingContent } from '@/app/onboarding/onboarding-content';
import { clearActiveTourSession, readActiveTourSession, type ActiveTourState } from '@/lib/onboarding-tour-flags';
import type { HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import type { CourtZone } from '@/core/scoring/rally.types';
import { awardDemoPoint, createInitialDemoState, recordDemoServeFault, undoDemoState } from './demo-scoring.state';
import { toDemoRealScoreState } from './demo-scoring.fixtures';
import {
  canInvertDemoPiqueSide, demoWinnerForWhere, isDemoAwaitingCardWinner,
  resolveDemoPiqueLabel, resolveDemoPiqueSide, type DemoPendingPique,
} from './demo-scoring-pique.logic';

export type { DemoPendingPique } from './demo-scoring-pique.logic';

export function useDemoScoring() {
  const router = useRouter();
  const [demo, setDemo] = useState(createInitialDemoState);
  const [howEnded, setHowEnded] = useState<HowPointEnded | null>(null);
  const [whereWinner, setWhereWinner] = useState<WhereWinner | null>(null);
  const [openServe, setOpenServe] = useState<'ace' | 'out' | 'net' | null>(null);
  const [pendingWinner, setPendingWinner] = useState<'player1' | 'player2' | null>(null);
  const [pendingPique, setPendingPique] = useState<DemoPendingPique | null>(null);
  const [aceDetails, setAceDetails] = useState(false);
  const [dfDetails, setDfDetails] = useState(false);
  const [pique, setPique] = useState(false);
  const [piqueConfirmOpen, setPiqueConfirmOpen] = useState(false);
  const detailsSnapshotRef = useRef<{ ace: boolean; df: boolean } | null>(null);
  const [tour, setTour] = useState<ActiveTourState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => { setTour(readActiveTourSession()); }, []);

  const flash = (msg: string) => { setNotice(msg); window.setTimeout(() => setNotice(null), 2200); };
  const tourContent = tour ? getOnboardingContent(tour.variant) : null;
  const tourStep = tour && tourContent ? tourContent.steps[tour.stepIndex] : null;
  const scoreState = toDemoRealScoreState(demo);
  const resetFlow = () => { setHowEnded(null); setWhereWinner(null); setOpenServe(null); setPendingWinner(null); setPendingPique(null); };
  const closeDemo = () => { const to = tour?.returnTo ?? '/onboarding'; clearActiveTourSession(); router.push(to as any); };
  const moveTour = (delta: number) => { if (tour && tourContent) setTour({ ...tour, stepIndex: Math.max(0, Math.min(tour.stepIndex + delta, tourContent.steps.length - 1)) }); };
  const award = (side: 'player1' | 'player2', label: string) => { setDemo((s) => awardDemoPoint(s, side === 'player1' ? 1 : 2, label)); resetFlow(); };
  const applyHowEnded = (opt: HowPointEnded) => {
    setWhereWinner(null); setHowEnded(opt);
    if (opt === 'ACE') { if (aceDetails) setOpenServe('ace'); else award(scoreState.server, 'Ace!'); }
  };
  const applyFault = (kind: 'out' | 'net') => { if (dfDetails) setOpenServe(kind); else { setDemo((s) => recordDemoServeFault(s, kind)); resetFlow(); } };
  const onSelectHowEnded = (opt: HowPointEnded) => { if (pique && opt === 'ACE') { setPendingPique({ kind: 'how-ended', option: 'ACE' }); return; } applyHowEnded(opt); };
  const onSelectFault = (kind: 'out' | 'net') => {
    if (pique && demo.serveStep === 'second') { setPendingPique({ kind: 'fault', faultType: kind }); return; }
    applyFault(kind);
  };
  const onSelectWhereWinner = (where: WhereWinner) => {
    if (where !== 'sacando' && where !== 'devolvendo') { setWhereWinner(where); return; }
    const winner = demoWinnerForWhere(where, scoreState.server);
    if (pique) setPendingPique({ kind: 'rally', howEnded: howEnded ?? 'WINNER', whereWinner: where, winner });
    else { setWhereWinner(where); setPendingWinner(winner); }
  };
  const onSelectCard = (side: 'player1' | 'player2') => {
    if (!isDemoAwaitingCardWinner(howEnded, whereWinner)) return;
    if (pique) setPendingPique({ kind: 'rally', howEnded: howEnded ?? 'WINNER', whereWinner, winner: side }); else setPendingWinner(side);
  };
  const onPiqueRegister = (_zone: CourtZone) => {
    const current = pendingPique; setPendingPique(null);
    flash('Demo: quique registrado na quadra (em memória).');
    if (current?.kind === 'how-ended') applyHowEnded(current.option);
    if (current?.kind === 'fault') applyFault(current.faultType);
    if (current?.kind === 'rally') { setWhereWinner(current.whereWinner); setPendingWinner(current.winner); }
  };
  const onConfirmServe = () => { if (openServe === 'ace') award(scoreState.server, 'Ace!'); else { setDemo((s) => recordDemoServeFault(s, openServe === 'net' ? 'net' : 'out')); resetFlow(); } };
  const togglePique = () => {
    if (!pique) { setPiqueConfirmOpen(true); return; }
    setPique(false); setPendingPique(null);
    const snap = detailsSnapshotRef.current; detailsSnapshotRef.current = null;
    if (snap) { setAceDetails(snap.ace); setDfDetails(snap.df); }
    flash('Demo: modo Quique desativado.');
  };
  const confirmEnablePique = () => {
    setPiqueConfirmOpen(false); detailsSnapshotRef.current = { ace: aceDetails, df: dfDetails };
    setOpenServe(null); setAceDetails(false); setDfDetails(false); setPique(true);
    flash('Demo: Quique ativo — escolha um desfecho.');
  };
  const onBack = () => { setWhereWinner(null); setPendingPique(null); setPendingWinner(null); };
  return {
    demo, scoreState, howEnded, whereWinner, openServe, pendingWinner, pendingPique,
    isSelectWinner: isDemoAwaitingCardWinner(howEnded, whereWinner),
    piqueSide: resolveDemoPiqueSide(pendingPique, scoreState.server),
    piqueActionLabel: resolveDemoPiqueLabel(pendingPique, demo.serveStep),
    piqueAllowInvertSide: canInvertDemoPiqueSide(pendingPique),
    aceDetails, dfDetails, pique, piqueConfirmOpen, tour, tourContent, tourStep, notice, flash, resetFlow, closeDemo,
    moveTour, award, undo: () => setDemo(undoDemoState), togglePique, confirmEnablePique,
    cancelEnablePique: () => setPiqueConfirmOpen(false), setPendingWinner, onBack,
    setAceDetails: (fn: (v: boolean) => boolean) => { if (!pique) setAceDetails(fn); },
    setDfDetails: (fn: (v: boolean) => boolean) => { if (!pique) setDfDetails(fn); },
    onSelectHowEnded, onSelectFault, onSelectWhereWinner, onSelectCard,
    onPiqueRegister, onPiqueCancel: () => setPendingPique(null), onConfirmServe,
  };
}
