/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { FirstStepsChecklist } from '../first-steps-checklist';

describe('FirstStepsChecklist', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exibe passos pendentes, aciona callback e oculta quando dispensado', () => {
    const onStepAction = jest.fn();
    render(
      <FirstStepsChecklist
        userId="u-1"
        profileRole="GESTOR"
        counts={{ coachesCount: 1, athletesCount: 0, matchesCount: 0 }}
        onStepAction={onStepAction}
      />,
    );

    expect(screen.getByText('Primeiros passos (1 de 3 concluídos)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Academy' })).toHaveAttribute('href', '/help');
    fireEvent.click(screen.getByRole('button', { name: 'Ir para Atletas' }));
    expect(onStepAction).toHaveBeenCalledWith('athlete');

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar guia' }));
    expect(screen.queryByLabelText('Primeiros passos no RKT')).not.toBeInTheDocument();
  });

  it('some automaticamente quando todos os passos estão concluídos', () => {
    render(
      <FirstStepsChecklist
        userId="u-2"
        profileRole="ATHLETE"
        counts={{ matchesCount: 1 }}
        onStepAction={jest.fn()}
      />,
    );
    expect(screen.queryByLabelText('Primeiros passos no RKT')).not.toBeInTheDocument();
  });
});
