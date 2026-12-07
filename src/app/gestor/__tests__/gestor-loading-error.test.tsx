/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { AthletesTable } from '../athletes-table';
import { CoachesTable } from '../coaches-table';

describe('Gestor — estados de loading e erro nas abas Atletas e Treinadores', () => {
  it('exibe mensagem de carregamento em Atletas enquanto busca no banco', () => {
    render(
      <ToastProvider>
        <AthletesTable
          athletes={[]}
          loading
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateAthlete={jest.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getByText('Carregando atletas do clube...')).toBeInTheDocument();
    expect(screen.queryByText('Nenhum atleta cadastrado no clube.')).not.toBeInTheDocument();
  });

  it('exibe TabErrorBanner com Tentar novamente quando Atletas falha', () => {
    const onRetry = jest.fn();
    render(
      <ToastProvider>
        <AthletesTable
          athletes={[]}
          error="Não foi possível conectar ao servidor."
          onRetry={onRetry}
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateAthlete={jest.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível conectar ao servidor.');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('exibe mensagem de carregamento e erro em Treinadores', () => {
    const onRetry = jest.fn();
    const { rerender } = render(
      <ToastProvider>
        <CoachesTable
          coaches={[]}
          loading
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateCoach={jest.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getByText('Carregando treinadores do clube...')).toBeInTheDocument();

    rerender(
      <ToastProvider>
        <CoachesTable
          coaches={[]}
          error="Falha ao listar treinadores."
          onRetry={onRetry}
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateCoach={jest.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Falha ao listar treinadores.');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
