import type { Metadata } from 'next';
import { HelpReferenciaPage } from '../referencia-page';

export const metadata: Metadata = { title: 'Timeline da Partida' };

export default function TimelinePage() {
  return <HelpReferenciaPage slug="timeline" />;
}
