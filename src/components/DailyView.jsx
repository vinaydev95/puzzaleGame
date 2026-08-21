import React from 'react';
import { FaFire, FaTrophy } from 'react-icons/fa6';
import { LuSun, LuMoon, LuSparkles, LuLock, LuCheck, LuGift } from 'react-icons/lu';
import { DailyChallengeManager } from '../modes/DailyChallenge.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';

const STAGES = [
  {
    id: 1,
    title: 'Morning Calm',
    meta: '4×4 • 50 coins',
    reward: '+35 season XP',
    icon: LuSun,
    color: '#f6c568'
  },
  {
    id: 2,
    title: 'Midday Flow',
    meta: '5×5 • 100 coins • 3 stars',
    reward: '+60 season XP',
    icon: LuSparkles,
    color: '#f08bb7'
  },
  {
    id: 3,
    title: 'Twilight Master',
    meta: '6×6 • 150 coins • 5 stars',
    reward: 'Monthly trophy progress',
    icon: LuMoon,
    color: '#9b8cff'
  }
];

export function DailyView({ onPlayDailyPuzzle }) {
  const todayStr = DailyChallengeManager.getTodayDateString();
  const completed = gameState.data.dailyCompletedStages?.[todayStr] || [];
  const streak = gameState.data.dailyStreak || 0;
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  }).format(new Date(`${todayStr}T12:00:00`));

  const monthPrefix = todayStr.slice(0, 7);
  const perfectDays = Object.entries(gameState.data.dailyCompletedStages || {}).filter(
    ([date, stages]) => date.startsWith(monthPrefix) && stages.length >= 3
  ).length;

  const handleStagePlay = (stage) => {
    const isLocked = stage > 1 && !completed.includes(stage - 1);
    if (isLocked || completed.includes(stage)) {
      soundEngine.playBlocked();
      return;
    }

    const puzzle = DailyChallengeManager.getDailyPuzzle(todayStr, stage);
    if (onPlayDailyPuzzle) {
      onPlayDailyPuzzle({
        id: `daily_${todayStr}_${stage}`,
        title: STAGES[stage - 1].title,
        dailyDate: todayStr,
        dailyStage: stage,
        ...puzzle
      });
    }
  };

  return (
    <div className="content-screen daily-screen">
      <header className="screen-heading-row">
        <div>
          <span className="screen-kicker">A NEW FLOW EVERY DAY</span>
          <h2>Daily challenge</h2>
          <p>{dateLabel}</p>
        </div>
        <div className="streak-pill" aria-label={`${streak} day streak`}>
          <FaFire size={15} />
          <span><strong>{streak}</strong> day streak</span>
        </div>
      </header>

      <section className="daily-journey" aria-label="Today's challenge stages">
        <div className="daily-progress-copy">
          <span>Today’s journey</span>
          <strong>{completed.length}/3 complete</strong>
        </div>
        <div
          className="daily-progress-track"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="3"
          aria-valuenow={completed.length}
          aria-label="Daily stages complete"
        >
          <span style={{ width: `${(completed.length / 3) * 100}%` }} />
        </div>

        <div className="daily-stage-list">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const isComplete = completed.includes(stage.id);
            const isLocked = stage.id > 1 && !completed.includes(stage.id - 1);
            return (
              <article
                key={stage.id}
                className={`daily-stage-card ${isComplete ? 'complete' : ''} ${isLocked ? 'locked' : ''}`}
              >
                <div className="daily-stage-icon" style={{ '--stage-color': stage.color }}>
                  {isComplete ? <LuCheck size={22} /> : isLocked ? <LuLock size={20} /> : <Icon size={22} />}
                </div>
                <div className="daily-stage-copy">
                  <span>STAGE {stage.id}</span>
                  <strong>{stage.title}</strong>
                  <small>{stage.meta}</small>
                  <em>{stage.reward}</em>
                </div>
                <button
                  type="button"
                  className={isComplete ? 'daily-stage-done' : 'btn-primary'}
                  onClick={() => handleStagePlay(stage.id)}
                  disabled={isComplete || isLocked}
                  aria-label={`${isComplete ? 'Completed' : isLocked ? 'Locked' : 'Play'} ${stage.title}`}
                >
                  {isComplete ? <LuCheck size={17} /> : isLocked ? <LuLock size={16} /> : 'Play'}
                </button>
              </article>
            );
          })}
        </div>

        <div className={`daily-chest ${completed.length >= 3 ? 'unlocked' : ''}`}>
          <span className="daily-chest-icon"><LuGift size={23} /></span>
          <div>
            <strong>{completed.length >= 3 ? 'Journey complete!' : 'Complete all three'}</strong>
            <small>{completed.length >= 3 ? 'Your trophy progress is secured.' : 'Finish today to grow your monthly collection.'}</small>
          </div>
          <span>{completed.length >= 3 ? 'DONE' : `${completed.length}/3`}</span>
        </div>
      </section>

      <section className="monthly-card">
        <div className="monthly-icon"><FaTrophy size={24} /></div>
        <div className="monthly-copy">
          <span>MONTHLY TROPHY</span>
          <strong>{DailyChallengeManager.getMonthlyTrophies()[new Date().getMonth()].trophy}</strong>
          <small>{perfectDays}/7 perfect daily journeys</small>
        </div>
        <div className="monthly-ring" style={{ '--progress': `${Math.min(100, (perfectDays / 7) * 100)}%` }}>
          {Math.min(7, perfectDays)}
        </div>
      </section>
    </div>
  );
}
