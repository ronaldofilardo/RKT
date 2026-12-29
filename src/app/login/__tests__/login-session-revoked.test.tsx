/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { SessionRevokedNotice } from '../login-alerts';
import { ERROR_CODES_PT } from '@/lib/error-messages.constants';
import { useSearchParams } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
}));

const mockSearchParams = useSearchParams as jest.Mock;

describe('SessionRevokedNotice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exibe o aviso canônico quando reason=session_revoked está na URL', () => {
    mockSearchParams.mockReturnValue(new URLSearchParams('exit=1&reason=session_revoked'));
    render(<SessionRevokedNotice />);
    expect(screen.getByRole('status').textContent).toContain(ERROR_CODES_PT.SESSION_REVOKED);
  });

  it('não renderiza aviso quando reason não é session_revoked', () => {
    mockSearchParams.mockReturnValue(new URLSearchParams('exit=1'));
    const { container } = render(<SessionRevokedNotice />);
    expect(container.firstChild).toBeNull();
  });
});
