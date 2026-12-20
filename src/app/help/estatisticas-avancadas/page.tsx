import type { Metadata } from 'next';
import { HelpReferenciaPage } from '../referencia-page';

export const metadata: Metadata = { title: 'Estatísticas Avançadas' };

export default function EstatisticasAvancadasPage() {
  return <HelpReferenciaPage slug="estatisticas-avancadas" />;
}
