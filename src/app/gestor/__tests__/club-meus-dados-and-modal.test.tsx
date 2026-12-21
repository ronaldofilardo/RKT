/** @jest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ClubSubTabNav } from '../club-sub-tab-nav';
import { EditarClubeModalGestor } from '../editar-clube-modal-gestor';

const CLUB = {
  id: 'ct-1', name: 'Clube Alpha', slug: 'clube-alpha', legalName: 'Alpha Ltda',
  cnpj: '12345678000190', email: 'contato@alpha.com', phone: '41999999999',
  status: 'ACTIVE', legalRepName: 'Carlos', legalRepEmail: 'carlos@alpha.com', legalRepPhone: '41988888888',
} as any;

describe('Gestor — sub-aba Meus Dados e R-29 no modal de clube', () => {
  it('renderiza sub-aba Meus Dados em ClubSubTabNav', () => {
    const onSubTabChange = jest.fn();
    render(<ClubSubTabNav subTab="dados" onSubTabChange={onSubTabChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Meus Dados' }));
    expect(onSubTabChange).toHaveBeenCalledWith('meus-dados');
  });

  it('mantém EditarClubeModalGestor aberto e exibe erro quando onSave rejeita (R-29)', async () => {
    const onOpenChange = jest.fn();
    const onSave = jest.fn().mockRejectedValue(new Error('Falha na API'));
    render(<EditarClubeModalGestor open={true} onOpenChange={onOpenChange} ct={CLUB} onSave={onSave} />);

    expect(screen.queryByLabelText('Slug')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Falha na API');
    await waitFor(() => expect(onOpenChange).not.toHaveBeenCalledWith(false));
  });
});
