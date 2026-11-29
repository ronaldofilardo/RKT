/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DoublesFormationModal } from '../DoublesFormationModal';

describe('DoublesFormationModal', () => {
  it('exibe as 3 opções e título correto por padrão', () => {
    render(<DoublesFormationModal isOpen={true} selected={null} onSelect={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByText('Qual a formação da dupla vencedora?')).toBeInTheDocument();
    expect(screen.getByText('1 fundo e 1 rede')).toBeInTheDocument();
    expect(screen.getByText('2 fundo')).toBeInTheDocument();
    expect(screen.getByText('2 rede')).toBeInTheDocument();
  });

  it('oculta o botão 2 rede quando a situação for devolvendo', () => {
    render(
      <DoublesFormationModal
        isOpen={true} selected={null} onSelect={jest.fn()} onCancel={jest.fn()}
        whereWinner="devolvendo" howEnded="WINNER"
      />
    );
    expect(screen.getByText('1 fundo e 1 rede')).toBeInTheDocument();
    expect(screen.getByText('2 fundo')).toBeInTheDocument();
    expect(screen.queryByText('2 rede')).toBeNull();
  });

  it('aciona onSelect com a formação escolhida', () => {
    const onSelect = jest.fn();
    render(<DoublesFormationModal isOpen={true} selected={null} onSelect={onSelect} onCancel={jest.fn()} />);
    fireEvent.click(screen.getByText('1 fundo e 1 rede'));
    expect(onSelect).toHaveBeenCalledWith('1_fundo_1_rede');
  });
});
