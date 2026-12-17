'use client';

import { logger } from '@/lib/logger';
import DashboardPage from '@/app/dashboard/page';

export default function RelatoriosPage() {
  logger.debug("[RelatoriosPage] mount");
  return <DashboardPage />;
}

