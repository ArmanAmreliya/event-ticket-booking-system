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

  it('shows a clear error message and triggers onNotify when login fails', async () => {
    // 1. Arrange: mock API failure
    vi.mocked(api.login).mockRejectedValueOnce(new Error('Invalid email or password'));
    const onNotify = vi.fn();

    render(<AuthPage onBack={vi.fn()} onAuthSuccess={vi.fn()} onNotify={onNotify} />);

    // 2. Act: submit credentials
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'wrong@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Minimum 6 characters'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continue to events/i }));

    // 3. Assert: error appears inline and via toast callback
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(onNotify).toHaveBeenCalledWith('Invalid email or password', 'error');
  });
});
