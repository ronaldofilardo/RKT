import type { Metadata } from 'next';
import { HelpReferenciaPage } from '../referencia-page';

export const metadata: Metadata = { title: 'Guia visual de /scoring' };

export default function GuiaScoringPage() {
  return <HelpReferenciaPage slug="guia-scoring" />;
}
