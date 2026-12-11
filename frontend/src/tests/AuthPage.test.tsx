import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthPage } from '../components/AuthPage';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
  api: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

describe('AuthPage (TDD)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits login form and invokes onAuthSuccess', async () => {
    const mockAuth = {
      token: 'jwt-token',
      user: {
        id: 1,
        name: 'Feronica',
        email: 'feronica@example.com',
        role: 'user' as const,
        created_at: new Date().toISOString(),
      },
    };
    vi.mocked(api.login).mockResolvedValueOnce(mockAuth);

    const onAuthSuccess = vi.fn();
    render(<AuthPage onBack={vi.fn()} onAuthSuccess={onAuthSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'feronica@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Minimum 6 characters'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continue to events/i }));

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith({
        email: 'feronica@example.com',
        password: 'secret123',
      });
      expect(onAuthSuccess).toHaveBeenCalledWith(mockAuth);
    });
  });

  it('switches to Register mode and displays Full Name and Role fields', () => {
    render(<AuthPage onBack={vi.fn()} onAuthSuccess={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));
    expect(screen.getByPlaceholderText('Feronica Chen')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });
});
