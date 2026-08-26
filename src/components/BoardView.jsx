import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FaStar } from 'react-icons/fa6';
import {
  LuUndo2,
  LuLightbulb,
  LuRotateCw,
  LuClock,
  LuTarget,
  LuSparkles
} from 'react-icons/lu';
import { Raycaster } from '../engine/Raycaster.js';
import { Solver } from '../engine/Solver.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { gameState } from '../engine/GameState.js';
import { SKINS_CATALOG } from '../data/skinsCatalog.js';

export function BoardView({
  levelData,
  onLevelComplete,
  currentMode = 'campaign',
  hudTitle,
  hudSubTitle,
  sessionToken,
  resumeSession = null,
  onSessionRestored,
  onSaveSession,
  onClearSession
}) {
  const [grid, setGrid] = useState([]);
  const [initialGrid, setInitialGrid] = useState([]);
  const [historyStack, setHistoryStack] = useState([]);
  const [comboCount, setComboCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hintCoords, setHintCoords] = useState(null);
  const [blockedCoords, setBlockedCoords] = useState(null);
  const [blockerCoords, setBlockerCoords] = useState(null);
  const [flightPath, setFlightPath] = useState([]);
  const [remainingCount, setRemainingCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [moveCount, setMoveCount] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [showCoachmark, setShowCoachmark] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const startTimeRef = useRef(Date.now());
  const totalArrowsInitialRef = useRef(0);
  const comboTimerRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const hasCompletedRef = useRef(false);

  const canPersistSession = ['campaign', 'daily', 'zen', 'custom'].includes(currentMode);

  const persistSession = useCallback(() => {
    if (
      hasCompletedRef.current ||
      !canPersistSession ||
      !levelData ||
      grid.length === 0 ||
      initialGrid.length === 0
    ) return;
    onSaveSession?.({
      sessionToken,
      mode: currentMode,
      hudTitle,
      hudSubTitle,
      levelData,
      grid,
      initialGrid,
      historyStack,
      elapsedSeconds,
      mistakes,
      hintsUsed,
      moveCount,
      savedAt: Date.now()
    });
  }, [
    canPersistSession,
    currentMode,
    elapsedSeconds,
    grid,
    historyStack,
    hintsUsed,
    hudSubTitle,
    hudTitle,
    initialGrid,
    levelData,
    mistakes,
    moveCount,
    onSaveSession,
    sessionToken
  ]);

  useEffect(() => {
    if (!levelData) return;
    const isResuming =
      resumeSession?.mode === currentMode &&
      resumeSession?.levelData?.id === levelData.id &&
      Array.isArray(resumeSession.grid) &&
      Array.isArray(resumeSession.initialGrid);
    const cloned = Solver.cloneGrid(isResuming ? resumeSession.grid : levelData.grid);
    setGrid(cloned);
    setInitialGrid(Solver.cloneGrid(isResuming ? resumeSession.initialGrid : levelData.grid));
    setHistoryStack(
      isResuming
        ? resumeSession.historyStack.map((entry) => ({
          ...entry,
          gridSnapshot: Solver.cloneGrid(entry.gridSnapshot)
        }))
        : []
    );
    setComboCount(0);
    setMistakes(isResuming ? resumeSession.mistakes : 0);
    setHintsUsed(isResuming ? resumeSession.hintsUsed : 0);
    setIsAnimating(false);
    setHintCoords(null);
    setBlockedCoords(null);
    setBlockerCoords(null);
    setFlightPath([]);
    setMoveCount(isResuming ? resumeSession.moveCount : 0);
    setElapsedSeconds(isResuming ? resumeSession.elapsedSeconds : 0);
    setHasCompleted(false);
    hasCompletedRef.current = false;
    setFeedback(null);
    setShowCoachmark(levelData.id === 1 && !gameState.data.hasSeenTutorial);
    startTimeRef.current = Date.now() - (isResuming ? resumeSession.elapsedSeconds * 1000 : 0);
    totalArrowsInitialRef.current = Solver.countRemainingArrows(cloned);
    setRemainingCount(totalArrowsInitialRef.current);
    if (isResuming) onSessionRestored?.();
  }, [levelData]);

  useEffect(() => {
    if (!levelData || hasCompleted) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [levelData, hasCompleted]);

  useEffect(() => () => {
    if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
  }, []);

  useEffect(() => {
    if (!canPersistSession || grid.length === 0 || initialGrid.length === 0) return undefined;
    const saveTimeout = window.setTimeout(persistSession, 150);
    const handlePageExit = () => persistSession();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') persistSession();
    };

    window.addEventListener('pagehide', handlePageExit);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearTimeout(saveTimeout);
      window.removeEventListener('pagehide', handlePageExit);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      persistSession();
    };
  }, [canPersistSession, grid.length, initialGrid.length, persistSession]);

  const showFeedback = (message, tone = 'neutral', duration = 1800) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setFeedback({ message, tone });
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), duration);
  };

  const completeTutorial = () => {
    if (!gameState.data.hasSeenTutorial) {
      gameState.data.hasSeenTutorial = true;
      gameState.save();
    }
    setShowCoachmark(false);
  };

  const handleTileClick = (r, c, e) => {
    const tile = grid[r]?.[c];
    if (!tile || !tile.direction || isAnimating) return;

    soundEngine.init();

    const clearance = Raycaster.checkClearance(grid, r, c);

    if (clearance.canMove) {
      setFlightPath(clearance.path || []);
      completeTutorial();
      executeFlight(r, c, tile, e);
    } else {
      setFlightPath(clearance.path || []);
      if (tile.isRotator && !tile.isFrozen) {
        setHistoryStack((prev) => [
          ...prev,
          { gridSnapshot: Solver.cloneGrid(grid), r, c, tile: { ...tile } }
        ]);
        const dirs = ['up', 'right', 'down', 'left'];
        const nextIdx = (dirs.indexOf(tile.direction) + 1) % 4;
        const newGrid = Solver.cloneGrid(grid);
        newGrid[r][c].direction = dirs[nextIdx];
        soundEngine.playTap();
        setGrid(newGrid);
        setComboCount(0);
        setMoveCount((count) => count + 1);
        showFeedback('Rotated. Find its open runway.', 'info');
        return;
      }
      executeBlocked(r, c, clearance.blockedBy);
    }
  };

  const executeFlight = (r, c, tile, e) => {
    setHistoryStack((prev) => [
      ...prev,
      {
        gridSnapshot: Solver.cloneGrid(grid),
        r,
        c,
        tile: { ...tile }
      }
    ]);

    const newCombo = comboCount + 1;
    setComboCount(newCombo);
    setMoveCount((count) => count + 1);

    if (newCombo > gameState.data.stats.maxCombo) {
      gameState.data.stats.maxCombo = newCombo;
    }

    if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
    comboTimerRef.current = setTimeout(() => {
      setComboCount(0);
    }, 2400);

    soundEngine.playCombo(newCombo - 1);
    soundEngine.playFly(tile.direction);

    // Multi-frame continuous rocket flight particles
    const rect = e.currentTarget.getBoundingClientRect();
    const dirMap = {
      up: { dx: 0, dy: -1 },
      right: { dx: 1, dy: 0 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 }
    };
    const vec = dirMap[tile.direction] || { dx: 0, dy: -1 };
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const equippedTrail = gameState.data.equippedTrail;

    particleEngine.spawnArrowTrail(startX, startY, vec.dx, vec.dy, equippedTrail);
    setTimeout(() => {
      particleEngine.spawnArrowTrail(startX + vec.dx * 70, startY + vec.dy * 70, vec.dx, vec.dy, equippedTrail);
    }, 45);
    setTimeout(() => {
      particleEngine.spawnArrowTrail(startX + vec.dx * 180, startY + vec.dy * 180, vec.dx, vec.dy, equippedTrail);
    }, 100);

    setIsAnimating(true);
    const tileElem = e.currentTarget;
    tileElem.classList.add(`flying-${tile.direction}`);

    setTimeout(() => {
      const nextGrid = Solver.cloneGrid(grid);
      nextGrid[r][c] = null;
      Raycaster.meltAdjacentIce(nextGrid, r, c);
      setGrid(nextGrid);
      setIsAnimating(false);
      setFlightPath([]);

      const remaining = Solver.countRemainingArrows(nextGrid);
      setRemainingCount(remaining);
      if (remaining === 0) {
        handleVictory(newCombo);
      } else if (newCombo >= 3) {
        showFeedback(`${newCombo} arrow flow — keep the rhythm!`, 'success', 1200);
      }
    }, 250);
  };

  const executeBlocked = (r, c, blockedBy = null) => {
    soundEngine.playBlocked();
    if (!gameState.data.isZenMode) setMistakes((prev) => prev + 1);
    setComboCount(0);
    setBlockedCoords({ r, c });
    setBlockerCoords(blockedBy?.r !== undefined ? { r: blockedBy.r, c: blockedBy.c } : null);

    if (blockedBy?.reason === 'frozen') {
      showFeedback('Frozen tile — clear one of its neighbors first.', gameState.data.isZenMode ? 'info' : 'warning', 2200);
    } else {
      showFeedback(
        gameState.data.isZenMode
          ? 'That lane is blocked. No pressure — try another edge.'
          : 'Path blocked — follow the arrow to find the obstacle.',
        gameState.data.isZenMode ? 'info' : 'warning',
        2200
      );
    }

    setTimeout(() => {
      setBlockedCoords(null);
      setBlockerCoords(null);
      setFlightPath([]);
    }, 360);
  };

  const handleVictory = (finalCombo = comboCount) => {
    setHasCompleted(true);
    hasCompletedRef.current = true;
    onClearSession?.();
    const timeSeconds = Math.max(
      2,
      Math.floor((Date.now() - startTimeRef.current) / 1000)
    );
    let stars = 3;
    if (mistakes >= 3) stars = 1;
    else if (mistakes >= 1 || hintsUsed > 0) stars = 2;

    soundEngine.playVictory();
    particleEngine.spawnConfetti();

    if (onLevelComplete) {
      onLevelComplete({
        levelId: levelData.id,
        stars,
        timeSeconds,
        mistakes,
        hintsUsed,
        arrowCount: totalArrowsInitialRef.current,
        combo: Math.max(1, finalCombo)
      });
    }
  };

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    soundEngine.playTap();
    const last = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));
    setGrid(last.gridSnapshot);
    setComboCount(0);
    if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    setRemainingCount(Solver.countRemainingArrows(last.gridSnapshot));
    setMoveCount((count) => Math.max(0, count - 1));
    setHasCompleted(false);
    showFeedback('Last move restored.', 'info', 1100);
  };

  const handleHint = () => {
    soundEngine.init();
    const hint = Solver.findHint(grid);
    if (hint) {
      soundEngine.playStarPing(0);
      setHintsUsed((count) => count + 1);
      setHintCoords({ r: hint.r, c: hint.c });
      showFeedback('This arrow has a clear path.', 'success', 2400);
      setTimeout(() => {
        setHintCoords(null);
      }, 2500);
    } else {
      soundEngine.playBlocked();
      showFeedback('No open lane yet. Rotate a gold arrow or restart the board.', 'warning', 2400);
    }
  };

  const handleRestart = () => {
    soundEngine.playTap();
    setGrid(Solver.cloneGrid(initialGrid));
    setHistoryStack([]);
    setComboCount(0);
    setMistakes(0);
    setHintsUsed(0);
    setHintCoords(null);
    setBlockedCoords(null);
    setBlockerCoords(null);
    setFlightPath([]);
    setRemainingCount(totalArrowsInitialRef.current);
    setMoveCount(0);
    setElapsedSeconds(0);
    setHasCompleted(false);
    startTimeRef.current = Date.now();
    showFeedback('Fresh start. Read the open lanes first.', 'info', 1600);
  };

  if (!levelData || grid.length === 0) return null;

  const { rows, cols } = levelData;
  const skin =
    SKINS_CATALOG.find((s) => s.id === gameState.data.equippedSkin) ||
    SKINS_CATALOG[0];
  const focusStars = mistakes >= 3 ? 1 : mistakes > 0 || hintsUsed > 0 ? 2 : 3;
  const completionPercent = totalArrowsInitialRef.current > 0
    ? ((totalArrowsInitialRef.current - remainingCount) / totalArrowsInitialRef.current) * 100
    : 0;
  const modeLabels = {
    campaign: levelData.isBoss ? 'BOSS CHALLENGE' : 'CAMPAIGN',
    daily: 'DAILY CHALLENGE',
    blitz: 'SPEED BLITZ',
    zen: 'INFINITE ZEN',
    custom: 'CUSTOM PUZZLE'
  };
  const hasFrozenTiles = grid.some((row) => row.some((cell) => cell?.isFrozen));
  const hasRotatorTiles = grid.some((row) => row.some((cell) => cell?.isRotator));
  const objectiveCopy = hasFrozenTiles
    ? 'Clear neighbors to melt the ice'
    : hasRotatorTiles
      ? 'Rotate gold arrows to open lanes'
      : levelData.isBoss
        ? 'Master the full board'
        : 'Clear every arrow';
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div id="board-container" className="board-wrapper">
      {comboCount >= 2 && (
        <div id="combo-banner" className="combo-banner">
          <span className="combo-text">COMBO</span>
          <span id="combo-multiplier" className="combo-num">
            x{comboCount}
          </span>
        </div>
      )}

      <section className={`mission-panel ${levelData.isBoss ? 'boss' : ''}`} aria-label="Puzzle progress">
        <div className="mission-panel-top">
          <div className="mission-copy">
            <span className="mission-eyebrow">{modeLabels[currentMode] || 'PUZZLE'}</span>
            <strong>{objectiveCopy}</strong>
            <span className="focus-rule">3 stars: no blocked taps or hints</span>
          </div>
          <div className="mission-metrics">
            <span className="mission-metric" title="Arrows remaining">
              <LuTarget size={15} />
              <strong>{remainingCount}</strong>
            </span>
            <span className="mission-metric" title="Elapsed time">
              <LuClock size={15} />
              <strong>{formatTime(elapsedSeconds)}</strong>
            </span>
            <span className="focus-stars" aria-label={`${focusStars} focus stars remaining`}>
              {[1, 2, 3].map((star) => (
                <FaStar key={star} className={star <= focusStars ? 'filled' : ''} size={12} />
              ))}
            </span>
          </div>
        </div>
        <div
          className="mission-progress"
          role="progressbar"
          aria-label="Level completion"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round(completionPercent)}
        >
          <span style={{ width: `${completionPercent}%` }} />
        </div>
      </section>

      {showCoachmark && (
        <div className="board-coachmark" role="status">
          <span className="coachmark-icon"><LuSparkles size={17} /></span>
          <span>
            <strong>Spot the open lane</strong>
            Tap an arrow only when nothing blocks its path to the edge.
          </span>
          <button type="button" onClick={completeTutorial}>Got it</button>
        </div>
      )}

      <div
        id="board-grid"
        className="board-grid"
        data-grid-size={Math.max(rows, cols)}
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          '--grid-gap': Math.max(rows, cols) >= 7 ? '4px' : Math.max(rows, cols) >= 6 ? '5px' : '7px'
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const tileIdx = r * cols + c;
            const isFlightPath = flightPath.some((coord) => coord.r === r && coord.c === c);
            const isBlocker = blockerCoords?.r === r && blockerCoords?.c === c;
            if (cell && cell.type === 'obstacle') {
              return (
                <div
                  key={`${r}-${c}`}
                  className={`tile-cell ${isBlocker ? 'path-blocker' : ''}`}
                  style={{ '--tile-idx': tileIdx }}
                  role="img"
                  aria-label={`Obstacle at row ${r + 1}, column ${c + 1}`}
                >
                  <div className="arrow-tile tile-obstacle">
                    <svg
                      className="obstacle-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="4" />
                      <path d="m15 9-6 6M9 9l6 6" />
                    </svg>
                  </div>
                </div>
              );
            }

            if (cell && cell.direction) {
              const dirClass = `dir-${cell.direction}`;
              const frozenClass = cell.isFrozen ? 'tile-frozen' : '';
              const rotatorClass = cell.isRotator ? 'tile-rotator' : '';
              const isHint = hintCoords?.r === r && hintCoords?.c === c;
              const isBlocked = blockedCoords?.r === r && blockedCoords?.c === c;

              return (
                <button
                  type="button"
                  key={`${r}-${c}`}
                  className={`tile-cell ${isBlocker ? 'path-blocker' : ''}`}
                  style={{ '--tile-idx': tileIdx }}
                  onClick={(e) => handleTileClick(r, c, e)}
                  disabled={isAnimating}
                  aria-label={`${cell.isFrozen ? 'Frozen ' : ''}${cell.isRotator ? 'Rotating ' : ''}arrow pointing ${cell.direction}, row ${r + 1}, column ${c + 1}`}
                >
                  <div
                    className={`arrow-tile ${dirClass} ${frozenClass} ${rotatorClass} ${
                      isHint ? 'tile-hint' : ''
                    } ${isBlocked ? 'tile-blocked' : ''}`}
                    style={{
                      background: skin.tileBg || undefined,
                      borderColor: skin.borderColor || undefined,
                      boxShadow: skin.glow || undefined
                    }}
                  >
                    <svg
                      className="arrow-svg"
                      style={{
                        fill: skin.arrowColor || 'var(--arrow-color)'
                      }}
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z" />
                    </svg>
                    {cell.isRotator && (
                      <svg
                        className="rotator-badge"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                      >
                        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                      </svg>
                    )}
                    {cell.isFrozen && <div className="ice-overlay"></div>}
                  </div>
                </button>
              );
            }

            return (
              <div
                key={`${r}-${c}`}
                className={`tile-cell empty ${isFlightPath ? 'flight-path-cell' : ''}`}
                style={{ '--tile-idx': tileIdx }}
                aria-hidden="true"
              />
            );
          })
        )}
      </div>

      <div className={`board-feedback ${feedback?.tone || ''}`} aria-live="polite">
        {feedback?.message || (moveCount === 0 ? 'Find an arrow with a clear runway.' : 'Keep the flow going.')}
      </div>

      <div id="board-footer-tools" className="footer-tools">
        <button
          className="tool-btn"
          onClick={handleUndo}
          title="Undo Move"
          disabled={historyStack.length === 0 || isAnimating}
        >
          <LuUndo2 size={22} />
          <span>Undo</span>
        </button>

        <button
          className="tool-btn"
          onClick={handleHint}
          title="Get Hint"
          disabled={isAnimating || remainingCount === 0}
        >
          <LuLightbulb size={22} />
          <span>Hint</span>
        </button>

        <button
          className="tool-btn"
          onClick={handleRestart}
          title="Restart Board"
          disabled={isAnimating}
        >
          <LuRotateCw size={22} />
          <span>Restart</span>
        </button>
      </div>
    </div>
  );
}
