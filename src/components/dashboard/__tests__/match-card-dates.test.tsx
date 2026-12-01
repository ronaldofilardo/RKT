/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { MatchCardDates } from '../match-card-dates';
import { MatchInfoDates } from '../match-info-dates';

describe('MatchCardDates (listagem)', () => {
  it('exibe criação e início da anotação formatados em pt-BR', () => {
    render(<MatchCardDates match={{ createdAt: '2026-11-28T14:32:00.000Z', startedAt: '2026-12-01T09:15:00.000Z' }} />);

    expect(screen.getByTestId('match-card-dates')).toHaveTextContent(/Criada \d{2}\/\d{2}\/\d{4},? \d{2}:\d{2}/);
    expect(screen.getByTestId('match-card-dates')).toHaveTextContent(/Anota\u00e7\u00e3o \d{2}\/\d{2}\/\d{4},? \d{2}:\d{2}/);
  });

  it('não renderiza nada quando não há datas', () => {
    const { container } = render(<MatchCardDates match={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renderiza só a data disponível', () => {
    render(<MatchCardDates match={{ createdAt: '2026-11-28T14:32:00.000Z', startedAt: null }} />);
    expect(screen.getByTestId('match-card-dates')).toHaveTextContent('Criada');
    expect(screen.queryByTestId('match-card-dates')).not.toHaveTextContent('Anota');
  });
});

describe('MatchInfoDates (modal de edição)', () => {
  it('mostra as duas datas automáticas', () => {
    render(
      <MatchInfoDates
        match={{
          id: 'm1',
          state: 'SCHEDULED',
          format: 'BEST_OF_3',
          player1: { name: 'A' },
          player2: { name: 'B' },
          createdAt: '2026-11-28T14:32:00.000Z',
          startedAt: null,
        }}
      />,
    );

    const block = screen.getByTestId('edit-match-info-dates');
    expect(block).toHaveTextContent('Criação:');
    expect(block).toHaveTextContent('Início da anotação:');
    expect(block).toHaveTextContent(/\d{2}\/\d{2}\/\d{4}/);
  });

  it('usa placeholder quando não há data registrada', () => {
    render(
      <MatchInfoDates
        match={{
          id: 'm2',
          state: 'SCHEDULED',
          format: 'BEST_OF_3',
          player1: { name: 'A' },
          player2: { name: 'B' },
        }}
      />,
    );

    expect(screen.getByTestId('edit-match-info-dates')).toHaveTextContent('—');
  });
});
