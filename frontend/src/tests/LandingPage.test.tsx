import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LandingPage } from '../components/LandingPage';

/**
 * Simple TDD tests for the public LandingPage.
 */
describe('LandingPage (TDD)', () => {
  it('displays the main hero headline and Arijit Singh featured E-Ticket', () => {
    // 1. Arrange: render LandingPage
    render(<LandingPage onGetStarted={vi.fn()} />);

    // 2. Assert: check hero text and featured event preview
    expect(screen.getByText(/book live concerts/i)).toBeInTheDocument();
    expect(screen.getByText('Arijit Singh India Tour 2027')).toBeInTheDocument();
  });

  it('calls onGetStarted with register or login when CTA buttons are clicked', () => {
    // 1. Arrange
    const onGetStarted = vi.fn();
    render(<LandingPage onGetStarted={onGetStarted} />);

    // 2. Act: click Explore Events and Sign In
    fireEvent.click(screen.getByRole('button', { name: /explore events/i }));
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // 3. Assert
    expect(onGetStarted).toHaveBeenNthCalledWith(1, 'register');
    expect(onGetStarted).toHaveBeenNthCalledWith(2, 'login');
  });
});
