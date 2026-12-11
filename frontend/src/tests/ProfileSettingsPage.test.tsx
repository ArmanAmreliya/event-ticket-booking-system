import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProfileSettingsPage } from '../components/ProfileSettingsPage';

describe('ProfileSettingsPage (TDD)', () => {
  const user = {
    id: 1,
    name: 'Feronica Exema',
    email: 'feronica@example.com',
    role: 'user' as const,
    created_at: new Date().toISOString(),
  };

  it('displays user info and triggers onLogout when Sign Out is clicked', () => {
    const onLogout = vi.fn();
    render(<ProfileSettingsPage user={user} onLogout={onLogout} onNotify={vi.fn()} />);

    expect(screen.getByText('Hi, Feronica Exema!')).toBeInTheDocument();
    expect(screen.getByText('feronica@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
