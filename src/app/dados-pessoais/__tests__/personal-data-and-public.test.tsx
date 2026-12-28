/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { PersonalDataSection } from '../personal-data-section';
import { PublicProfileSection } from '../public-profile-section';

describe('Dados Pessoais — feedback e perfil público', () => {
  it('exibe mensagem de sucesso e erro em PersonalDataSection', () => {
    const { rerender } = render(
      <PersonalDataSection name="Maria" cpf="52998224725" birthDate="1990-01-01" message="Dados salvos" />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Dados salvos');

    rerender(
      <PersonalDataSection name="Maria" cpf="52998224725" birthDate="1990-01-01" error="Erro ao salvar" />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Erro ao salvar');
  });

  it('não renderiza PublicProfileSection quando não há playerId', () => {
    const { container } = render(
      <PublicProfileSection
        playerId={null} nickname="" poolVisible={false} minor={false} loading={false} saving={false}
        message={null} error={null} saveNickname={jest.fn()} toggleVisibility={jest.fn()}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('desabilita edição de apelido para atleta menor de idade', () => {
    render(
      <PublicProfileSection
        playerId="p-1" nickname="joao" poolVisible={false} minor={true} loading={false} saving={false}
        message={null} error={null} saveNickname={jest.fn()} toggleVisibility={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('Apelido (nickname)')).toBeDisabled();
    expect(screen.getByRole('button', { name: /Salvar apelido/i })).toBeDisabled();
  });

  it('renderiza modo somente leitura total para conta CLUB_ONLY', () => {
    render(
      <>
        <PersonalDataSection name="Carlos" cpf="52998224725" birthDate="1990-01-01" readOnlyReason="CLUB_ONLY" />
        <PublicProfileSection
          playerId="p-2" nickname="carlos" poolVisible={true} minor={false} clubOnly={true} loading={false} saving={false}
          message={null} error={null} saveNickname={jest.fn()} toggleVisibility={jest.fn()}
        />
      </>,
    );
    expect(screen.getByText(/gerenciados pelo clube\/academia/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar Alterações' })).toBeNull();
    expect(screen.getByLabelText('Apelido (nickname)')).toBeDisabled();
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });
});
