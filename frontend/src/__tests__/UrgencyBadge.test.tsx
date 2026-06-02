import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UrgencyBadge } from '../components/UrgencyBadge';

describe('UrgencyBadge', () => {
  it('renders "Critical Priority" for critical level', () => {
    render(<UrgencyBadge level="critical" />);
    expect(screen.getByText('Critical Priority')).toBeInTheDocument();
  });

  it('renders "Low Priority" for low level', () => {
    render(<UrgencyBadge level="low" />);
    expect(screen.getByText('Low Priority')).toBeInTheDocument();
  });

  it('renders all four urgency levels without crashing', () => {
    const levels = ['low', 'medium', 'high', 'critical'] as const;
    levels.forEach((level) => {
      const { unmount } = render(<UrgencyBadge level={level} />);
      unmount();
    });
  });
});
