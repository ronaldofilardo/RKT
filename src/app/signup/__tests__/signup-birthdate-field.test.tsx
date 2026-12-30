/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { SignupBirthdateField } from '../signup-birthdate-field';

describe('SignupBirthdateField', () => {
  it('exibe aviso ECA Digital quando atleta tem menos de 18 anos', () => {
    render(<SignupBirthdateField value="2015-05-10" onChange={jest.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent(/ECA Digital/i);
  });

  it('exibe erro inline para data futura', () => {
    render(<SignupBirthdateField value="2099-01-01" onChange={jest.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent(/não pode ser futura/i);
  });

  it('exibe erro inline no blur quando vazio', () => {
    render(<SignupBirthdateField value="" onChange={jest.fn()} />);
    fireEvent.blur(screen.getByLabelText(/Data de nascimento do atleta/i));

    expect(screen.getByRole('alert')).toHaveTextContent(/Informe a data de nascimento/i);
  });
});
