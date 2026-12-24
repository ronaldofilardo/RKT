/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { AssignedNotifSection } from '../assigned-notif-section';

const mockUseAssigned = jest.fn();
jest.mock('@/hooks/useAssignedNotifications', () => ({
  useAssignedNotifications: () => mockUseAssigned(),
}));
jest.mock('@/components/Toast', () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

const mockPush = jest.fn();
const mockPrefetch = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, prefetch: mockPrefetch }),
}));

describe('AssignedNotifSection', () => {
  it('retorna null quando a lista de notificações estiver vazia', () => {
    mockUseAssigned.mockReturnValue({
      notifications: [],
      isLoading: false,
      markAsRead: jest.fn(),
    });

    const { container } = render(<AssignedNotifSection />);
    expect(container.firstChild).toBeNull();
  });

  it('renderiza skeleton quando estiver carregando', () => {
    mockUseAssigned.mockReturnValue({
      notifications: [],
      isLoading: true,
      markAsRead: jest.fn(),
    });

    const { container } = render(<AssignedNotifSection />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renderiza os cards de notificação quando houver itens', () => {
    mockUseAssigned.mockReturnValue({
      notifications: [
        {
          id: 'n1',
          payload: {
            matchId: 'm1',
            templateId: 't1',
            player1Name: 'P1',
            player2Name: 'P2',
            assignedByName: 'Gestor',
          },
          createdAt: new Date(),
        },
      ],
      isLoading: false,
      markAsRead: jest.fn(),
    });

    render(<AssignedNotifSection />);
    expect(screen.getByText(/Avisos de Designação/i)).toBeInTheDocument();
    expect(screen.getByText('P1 × P2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anotar partida' })).toBeInTheDocument();
  });

  it('exibe Continuar anotando com parciais e navega direto quando há derivada ativa', () => {
    mockPush.mockClear();
    mockPrefetch.mockClear();
    mockUseAssigned.mockReturnValue({
      notifications: [
        {
          id: 'n2',
          derivedMatchId: 'derived-1',
          derivedState: 'IN_PROGRESS',
          derivedScoreSummary: '6/4 3/2',
          payload: {
            matchId: 'm2',
            templateId: 't2',
            player1Name: 'Ana',
            player2Name: 'Bia',
            assignedByName: 'Gestor',
          },
          createdAt: new Date(),
        },
      ],
      isLoading: false,
      markAsRead: jest.fn(),
    });

    render(<AssignedNotifSection />);
    expect(screen.getByText(/6\/4 3\/2/)).toBeInTheDocument();
    expect(mockPrefetch).toHaveBeenCalledWith('/match/derived-1/scoring');
    fireEvent.click(screen.getByRole('button', { name: 'Continuar anotando' }));
    expect(mockPush).toHaveBeenCalledWith('/match/derived-1/scoring');
  });
});

