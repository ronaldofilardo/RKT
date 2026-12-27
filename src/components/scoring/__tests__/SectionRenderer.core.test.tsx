/**
 * @jest-environment jsdom
 */
import { screen, fireEvent } from '@testing-library/react';
import { renderSectionRenderer } from './sectionRendererTestKit';

describe('SectionRenderer — seções 1 a 4', () => {
  describe('seção 1 - Situação do Ponto', () => {
    it('renderiza os pills de situação', () => {
      renderSectionRenderer();
      expect(screen.getByText('Devolução de Saque')).toBeInTheDocument();
      expect(screen.getByText('Fundo de Quadra')).toBeInTheDocument();
      expect(screen.getByText('Passada')).toBeInTheDocument();
      expect(screen.getByText('Rede')).toBeInTheDocument();
    });

    it('dispatch SET_SITUACAO ao clicar em uma situação', () => {
      const { dispatch } = renderSectionRenderer();
      fireEvent.click(screen.getByText('Fundo de Quadra'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SITUACAO', value: 'fundo' });
    });
  });

  describe('seção 2 - Resultado do Ponto', () => {
    it('não renderiza quando situacao é null', () => {
      renderSectionRenderer();
      expect(screen.queryByText('Resultado do Ponto')).not.toBeInTheDocument();
    });

    it('renderiza quando situacao está selecionada', () => {
      renderSectionRenderer({ situacao: 'fundo' });
      expect(screen.getByText(/Resultado do Ponto/)).toBeInTheDocument();
    });

    it('mostra descrição quando tipo é null', () => {
      renderSectionRenderer({ situacao: 'fundo' });
      expect(screen.getByText('Selecione como o ponto terminou')).toBeInTheDocument();
    });

    it('dispatch SET_TIPO ao selecionar tipo', () => {
      const { dispatch } = renderSectionRenderer({ situacao: 'fundo' });
      fireEvent.click(screen.getByText('Winner'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIPO', value: 'winner' });
    });
  });

  describe('seção 3 - Golpe', () => {
    it('não renderiza quando tipo é null', () => {
      renderSectionRenderer({ situacao: 'fundo' });
      expect(screen.queryByText(/^3\. Golpe$/)).not.toBeInTheDocument();
    });

    it('renderiza quando situacao e tipo estão selecionados', () => {
      renderSectionRenderer({ situacao: 'fundo', tipo: 'winner' });
      expect(screen.getByText(/Golpe/)).toBeInTheDocument();
    });

    it('dispatch SET_GOLPE ao selecionar golpe', () => {
      const { dispatch } = renderSectionRenderer({ situacao: 'fundo', tipo: 'winner' });
      fireEvent.click(screen.getByText(/Forehand/));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_GOLPE', value: 'fh' });
    });
  });

  describe('seção 4 - Tipo de Erro (Rede)', () => {
    it('renderiza quando vencedor=sacador, situacao=rede, tipo=erro_nao_forcado', () => {
      renderSectionRenderer(
        { situacao: 'rede', tipo: 'erro_nao_forcado', golpe: 'fh' },
        'sacador',
      );
      expect(screen.getByText(/Tipo de Erro/)).toBeInTheDocument();
    });

    it('não renderiza quando vencedor=devolvedor e situacao=rede', () => {
      renderSectionRenderer(
        { situacao: 'rede', tipo: 'erro_nao_forcado', golpe: 'fh' },
        'devolvedor',
      );
      expect(screen.queryByText(/Tipo de Erro/)).not.toBeInTheDocument();
    });

    it('dispatch SET_SUBTIPO1 ao selecionar subtipo1', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'rede', tipo: 'erro_nao_forcado', golpe: 'fh' },
        'sacador',
      );
      fireEvent.click(screen.getByText('Passing Shot'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SUBTIPO1', value: 'passing_shot' });
    });
  });
});
