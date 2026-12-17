import { useState } from 'react';
import {
  COIN_PRICES,
  DAILY_REWARDS,
  PRIVACY_URL,
  THEME_DEFS,
  ThemeId,
} from '../config';
import { SaveData } from '../game/save';
import {
  AddTubeIcon,
  CloseIcon,
  CoinIcon,
  HomeIcon,
  RestartIcon,
  StarIcon,
  TreasureChestIcon,
  TubePowerIcon,
} from './Icons';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function ModalShell({ title, onClose, children }: ModalShellProps) {
  return (
    <div
      className="csm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="csm-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="csm-modal-header">
          <h2 className="csm-modal-title">{title}</h2>
          <button
            type="button"
            className="csm-icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="csm-modal-body">{children}</div>
      </div>
    </div>
  );
}

/**
 * In-game Booster Choice Modal (100% ad-free: Power-Up inventory or Coins)
 */
export function BoosterChoiceModal({
  title,
  description,
  coinCost,
  userCoins,
  ownedPowerCount,
  onUsePower,
  onBuyWithCoins,
  onOpenStore,
  onClose,
}: {
  title: string;
  description: string;
  coinCost: number;
  userCoins: number;
  ownedPowerCount?: number;
  onUsePower?: () => void;
  onBuyWithCoins: () => void;
  onOpenStore: () => void;
  onClose: () => void;
}) {
  const canAfford = userCoins >= coinCost;

  return (
    <ModalShell title={title} onClose={onClose}>
      <div className="csm-choice-hero">
        <div className="csm-choice-icon">
          <AddTubeIcon size={34} />
        </div>
        <p className="csm-choice-desc">{description}</p>
        <div className="csm-choice-bal">
          <CoinIcon size={20} />
          <span className="csm-tabular">Your Coins: {userCoins}</span>
        </div>
      </div>

      <div className="csm-choice-actions">
        {ownedPowerCount !== undefined && ownedPowerCount > 0 && onUsePower && (
          <button
            type="button"
            className="csm-btn csm-btn-surface csm-btn-full"
            onClick={onUsePower}
          >
            <TubePowerIcon size={20} />
            <span>Use Tube Power-Up ({ownedPowerCount} owned)</span>
          </button>
        )}

        <button
          type="button"
          className={`csm-btn csm-btn-full ${canAfford ? 'csm-btn-gold' : 'csm-btn-pink'}`}
          onClick={canAfford ? onBuyWithCoins : onOpenStore}
        >
          <CoinIcon size={20} />
          <span>
            {canAfford
              ? `Buy with ${coinCost} Coins`
              : `Need ${coinCost} Coins · Open Store`}
          </span>
        </button>
      </div>
    </ModalShell>
  );
}

