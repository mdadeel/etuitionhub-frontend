import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ActiveRelationshipCard from '../ActiveRelationshipCard';

vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({
    dbUser: { _id: 'student-123', role: 'student' },
  }),
}));

vi.mock('../../../services/api', () => ({
  default: {
    put: vi.fn().mockResolvedValue({ data: { success: true } }),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ActiveRelationshipCard (Tier 1 & Tier 2 Progressive Disclosure)', () => {
  const baseConnection = {
    _id: 'conn-abc-123',
    relationshipStatus: 'waiting_for_payment',
    agreedRate: 8000,
    sessionsPerMonth: 12,
    proposedDetails: { subject: 'Higher Mathematics' },
    studentId: { _id: 'student-123', displayName: 'Student Rahim' },
    tutorId: { _id: 'tutor-456', displayName: 'Dr. Karim' },
  };

  it('renders participant name, subject, rate and StatusBadge', () => {
    render(
      <MemoryRouter>
        <ActiveRelationshipCard connection={baseConnection} />
      </MemoryRouter>
    );

    expect(screen.getByText('Dr. Karim')).toBeInTheDocument();
    expect(screen.getByText('Higher Mathematics')).toBeInTheDocument();
    expect(screen.getByText('৳8,000/month')).toBeInTheDocument();
    expect(screen.getByText(/Waiting For Payment/i)).toBeInTheDocument();
  });

  it('renders primary CTA "Pay Tutoring Fee" when awaiting payment', () => {
    render(
      <MemoryRouter>
        <ActiveRelationshipCard connection={baseConnection} />
      </MemoryRouter>
    );

    const payBtn = screen.getByRole('link', { name: /Pay Tutoring Fee/i });
    expect(payBtn).toBeInTheDocument();
    expect(payBtn.getAttribute('href')).toBe('/checkout/conn-abc-123?basis=connection');
  });

  it('renders primary CTA "Join Classroom" when active', () => {
    const activeConnection = {
      ...baseConnection,
      relationshipStatus: 'active',
      currentSessionId: 'sess-789',
    };

    render(
      <MemoryRouter>
        <ActiveRelationshipCard connection={activeConnection} />
      </MemoryRouter>
    );

    const joinBtn = screen.getByRole('link', { name: /Join Classroom/i });
    expect(joinBtn).toBeInTheDocument();
    expect(joinBtn.getAttribute('href')).toBe('/session/sess-789');
  });

  it('renders ActionMenu for secondary actions without visual button clutter', () => {
    render(
      <MemoryRouter>
        <ActiveRelationshipCard connection={baseConnection} />
      </MemoryRouter>
    );

    const trigger = screen.getByRole('button', { name: /Actions for Dr. Karim/i });
    expect(trigger).toBeInTheDocument();
  });
});
