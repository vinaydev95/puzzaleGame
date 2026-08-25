import React, { useState } from 'react';
import { LuPlay, LuCopy, LuDownload, LuSearch, LuCheck, LuX } from 'react-icons/lu';
import { LevelEditor } from '../modes/LevelEditor.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';

export function BuilderView({ onTestPlayCustomLevel }) {
  const [editor] = useState(() => new LevelEditor(5, 5));
  const [gridSize, setGridSize] = useState(5);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [refresh, setRefresh] = useState(0);

  const handleSizeChange = (e) => {
    const size = parseInt(e.target.value, 10);
    setGridSize(size);
    editor.resize(size, size);
    setRefresh((r) => r + 1);
  };

  const handleCellClick = (r, c) => {
    soundEngine.init();
    soundEngine.playTap();
    editor.cycleCell(r, c);
    setRefresh((r) => r + 1);
  };

  const handleVerify = () => {
    const res = editor.verifySolvability();
    if (res.isSolvable) {
      soundEngine.playVictory();
      setStatusMessage({
        isSuccess: true,
        text: `100% Solvable! (${res.solution.length} Steps)`
      });
    } else if (res.status === 'aborted') {
      soundEngine.playBlocked();
      setStatusMessage({
        isSuccess: false,
        text: 'This puzzle needs more solver time. Simplify it, then check again.'
      });
    } else {
      soundEngine.playBlocked();
      setStatusMessage({
        isSuccess: false,
        text: 'Puzzle is Deadlocked or Unsolvable'
      });
    }
  };

  const handleTestPlay = () => {
    const res = editor.verifySolvability();
    if (!res.isSolvable) {
      soundEngine.playBlocked();
      setStatusMessage({
        isSuccess: false,
        text: res.status === 'aborted'
          ? 'The solver needs more time before this level can be tested.'
          : 'Solve the deadlock before test play.'
      });
      return;
    }
    if (onTestPlayCustomLevel) {
      onTestPlayCustomLevel({
        id: 'custom_test',
        title: 'Custom Level',
        rows: editor.rows,
        cols: editor.cols,
        grid: editor.grid
      });
    }
  };

  const handleCopy = async () => {
    const code = editor.exportCode();
    try {
      await navigator.clipboard?.writeText(code);
      soundEngine.playUpgrade();
      setStatusMessage({ isSuccess: true, text: 'Level code copied to clipboard' });
    } catch {
      setStatusMessage({ isSuccess: false, text: 'Clipboard unavailable on this device' });
    }
  };

  const handleImport = () => {
    setIsImporting(true);
    setImportCode('');
  };

  const handleImportSubmit = () => {
    if (importCode.trim() && editor.importCode(importCode.trim())) {
      soundEngine.playUpgrade();
      setGridSize(editor.rows);
      setStatusMessage({ isSuccess: true, text: 'Level imported and ready to verify' });
      setIsImporting(false);
      setImportCode('');
      setRefresh((r) => r + 1);
    } else {
      soundEngine.playBlocked();
      setStatusMessage({
        isSuccess: false,
        text: editor.lastImportError || 'That level code is not valid.'
      });
    }
  };

  return (
    <div className="content-screen creator-screen" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem' }}>Level Creator</h2>
          <div className="hud-sub-title">Tap tiles to place arrows & obstacles</div>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <select
            value={gridSize}
            onChange={handleSizeChange}
            aria-label="Puzzle grid size"
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '6px 10px',
              fontWeight: 700
            }}
          >
            <option value="4">4 x 4</option>
            <option value="5">5 x 5</option>
            <option value="6">6 x 6</option>
            <option value="7">7 x 7</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
        <div
          className="board-grid"
          style={{
            maxWidth: '320px',
            aspectRatio: '1 / 1',
            gridTemplateColumns: `repeat(${editor.cols}, 1fr)`,
            gridTemplateRows: `repeat(${editor.rows}, 1fr)`
          }}
        >
          {editor.grid.map((row, r) =>
            row.map((cell, c) => {
              if (cell && cell.type === 'obstacle') {
                return (
                  <button type="button" key={`${r}-${c}`} className="tile-cell" onClick={() => handleCellClick(r, c)} aria-label={`Obstacle at row ${r + 1}, column ${c + 1}. Tap to change`}>
                    <div className="arrow-tile tile-obstacle">
                      <span style={{ fontSize: '1.2rem' }}>🛑</span>
                    </div>
                  </button>
                );
              }

              if (cell && cell.direction) {
                const dirClass = `dir-${cell.direction}`;
                return (
                  <button type="button" key={`${r}-${c}`} className="tile-cell" onClick={() => handleCellClick(r, c)} aria-label={`Arrow pointing ${cell.direction} at row ${r + 1}, column ${c + 1}. Tap to change`}>
                    <div className={`arrow-tile ${dirClass}`}>
                      <svg className="arrow-svg" viewBox="0 0 24 24">
                        <path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z" />
                      </svg>
                    </div>
                  </button>
                );
              }

              return (
                <button type="button" key={`${r}-${c}`} className="tile-cell" onClick={() => handleCellClick(r, c)} aria-label={`Empty cell at row ${r + 1}, column ${c + 1}. Tap to add arrow`}>
                  <div className="arrow-tile" style={{ opacity: 0.3, borderStyle: 'dashed' }}></div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {isImporting && (
        <div className="editor-import-panel">
          <label htmlFor="level-import-code">Paste a shared level code</label>
          <textarea
            id="level-import-code"
            value={importCode}
            onChange={(event) => setImportCode(event.target.value)}
            placeholder="Level code"
            rows="3"
            autoFocus
          />
          <div>
            <button type="button" className="btn-secondary" onClick={() => setIsImporting(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={handleImportSubmit}>Import level</button>
          </div>
        </div>
      )}

      <div
        style={{
          fontSize: '0.85rem',
          fontWeight: 800,
          textAlign: 'center',
          minHeight: '20px',
          color: 'var(--text-secondary)'
        }}
        aria-live="polite"
      >
        {statusMessage ? (
          <span
            style={{
              color: statusMessage.isSuccess ? '#10b981' : '#ef4444',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {statusMessage.isSuccess ? <LuCheck size={16} /> : <LuX size={16} />}
            {statusMessage.text}
          </span>
        ) : (
          'Tap cells to cycle: Empty, Up, Right, Down, Left, Obstacle'
        )}
      </div>

      <div style={{ gridTemplateColumns: '1fr 1fr', display: 'grid', gap: '10px' }}>
        <button className="btn-secondary" style={{ gap: '6px' }} onClick={handleVerify}>
          <LuSearch size={16} />
          <span>Check Solver</span>
        </button>
        <button className="btn-primary" style={{ gap: '6px' }} onClick={handleTestPlay}>
          <LuPlay size={16} />
          <span>Test Play</span>
        </button>
        <button className="btn-secondary" style={{ gap: '6px' }} onClick={handleCopy}>
          <LuCopy size={16} />
          <span>Copy Code</span>
        </button>
        <button className="btn-secondary" style={{ gap: '6px' }} onClick={handleImport}>
          <LuDownload size={16} />
          <span>Import Code</span>
        </button>
      </div>
    </div>
  );
}
