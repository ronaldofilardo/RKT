'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import type { ReportData } from './report.types';
import { PlayerColorProvider, resolvePlayerColors } from '@/components/ui/player-color.context';
import { downloadReportCsv } from './report-export';
import { TabBar, type ReportViewTab } from './report-view-tab-bar';
import { ReportHeader } from './report-view-header';
import { ReportStats } from './report-view-stats';
import { IntegrityNotice } from './report-view-timeline';

const AdvancedStats = dynamic(() => import('@/components/report/AdvancedStats').then((m) => m.AdvancedStats));
const ReportTimeline = dynamic(() => import('./report-view-timeline').then((m) => m.ReportTimeline));

type Props = {
  report: ReportData;
  matchId: string;
  p1Points: number;
  p2Points: number;
  totalPoints: number;
  onContinue: () => void;
  onDashboard: () => void;
};

export function ReportPageView({ report, matchId, p1Points, p2Points, totalPoints, onContinue, onDashboard }: Props) {
  const defaultTab: ReportViewTab =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tab') === 'timeline'
      ? 'timeline'
      : 'summary';
  const [activeTab, setActiveTab] = useState<ReportViewTab>(defaultTab);
  const playerColors = resolvePlayerColors(report);

  return (
    <PlayerColorProvider colors={playerColors}>
      <div className="min-h-screen bg-telemetry-base text-telemetry-text-primary">
        <ReportHeader report={report} onContinue={onContinue} onDashboard={onDashboard} onExport={() => downloadReportCsv(report)} />
        <main className="max-w-7xl mx-auto px-6 py-6">
          <TabBar activeTab={activeTab} onTabChange={setActiveTab} hasAdvancedStats={!!report.advancedStats} />
          {activeTab === 'summary' && <ReportStats report={report} p1Points={p1Points} p2Points={p2Points} totalPoints={totalPoints} />}
          {activeTab === 'advanced' && report.advancedStats && (
            <AdvancedStats
              stats={report.advancedStats}
              player1Name={report.matchType === 'DOUBLES' && report.player1Partner ? `${report.player1.name} / ${report.player1Partner.name}` : report.player1.name}
              player2Name={report.matchType === 'DOUBLES' && report.player2Partner ? `${report.player2.name} / ${report.player2Partner.name}` : report.player2.name}
              report={report}
            />
          )}
          <IntegrityNotice report={report} />
          {activeTab === 'timeline' && <ReportTimeline report={report} matchId={matchId} onContinue={onContinue} />}
        </main>
      </div>
    </PlayerColorProvider>
  );
}