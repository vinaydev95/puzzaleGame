import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';

import { BottomNav } from '../../src/components/BottomNav.jsx';

describe('bottom navigation', () => {
  test('announces available daily activity and changes tabs', async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();

    render(<BottomNav activeTab="play" dailyReady onTabChange={onTabChange} />);

    expect(screen.getByRole('button', { name: 'Play' }).getAttribute('aria-current')).toBe('page');
    await user.click(screen.getByRole('button', { name: 'Daily, new activity available' }));
    expect(onTabChange).toHaveBeenCalledWith('daily');
  });
});
