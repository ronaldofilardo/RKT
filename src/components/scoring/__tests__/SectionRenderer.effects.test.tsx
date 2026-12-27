/**
 * @jest-environment jsdom
 */
import { screen, fireEvent } from '@testing-library/react';
import { renderSectionRenderer } from './sectionRendererTestKit';

describe('SectionRenderer — efeito, direção e golpe especial', () => {
  describe('seção "Onde Errou?" (removida da cascata de passada + erro)', () => {
    it('não renderiza para passada + erro + voleio', () => {
      renderSectionRenderer(
        { situacao: 'passada', tipo: 'erro_nao_forcado', golpe: 'vbh' },
        'sacador',
      );
      expect(screen.queryByText(/Onde Errou/)).not.toBeInTheDocument();
    });

    it('não renderiza para passada + erro + smash', () => {
      renderSectionRenderer(
        { situacao: 'passada', tipo: 'erro_forcado', golpe: 'smash' },
        'sacador',
      );
      expect(screen.queryByText(/Onde Errou/)).not.toBeInTheDocument();
    });
  });

  describe('seção Efeito', () => {
    it('renderiza quando golpe selecionado e não é passada+erro nem rede+winner', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      expect(screen.getByText(/Efeito/)).toBeInTheDocument();
    });

    it('dispatch SET_EFEITO ao selecionar efeito', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      fireEvent.click(screen.getByText('Topspin'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_EFEITO', value: 'topspin' });
    });
  });

  describe('seção Direção', () => {
    it('renderiza quando golpe está selecionado', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      expect(screen.getByText(/Direção/)).toBeInTheDocument();
    });

    it('seleciona null na direção quando efeito é necessário mas não foi selecionado', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh' },
        'sacador',
      );
      const direcaoSection = screen.getByText(/Direção/).parentElement!;
      const direcaoBtns = direcaoSection.querySelectorAll('button');
      expect(direcaoBtns.length).toBeGreaterThan(0);
      const hasActiveBtn = Array.from(direcaoBtns).some(btn =>
        btn.className.includes('bg-blue-50'),
      );
      expect(hasActiveBtn).toBe(false);
    });

    it('dispatch SET_DIRECAO ao selecionar direção', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh', efeito: 'topspin' },
        'sacador',
      );
      fireEvent.click(screen.getByText('Cruzada'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_DIRECAO', value: 'cruzada' });
    });
  });

  describe('seção Golpe Especial', () => {
    it('renderiza quando topspin + sacador + fundo + winner', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh', efeito: 'topspin' },
        'sacador',
      );
      expect(screen.getByText(/Golpe Especial/)).toBeInTheDocument();
    });

    it('não renderiza quando golpe é smash', () => {
      renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'smash', efeito: 'topspin' },
        'sacador',
      );
      expect(screen.queryByText(/Golpe Especial/)).not.toBeInTheDocument();
    });

    it('dispatch SET_GOLPE_ESP ao selecionar golpe especial', () => {
      const { dispatch } = renderSectionRenderer(
        { situacao: 'fundo', tipo: 'winner', golpe: 'fh', efeito: 'topspin' },
        'sacador',
      );
      fireEvent.click(screen.getByText('Lob'));
      expect(dispatch).toHaveBeenCalledWith({ type: 'SET_GOLPE_ESP', value: 'lob' });
    });
  });
});
