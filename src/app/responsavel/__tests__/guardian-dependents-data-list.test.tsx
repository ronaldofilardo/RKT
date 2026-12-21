/** @jest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GuardianDependentsDataList } from '../guardian-dependents-data-list';
import { requestDependentUpdate } from '../guardian-dependent.api';

jest.mock('../guardian-dependent.api', () => ({
  requestDependentUpdate: jest.fn(),
}));

const mockUpdate = requestDependentUpdate as jest.Mock;

const DEP_WITH_CPF = {
  playerId: 'p-1', name: 'Ana Silva', nickname: 'ana.silva', relation: 'MAE',
  birthDate: '2012-05-10T00:00:00.000Z', daysUntilMajority: null,
  trainingCenterName: 'CT Alpha', trainingCenterId: 'ct-1',
  consents: { DATA: true, BROADCAST: false, STATS: false },
  cpf: '52998224725', cpfLast2: '25', hasAccount: true, email: 'ana@teste.com',
  gender: 'FEMALE', dominance: 'RIGHT', backhand: 'TWO_HANDED',
};

const DEP_LAST2 = {
  playerId: 'p-2', name: 'Lucas Lima', nickname: null, relation: 'PAI',
  birthDate: '2014-01-20T00:00:00.000Z', daysUntilMajority: null,
  trainingCenterName: 'Sem Academia vinculada', trainingCenterId: null,
  consents: { DATA: true, BROADCAST: false, STATS: false },
  cpf: null, cpfLast2: '88', hasAccount: false, email: null,
};

describe('GuardianDependentsDataList', () => {
  beforeEach(() => jest.clearAllMocks());

  it('exibe estado vazio quando não há dependentes', () => {
    render(<GuardianDependentsDataList dependents={[]} />);
    expect(screen.getByText('Nenhum dependente vinculado ativo no momento.')).toBeInTheDocument();
  });

  it('exibe CPF completo formatado e fallback mascarado em campos desabilitados', () => {
    render(<GuardianDependentsDataList dependents={[DEP_WITH_CPF, DEP_LAST2]} />);
    expect(screen.getByDisplayValue('529.982.247-25')).toBeDisabled();
    expect(screen.getByDisplayValue('***.***.***-88')).toBeDisabled();
    expect(screen.getByText('Conta ativa (ana@teste.com)')).toBeInTheDocument();
    expect(screen.getByText('Sem conta de acesso')).toBeInTheDocument();
  });

  it('envia edição de nome e apelido e exibe confirmação', async () => {
    const onUpdated = jest.fn();
    mockUpdate.mockResolvedValue({ status: 200, body: { ok: true } });
    render(<GuardianDependentsDataList dependents={[DEP_WITH_CPF]} onDependentUpdated={onUpdated} />);

    fireEvent.change(screen.getByDisplayValue('Ana Silva'), { target: { value: 'Ana Beatriz' } });
    fireEvent.change(screen.getByDisplayValue('ana.silva'), { target: { value: 'ana.b' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Dados do dependente atualizados com sucesso.');
    expect(mockUpdate).toHaveBeenCalledWith('p-1', { name: 'Ana Beatriz', nickname: 'ana.b' });
    await waitFor(() => expect(onUpdated).toHaveBeenCalledTimes(1));
  });
});
