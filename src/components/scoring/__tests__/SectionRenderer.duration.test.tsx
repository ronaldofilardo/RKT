/**
 * @jest-environment jsdom
 */
import { screen, fireEvent } from '@testing-library/react';
import { renderSectionRenderer } from './sectionRendererTestKit';

describe('SectionRenderer — duração do rallye e numeração', () => {
  describe('seção Duração do Rallye', () => {
    it('renderiza quando golpe é selecionado e situacao não é devolucao/saque', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      expect(screen.getByText(/Duração do Rallye/)).toBeInTheDocument();
    });

    it('não renderiza quando situacao é devolucao', () => {
      renderSectionRenderer(
        { situacao: 'devolucao', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      expect(screen.queryByText(/Duração do Rallye/)).not.toBeInTheDocument();
    });

    it('dispatch SET_DURACAO ao selecionar duração', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      fireEvent.click(screen.getByText('5-8 bolas'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_DURACAO', value: 'opcao_2' });
    });

    it('dispatch SET_DURACAO com null ao clicar em duração já selecionada (toggle)', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh', duracao: 'opcao_2' },
        'sacador',
      );
      fireEvent.click(screen.getByText('5-8 bolas'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_DURACAO', value: null });
    });

    it('não renderiza quando subtipo1 é devolucao_saque (rede + erro — ponto terminou na devolução)', () => {
      renderSectionRenderer(
        { situacao: 'rede', tipo: 'erro_nao_forcado', golpe: 'fh', subtipo1: 'devolucao_saque' },
        'sacador',
      );
      expect(screen.queryByText(/Duração do Rallye/)).not.toBeInTheDocument();
    });

    it('renderiza quando subtipo1 é passing_shot (rede + erro)', () => {
      renderSectionRenderer(
        { situacao: 'rede', tipo: 'erro_nao_forcado', golpe: 'fh', subtipo1: 'passing_shot' },
        'sacador',
      );
      expect(screen.getByText(/Duração do Rallye/)).toBeInTheDocument();
    });
  });

  describe('numeração das seções', () => {
    it('usa numeração correta para Efeito sem subtipo1', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      expect(screen.getByText(/4\. Efeito/)).toBeInTheDocument();
    });
  });
});
