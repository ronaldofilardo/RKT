/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AthleteTable } from '../athlete-table';
import { useIsMobile } from '@/hooks/use-is-mobile';
import type { AthleteTableRowData } from '../athlete-table.types';

jest.mock('@/hooks/use-is-mobile', () => ({
  useIsMobile: jest.fn(),
}));

const athlete: AthleteTableRowData = {
  id: 'a-1',
  name: 'Maria Silva',
  nickname: 'maria',
  cpf: '53051173991',
  gender: 'FEMALE',
  birthDate: '2000-05-10',
  age: 26,
  rankings: null,
  status: 'ACTIVE',
};

const noop = () => {};
const buildActions = jest.fn(() => ({ onEdit: noop, onDelete: noop, onGenerateLink: noop, canDelete: true }));

describe('AthleteTable — renderização condicional mobile/desktop', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renderiza apenas tabela desktop e chama actions 1x por atleta quando useIsMobile é false', () => {
    (useIsMobile as jest.Mock).mockReturnValue(false);
    render(<AthleteTable athletes={[athlete]} actions={buildActions} selectable selectedIds={['a-1']} />);

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(buildActions).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('checkbox', { name: 'Selecionar Maria Silva' })).toBeChecked();
  });

  it('renderiza apenas cards mobile e omite <table> quando useIsMobile é true', () => {
    (useIsMobile as jest.Mock).mockReturnValue(true);
    render(<AthleteTable athletes={[athlete]} actions={buildActions} selectable selectedIds={['a-1']} />);

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('Maria Silva')).toBeInTheDocument();
    expect(buildActions).toHaveBeenCalledTimes(1);
  });
});
