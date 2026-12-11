import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ETicketCard } from '../components/ETicketCard';

describe('ETicketCard (TDD)', () => {
  const baseProps = {
    orderId: 'ETB-00042',
    eventCode: 'MUS-2026-01',
    eventName: 'Groove Beats Day Fest',
    category: 'concert',
    venue: 'Golden Gate Pavilion',
    dateTime: new Date(Date.now() + 7 * 86400000).toISOString(),
    tickets: 2,
    totalPrice: 150,
    status: 'confirmed' as const,
  };

  it('renders event metadata, order ID, and barcode', () => {
    render(<ETicketCard {...baseProps} />);

    expect(screen.getByText('Groove Beats Day Fest')).toBeInTheDocument();
    expect(screen.getByText('ETB-00042')).toBeInTheDocument();
    expect(screen.getByText('Golden Gate Pavilion')).toBeInTheDocument();
    expect(screen.getByText('2 Passes ($150.00)')).toBeInTheDocument();
    expect(screen.getByLabelText('Ticket barcode ETB-00042')).toBeInTheDocument();
  });

  it('calls onCancel when Cancel Booking is clicked for cancellable ticket', () => {
    const onCancel = vi.fn();
    render(<ETicketCard {...baseProps} canCancel onCancel={onCancel} />);

    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    fireEvent.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('hides Cancel Booking button when canCancel is false', () => {
    render(<ETicketCard {...baseProps} status="cancelled" canCancel={false} />);
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