export function WinModal({
  level,
  modeName,
  moves,
  parMoves,
  twoStarMaxMoves,
  starsEarned,
  coinsEarned,
  canAdvance,
  onNext,
  onReplay,
  onHome,
}: {
  level: number;
  modeName: string;
  moves: number;
  parMoves: number;
  twoStarMaxMoves: number;
  starsEarned: number;
  coinsEarned: number;
  canAdvance: boolean;
  onNext: () => void;
  onReplay: () => void;
  onHome: () => void;
}) {
  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Level Complete">
      <div className="csm-win-card">
        <div className="csm-win-kicker">{modeName} · Level {level}</div>
        <h2 className="csm-win-title">{canAdvance ? 'Victory!' : 'Almost There!'}</h2>

        <div className="csm-win-stars" aria-label={`${starsEarned} of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`csm-win-star ${n <= starsEarned ? 'earned' : ''}`}
              style={{ animationDelay: `${n * 110}ms` }}
            >
              <StarIcon size={44} filled={n <= starsEarned} />
            </div>
          ))}
        </div>

        {!canAdvance && (
          <div className="csm-win-star-lock" role="status">
            <strong>Minimum 2★ required to level up!</strong>
            <span>Finish in {twoStarMaxMoves} moves or fewer to unlock Level {level + 1}.</span>
          </div>
        )}

        <div className="csm-win-stats">
          <div className="csm-win-stat">
            <span className="csm-win-stat-label">Moves</span>
            <span className="csm-win-stat-value">{moves}</span>
          </div>
          <div className="csm-win-stat">
            <span className="csm-win-stat-label">2★ Max</span>
            <span className="csm-win-stat-value">{twoStarMaxMoves}</span>
          </div>
          <div className="csm-win-stat">
            <span className="csm-win-stat-label">Reward</span>
            <span className="csm-win-stat-value gold">
              <CoinIcon size={17} />+{coinsEarned}
            </span>
          </div>
        </div>

        {canAdvance ? (
          <button
            type="button"
            className="csm-btn csm-btn-gold csm-btn-full csm-btn-lg"
            onClick={onNext}
          >
            NEXT · LEVEL {level + 1}
          </button>
        ) : (
          <button
            type="button"
            className="csm-btn csm-btn-gold csm-btn-full csm-btn-lg"
            onClick={onReplay}
          >
            RETRY FOR 2★
          </button>
        )}

        <div className="csm-win-secondary">
          <button type="button" className="csm-btn csm-btn-ghost" onClick={onReplay}>
            <RestartIcon size={18} />
            <span>Replay</span>
          </button>
          <button type="button" className="csm-btn csm-btn-ghost" onClick={onHome}>
            <HomeIcon size={18} />
            <span>Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function DailyRewardModal({
  streak,
  canClaim,
  remainingMs,
  onClaim,
  onClose,
}: {
  streak: number;
  canClaim: boolean;
  remainingMs: number;
  onClaim: () => void;
  onClose: () => void;
}) {
  const activeDay = canClaim
    ? streak % DAILY_REWARDS.length
    : Math.max(0, (streak - 1) % DAILY_REWARDS.length);

  return (
    <ModalShell title="Daily Bonus" onClose={onClose}>
      <div className="csm-daily-intro">
        <TreasureChestIcon size={34} />
        <span>Claim your daily coin bonus every 24 hours!</span>
      </div>

      <div className="csm-daily-grid">
        {DAILY_REWARDS.map((amount, idx) => {
          const isClaimed = idx < activeDay || (!canClaim && idx === activeDay);
          const isToday = canClaim && idx === activeDay;
          return (
            <div
              key={idx}
              className={`csm-daily-cell ${isToday ? 'today' : ''} ${isClaimed ? 'claimed' : ''} ${idx === 6 ? 'wide' : ''}`}
            >
              <span className="csm-daily-day">Day {idx + 1}</span>
              <CoinIcon size={idx === 6 ? 26 : 22} />
              <span className="csm-daily-amount">+{amount}</span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className={`csm-btn csm-btn-full ${canClaim ? 'csm-btn-gold' : 'csm-btn-muted'}`}
        disabled={!canClaim}
        onClick={onClaim}
      >
        {canClaim
          ? `Claim +${DAILY_REWARDS[activeDay]} Coins`
          : `Next Bonus in ${formatCountdown(remainingMs)}`}
      </button>
    </ModalShell>
  );
}

export function ThemeModal({
  currentTheme,
  onSelectTheme,
  onClose,
}: {
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell title="App Theme" onClose={onClose}>
      <div className="csm-theme-grid">
        {THEME_DEFS.map((t) => {
          const active = currentTheme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`csm-theme-card ${active ? 'active' : ''}`}
              onClick={() => onSelectTheme(t.id)}
            >
              <span
                className="csm-theme-swatch"
                style={{
                  background: `linear-gradient(155deg, ${t.previewTop} 0%, ${t.previewBottom} 100%)`,
                }}
              >
                <span
                  className="csm-theme-dot"
                  style={{ background: t.accent }}
                />
              </span>
              <span className="csm-theme-name">{t.name}</span>
              <span className="csm-theme-status">
                {active ? 'Active' : 'Select'}
              </span>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
}

export function PlayerModal({
  currentName,
  totalWins,
  totalStars,
  onSaveName,
  onClose,
}: {
  currentName: string;
  totalWins: number;
  totalStars: number;
  onSaveName: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(currentName);

  return (
    <ModalShell title="Player Profile" onClose={onClose}>
      <div className="csm-win-stats">
        <div className="csm-win-stat">
          <span className="csm-win-stat-label">Wins</span>
          <span className="csm-win-stat-value">{totalWins}</span>
        </div>
        <div className="csm-win-stat">
          <span className="csm-win-stat-label">Total Stars</span>
          <span className="csm-win-stat-value gold">
            <StarIcon size={16} filled />
            {totalStars}
          </span>
        </div>
        <div className="csm-win-stat">
          <span className="csm-win-stat-label">Title</span>
          <span className="csm-win-stat-value" style={{ fontSize: 15 }}>
            {totalStars >= 40 ? 'Master' : totalStars >= 12 ? 'Pro' : 'Rookie'}
          </span>
        </div>
      </div>

      <label className="csm-input-label">
        <span>Display Name</span>
        <input
          type="text"
          maxLength={16}
          className="csm-text-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Maya"
        />
      </label>

      <button
        type="button"
        className="csm-btn csm-btn-gold csm-btn-full"
        onClick={() => {
          onSaveName(name.trim() || 'Maya');
          onClose();
        }}
      >
        Save Name
      </button>
    </ModalShell>
  );
}

export function SettingsModal({
  save,
  onSelectTheme,
  onToggle,
  onResetAll,
  onClose,
}: {
  save: SaveData;
  onSelectTheme: (theme: ThemeId) => void;
  onToggle: (key: 'sound' | 'music' | 'haptics' | 'colorblind') => void;
  onResetAll: () => void;
  onClose: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const rows: Array<{
    key: 'sound' | 'music' | 'haptics' | 'colorblind';
    label: string;
    sub: string;
  }> = [
    { key: 'sound', label: 'Sound Effects', sub: 'Pour, drop, chime & victory audio' },
    { key: 'music', label: 'Ambient Music', sub: 'Soft offline loop (off by default)' },
    { key: 'haptics', label: 'Haptics', sub: 'Gentle vibration on picks and wins' },
    { key: 'colorblind', label: 'Color Symbols', sub: 'Adds distinct shapes inside pieces' },
  ];

  return (
    <ModalShell title="Settings" onClose={onClose}>
      <div className="csm-setting-theme-block">
        <div className="csm-setting-label">App Theme</div>
        <div className="csm-theme-mini-row">
          {THEME_DEFS.map((t) => {
            const active = save.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`csm-theme-mini-btn ${active ? 'active' : ''}`}
                onClick={() => onSelectTheme(t.id)}
              >
                <span
                  className="csm-theme-mini-swatch"
                  style={{
                    background: `linear-gradient(155deg, ${t.previewTop}, ${t.previewBottom})`,
                  }}
                />
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="csm-settings-list">
        {rows.map((row) => {
          const on = save.settings[row.key];
          return (
            <button
              key={row.key}
              type="button"
              className="csm-setting-row"
              onClick={() => onToggle(row.key)}
              role="switch"
              aria-checked={on}
            >
              <div className="csm-setting-text">
                <span className="csm-setting-label">{row.label}</span>
                <span className="csm-setting-sub">{row.sub}</span>
              </div>
              <span className={`csm-toggle ${on ? 'on' : ''}`}>
                <span className="csm-toggle-knob" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="csm-settings-footer">
        <a
          href={PRIVACY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="csm-link-btn"
        >
          Privacy Policy
        </a>

        {!confirmReset ? (
          <button
            type="button"
            className="csm-btn csm-btn-danger-ghost"
            onClick={() => setConfirmReset(true)}
          >
            Reset Progress
          </button>
        ) : (
          <div className="csm-confirm-reset">
            <span>Clear all levels, stars, and skins?</span>
            <div className="csm-confirm-actions">
              <button
                type="button"
                className="csm-btn csm-btn-ghost"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="csm-btn csm-btn-danger"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function PurchaseSuccessModal({
  packTitle,
  addedLabel,
  onOk,
}: {
  packTitle?: string;
  addedLabel: string;
  onOk: () => void;
}) {
  return (
    <div
      className="csm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Purchase Successful"
      onClick={onOk}
    >
      <div className="csm-purchase-modal" onClick={(e) => e.stopPropagation()}>
        <div className="csm-purchase-check" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.8L9.6 17.4L19 8"
              stroke="#1f1606"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2 className="csm-purchase-heading">Purchase Successful!</h2>

        <p className="csm-purchase-sub">
          <span>{packTitle ? `${packTitle} · ` : ''}Purchase Successful!</span>
          <strong className="csm-purchase-added">{addedLabel}</strong>
        </p>

        <button
          type="button"
          className="csm-purchase-ok-btn"
          onClick={onOk}
        >
          OK
        </button>
      </div>
    </div>
  );
}

export { COIN_PRICES };
