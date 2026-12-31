'use client';

import { MatchNewHeader } from './components';
import { useNewMatchController } from './useNewMatchController';
import { MatchNewErrorBanner } from './MatchNewErrorBanner';
import { MatchNewFormSections } from './MatchNewFormSections';
import { MatchNewModals } from './MatchNewModals';
import { useClubAthleteMatchBlock } from './use-club-athlete-match-block';
import { ClubAthleteBlockedView } from './club-athlete-blocked-view';

export default function NewMatchPage() {
  const c = useNewMatchController();
  const isBlockedClubAthlete = useClubAthleteMatchBlock();

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary safe-top safe-bottom">
      <MatchNewHeader />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {isBlockedClubAthlete ? (
          <ClubAthleteBlockedView />
        ) : (
          <>
            <MatchNewErrorBanner error={c.error} missingFields={c.missingFields} />
            <MatchNewFormSections c={c} />
          </>
        )}
      </main>

      <MatchNewModals
        router={c.router}
        showNewAthleteModal={c.showNewAthleteModal}
        setShowNewAthleteModal={c.setShowNewAthleteModal}
        onAthleteCreationComplete={c.onAthleteCreationComplete}
        showServerModal={c.showServerModal}
        setShowServerModal={c.setShowServerModal}
        matchType={c.matchType}
        selectedP1={c.selectedP1}
        selectedP2={c.selectedP2}
        selectedP1Partner={c.selectedP1Partner}
        selectedP2Partner={c.selectedP2Partner}
        startingMatch={c.startingMatch}
        selectServingPlayer={c.selectServingPlayer}
        selectDoublesServingSetup={c.selectDoublesServingSetup}
        showDuplicateModal={c.showDuplicateModal}
        setShowDuplicateModal={c.setShowDuplicateModal}
        duplicateInfo={c.duplicateInfo}
        createMatchIgnoringWarning={c.createMatchIgnoringWarning}
        slotAffiliation={c.slotAffiliation}
        newAthleteFor={c.newAthleteFor}
        ctId={c.ctId || null}
        isParticular={c.isParticularCoach}
      />
    </div>
  );
}
