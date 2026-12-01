/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { AssignedNotifCard } from '../assigned-notif-card';
import { ScheduledNotifCard } from '../scheduled-notif-card';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/components/Toast', () => ({ useToast: () => ({ toast: jest.fn() }) }));

describe('Cards de notificação em partidas de duplas', () => {
  it('AssignedNotifCard exibe os quatro atletas abreviados em duplas', () => {
    render(
      <AssignedNotifCard
        notification={{
          id: 'n-1',
          createdAt: '2026-11-10T10:00:00Z',
          payload: {
            matchId: 'm-1',
            templateId: 'm-1',
            player1Name: 'Carlos Souza',
            player1PartnerName: 'Pedro Costa',
            player2Name: 'Rafael Lima',
            player2PartnerName: 'Lucas Dias',
            assignedByName: 'João Gestor',
          },
        }}
        onDismiss={jest.fn()}
      />,
    );
    expect(screen.getByText('C. Souza/P. Costa × R. Lima/L. Dias')).toBeInTheDocument();
  });

  it('ScheduledNotifCard exibe os quatro atletas abreviados em duplas', () => {
    render(
      <ScheduledNotifCard
        notification={{
          id: 'n-2',
          createdAt: '2026-11-10T10:00:00Z',
          payload: {
            matchId: 'm-2',
            templateId: 'm-2',
            player1Name: 'Ana Silva',
            player1PartnerName: 'Bia Alves',
            player2Name: 'Carla Dias',
            player2PartnerName: 'Duda Reis',
          },
        }}
        onDismiss={jest.fn()}
      />,
    );
    expect(screen.getByText('A. Silva/B. Alves × C. Dias/D. Reis')).toBeInTheDocument();
  });
});
