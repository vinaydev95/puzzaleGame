import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { BoardView } from '../../src/components/BoardView.jsx';

const level = {
  id: 'resume-test',
  title: 'Resume Test',
  rows: 2,
  cols: 2,
  grid: [
    [{ id: 'arrow_1', type: 'arrow', direction: 'left' }, null],
    [null, null]
  ]
};

describe('board view', () => {
  test('explains the three-star requirement and persists a resumable snapshot', async () => {
    const onSaveSession = vi.fn();

    render(
      <BoardView
        levelData={level}
        currentMode="campaign"
        hudTitle="Resume Test"
        hudSubTitle="Level 1"
        sessionToken={7}
        onSaveSession={onSaveSession}
      />
    );

    expect(await screen.findByText('3 stars: no blocked taps or hints')).not.toBeNull();
    await waitFor(() => expect(onSaveSession).toHaveBeenCalled());
    expect(onSaveSession).toHaveBeenLastCalledWith(expect.objectContaining({
      sessionToken: 7,
      mode: 'campaign',
      elapsedSeconds: expect.any(Number),
      grid: expect.any(Array),
      initialGrid: expect.any(Array)
    }));
  });
});
