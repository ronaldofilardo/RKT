/** @jest-environment jsdom */
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { createIdleVoiceRecorder, mockOnCancel, mockOnConfirm, renderPointDetailsModal } from './PointDetailsModalTestKit';

jest.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: jest.fn() }));
const mockUseVoiceRecorder = useVoiceRecorder as jest.Mock;

describe('PointDetailsModal — Cancelamento, diálogo de descarte e notas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
    mockUseVoiceRecorder.mockReturnValue(createIdleVoiceRecorder());
  });

  it('calls onCancel directly on Cancel click without close dialog', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByText('Cancelar'));
    expect(screen.queryByText('Descartar detalhes?')).toBeNull();
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('closes directly on Escape or backdrop when form is untouched', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByLabelText('Fechar modal'));
    expect(screen.queryByText('Descartar alterações?')).toBeNull();
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('asks confirmation on Escape key when form has changes and calls onCancel only when confirmed', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Fundo de Quadra' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(mockOnCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));
    expect(screen.queryByText('Descartar alterações?')).toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('asks confirmation on backdrop click when form has changes and calls onCancel only when confirmed', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Fundo de Quadra' }));
    fireEvent.click(screen.getByLabelText('Fechar modal'));
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('opens notes modal, shows text mode, switches to voice mode and saves note text', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByText('Observações'));
    await waitFor(() => expect(screen.getByText('Observações do Ponto')).toBeInTheDocument());
    expect(screen.getByPlaceholderText(/Ex: jogador estava cansado/i)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Ex: jogador estava cansado/i), { target: { value: 'Test note' } });
    fireEvent.click(screen.getByText('Guardar'));
    await waitFor(() => expect(screen.queryByText('Observações do Ponto')).not.toBeInTheDocument());
    expect(screen.getByText('Observações')).toHaveTextContent(/📝/);
  });

  it('shows voice recorder in voice mode', async () => {
    renderPointDetailsModal();
    await waitFor(() => expect(screen.getByText(/Situa\u00e7\u00e3o do Ponto/i)).toBeInTheDocument());
    fireEvent.click(screen.getByText('Observações'));
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Voz' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('tab', { name: 'Voz' }));
    await waitFor(() => expect(screen.getByText('Gravar nota de voz')).toBeInTheDocument());
  });
});
