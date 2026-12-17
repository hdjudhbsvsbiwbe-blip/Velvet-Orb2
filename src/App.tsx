import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COIN_PRICES,
  CoinPackDef,
  DAILY_COOLDOWN_MS,
  DAILY_REWARDS,
  FREE_UNDOS_PER_LEVEL,
  getModeDef,
  LEVELS_PAGE_SIZE,
  MAX_EXTRA_TUBES_PER_LEVEL,
  MIN_STARS_TO_ADVANCE,
  MODE_DEFS,
  ModeId,
  PowerPackDef,
  ThemeId,
  TubeSkillDef,
} from './config';
import { initGameBridge, requestStorePurchase } from './ads/bridge';
import { audio } from './game/audio';
import {
  calculateStars,
  cloneTubes,
  findHintMove,
  generateLevel,
  getMaxMovesForTwoStars,
  hasAnyProductiveMove,
  TubesState,
} from './game/puzzle';
import {
  getAllModesTotalStars,
  getDefaultSave,
  getTodayKey,
  loadSave,
  SaveData,
  writeSave,
} from './game/save';
import { GameBoard } from './components/GameBoard';
import {
  AddTubeIcon,
  BackIcon,
  CoinIcon,
  GearIcon,
  GiftBoxIcon,
  GridIcon,
  HintIcon,
  LockIcon,
  PaletteIcon,
  PlayCircleIcon,
  RestartIcon,
  ShopBoutiqueIcon,
  SkipIcon,
  StarIcon,
  StoreCoinsIcon,
  TrophyIcon,
  TubePowerIcon,
  UndoIcon,
} from './components/Icons';
import {
  BoosterChoiceModal,
  DailyRewardModal,
  PurchaseSuccessModal,
  SettingsModal,
  ThemeModal,
  WinModal,
} from './components/Modals';
import { ShopScreen } from './components/ShopScreen';
import { SplashScreen } from './components/SplashScreen';
import { StoreScreen } from './components/StoreScreen';

type Screen = 'home' | 'levels' | 'play' | 'store' | 'shop';
type ActiveModal = 'none' | 'settings' | 'daily' | 'theme' | 'tube_choice';

interface WinState {
  moves: number;
  parMoves: number;
  stars: number;
  coins: number;
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>('home');
  const [storeTab, setStoreTab] = useState<'coins' | 'powers'>('coins');
  const [activeMode, setActiveMode] = useState<ModeId>('ball');
  const [levelsTab, setLevelsTab] = useState<ModeId>('ball');
  const [levelsPage, setLevelsPage] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [purchaseConfirm, setPurchaseConfirm] = useState<{
    packTitle?: string;
    addedLabel: string;
  } | null>(null);

  // Gameplay state
  const [playLevel, setPlayLevel] = useState<number>(1);
  const [tubes, setTubes] = useState<TubesState>([]);
  const [initialTubes, setInitialTubes] = useState<TubesState>([]);
  const [parMoves, setParMoves] = useState<number>(10);
  const [history, setHistory] = useState<TubesState[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [undosLeft, setUndosLeft] = useState<number>(FREE_UNDOS_PER_LEVEL);
  const [extraTubesAdded, setExtraTubesAdded] = useState<number>(0);
  const [hint, setHint] = useState<{ from: number; to: number } | null>(null);
  const [isDeadlocked, setIsDeadlocked] = useState<boolean>(false);
  const [winState, setWinState] = useState<WinState | null>(null);
  const [levelInstance, setLevelInstance] = useState<number>(0);

  // Toast notifications
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      writeSave(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const cleanup = initGameBridge();
    return cleanup;
  }, []);

  useEffect(() => {
    audio.configure({
      sound: save.settings.sound,
      music: save.settings.music,
      haptics: save.settings.haptics,
    });
  }, [save.settings.sound, save.settings.music, save.settings.haptics]);

  const unlockAudio = useCallback(() => {
    audio.unlock();
  }, []);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (showSplash || (screen !== 'home' && activeModal !== 'daily')) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeModal, screen, showSplash]);

  const remainingDailyMs = useMemo(() => {
    if (save.lastDailyClaimAt <= 0) return 0;
    return Math.max(0, save.lastDailyClaimAt + DAILY_COOLDOWN_MS - nowMs);
  }, [nowMs, save.lastDailyClaimAt]);

  const canClaimDaily = useMemo(() => {
    return save.lastDailyClaimAt <= 0 || remainingDailyMs === 0;
  }, [remainingDailyMs, save.lastDailyClaimAt]);

  const totalStars = useMemo(() => getAllModesTotalStars(save), [save]);
  const hasTurboSkill = save.unlockedSkills.includes('turbo_pour');
  const hasAuraSkill =
    save.unlockedSkills.includes('sparkle_aura') ||
    save.unlockedSkills.includes('diamond_vault');
  const hasMidasSkill = save.unlockedSkills.includes('golden_bonus');
  const hasRewindSkill = save.unlockedSkills.includes('extra_undo_start');
  const hasMasterySkill = save.unlockedSkills.includes('tube_mastery');
  const hasAlchemistSkill = save.unlockedSkills.includes('alchemist_crown');
  const hasDiamondSkill = save.unlockedSkills.includes('diamond_vault');

  const startLevel = useCallback(
    (mode: ModeId, level: number) => {
      const safeLvl = Math.max(1, Math.floor(level));
      const gen = generateLevel(mode, safeLvl);
      setActiveMode(mode);
      setPlayLevel(safeLvl);
      setTubes(cloneTubes(gen.tubes));
      setInitialTubes(cloneTubes(gen.tubes));
      setParMoves(gen.parMoves);
      setHistory([]);
      setMoves(0);
      setUndosLeft(
        FREE_UNDOS_PER_LEVEL +
          (hasRewindSkill ? 3 : 0) +
          (hasMasterySkill ? 2 : 0),
      );
      setExtraTubesAdded(0);
      setHint(null);
      setIsDeadlocked(false);
      setWinState(null);
      setActiveModal('none');
      setLevelInstance((n) => n + 1);
      setScreen('play');
    },
    [hasMasterySkill, hasRewindSkill],
  );

  const handleRestartLevel = useCallback(() => {
    unlockAudio();
    audio.playTap();
    setTubes(cloneTubes(initialTubes));
    setHistory([]);
    setMoves(0);
    setHint(null);
    setIsDeadlocked(false);
    setWinState(null);
    setLevelInstance((n) => n + 1);
  }, [initialTubes, unlockAudio]);

  const handleMoveCommit = useCallback(
    (
      nextTubes: TubesState,
      prevTubes: TubesState,
      _movedFrom: number,
      _movedTo: number,
      _completedTube: boolean,
      won: boolean,
    ) => {
      const nextMoves = moves + 1;
      setTubes(nextTubes);
      setHistory((prev) => [...prev.slice(-30), prevTubes]);
      setMoves(nextMoves);
      setHint(null);

      if (won) {
        setIsDeadlocked(false);
        const stars = calculateStars(nextMoves, parMoves);
        const earnedLevelUp = stars >= MIN_STARS_TO_ADVANCE;
        const skillCoinBonus =
          (hasMidasSkill ? 15 : 0) +
          (hasMasterySkill ? 20 : 0) +
          (hasAlchemistSkill ? 35 : 0) +
          (hasDiamondSkill ? 65 : 0);
        const coinsEarned =
          COIN_PRICES.winBaseCoins + stars * COIN_PRICES.winStarBonus + skillCoinBonus;
        audio.playWin();

        updateSave((prev) => {
          const prevBest = prev.stars[activeMode][playLevel] ?? 0;
          const nextCurrent = earnedLevelUp
            ? Math.max(prev.currentLevel[activeMode], playLevel + 1)
            : prev.currentLevel[activeMode];
          return {
            ...prev,
            coins: prev.coins + coinsEarned,
            totalWins: prev.totalWins + 1,
            currentLevel: {
              ...prev.currentLevel,
              [activeMode]: nextCurrent,
            },
            stars: {
              ...prev.stars,
              [activeMode]: {
                ...prev.stars[activeMode],
                [playLevel]: Math.max(prevBest, stars),
              },
            },
          };
        });

        setWinState({
          moves: nextMoves,
          parMoves,
          stars,
          coins: coinsEarned,
        });
      } else {
        setIsDeadlocked(!hasAnyProductiveMove(nextTubes));
      }
    },
    [
      activeMode,
      hasAlchemistSkill,
      hasDiamondSkill,
      hasMasterySkill,
      hasMidasSkill,
      moves,
      parMoves,
      playLevel,
      updateSave,
    ],
  );

  const grantExtraTube = useCallback(() => {
    setTubes((prev) => [...prev, []]);
    setInitialTubes((prev) => [...prev, []]);
    setExtraTubesAdded((c) => c + 1);
    setIsDeadlocked(false);
    setHint(null);
    setActiveModal('none');
    audio.playTubeComplete();
    showToast('+1 Empty tube added!');
  }, [showToast]);

  const handleUndo = useCallback(() => {
    unlockAudio();
    if (winState) return;

    if (undosLeft === 0) {
      if (save.coins < COIN_PRICES.undoPackCoins) {
        audio.playInvalid();
        showToast(`Need ${COIN_PRICES.undoPackCoins} Coins for +5 Undos`);
        return;
      }
      updateSave((prev) => ({
        ...prev,
        coins: prev.coins - COIN_PRICES.undoPackCoins,
      }));
      setUndosLeft(COIN_PRICES.extraUndoPack);
      audio.playCoin();
      showToast(`+${COIN_PRICES.extraUndoPack} Undos unlocked!`);
      return;
    }

    if (history.length === 0) {
      audio.playInvalid();
      showToast('No moves to undo');
      return;
    }

    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setTubes(cloneTubes(prev));
    setMoves((m) => Math.max(0, m - 1));
    setUndosLeft((u) => u - 1);
    setHint(null);
    setIsDeadlocked(false);
    audio.playTap();
  }, [history, save.coins, showToast, undosLeft, unlockAudio, updateSave, winState]);

  const handleHint = useCallback(() => {
    if (winState) return;
    unlockAudio();

    if (save.coins < COIN_PRICES.hintCoins) {
      audio.playInvalid();
      showToast(`Need ${COIN_PRICES.hintCoins} Coins for Hint`);
      return;
    }

    const move = findHintMove(tubes);
    if (move) {
      updateSave((prev) => ({
        ...prev,
        coins: prev.coins - COIN_PRICES.hintCoins,
      }));
      setHint(move);
      audio.playTap();
      showToast('Follow the golden arrow');
    } else {
      showToast('Try Undo or +1 Tube!');
    }
  }, [save.coins, showToast, tubes, unlockAudio, updateSave, winState]);

  const handleAddTubePress = useCallback(() => {
    unlockAudio();
    if (winState) return;
    if (extraTubesAdded >= MAX_EXTRA_TUBES_PER_LEVEL) {
      showToast('Max extra tubes reached');
      return;
    }
    audio.playTap();
    setActiveModal('tube_choice');
  }, [extraTubesAdded, showToast, unlockAudio, winState]);

  const handleUseTubePower = useCallback(() => {
    if (save.powerTubes <= 0) return;
    updateSave((prev) => ({
      ...prev,
      powerTubes: Math.max(0, prev.powerTubes - 1),
    }));
    grantExtraTube();
  }, [grantExtraTube, save.powerTubes, updateSave]);

  const handleBuyTubeWithCoins = useCallback(() => {
    if (save.coins < COIN_PRICES.extraTubeCoins) {
      audio.playInvalid();
      showToast('Not enough coins');
      return;
    }
    updateSave((prev) => ({
      ...prev,
      coins: prev.coins - COIN_PRICES.extraTubeCoins,
    }));
    grantExtraTube();
  }, [grantExtraTube, save.coins, showToast, updateSave]);

  const handleSkipLevel = useCallback(() => {
    if (winState) return;
    unlockAudio();
    if (save.coins < COIN_PRICES.skipLevelCoins) {
      audio.playInvalid();
      showToast(`Need ${COIN_PRICES.skipLevelCoins} Coins to Skip`);
      return;
    }
    const nextLvl = playLevel + 1;
    updateSave((prev) => ({
      ...prev,
      coins: prev.coins - COIN_PRICES.skipLevelCoins,
      currentLevel: {
        ...prev.currentLevel,
        [activeMode]: Math.max(prev.currentLevel[activeMode], nextLvl),
      },
    }));
    audio.playCoin();
    showToast('Level skipped');
    startLevel(activeMode, nextLvl);
  }, [activeMode, playLevel, save.coins, showToast, startLevel, unlockAudio, updateSave, winState]);

  const handleNextAfterWin = useCallback(() => {
    unlockAudio();
    audio.playTap();
    const completedLevel = playLevel;
    setWinState(null);
    startLevel(activeMode, completedLevel + 1);
  }, [activeMode, playLevel, startLevel, unlockAudio]);

  const handleBuyCoinPack = useCallback(
    async (pack: CoinPackDef) => {
      unlockAudio();
      audio.playTap();
      const ok = await requestStorePurchase(pack.id);
      if (ok) {
        updateSave((prev) => ({ ...prev, coins: prev.coins + pack.coins }));
        audio.playCoin();
        setPurchaseConfirm({
          packTitle: pack.title,
          addedLabel: `+${pack.coins} Coins added.`,
        });
      } else {
        showToast('Purchase unavailable');
      }
    },
    [showToast, unlockAudio, updateSave],
  );

  const handleBuyPowerPack = useCallback(
    async (pack: PowerPackDef) => {
      unlockAudio();
      audio.playTap();
      const ok = await requestStorePurchase(pack.id);
      if (ok) {
        updateSave((prev) => ({
          ...prev,
          powerTubes: prev.powerTubes + pack.tubes,
        }));
        audio.playCoin();
        setPurchaseConfirm({
          packTitle: pack.title,
          addedLabel: `+${pack.tubes} Extra ${pack.tubes === 1 ? 'Tube' : 'Tubes'} added.`,
        });
      } else {
        showToast('Purchase unavailable');
      }
    },
    [showToast, unlockAudio, updateSave],
  );

  const handleClaimDaily = useCallback(() => {
    unlockAudio();
    if (!canClaimDaily) return;
    const now = Date.now();
    const today = getTodayKey();
    const withinStreakWindow =
      save.lastDailyClaimAt > 0 && now - save.lastDailyClaimAt <= DAILY_COOLDOWN_MS * 2;
    const nextStreak = withinStreakWindow ? save.dailyStreak + 1 : 1;
    const rewardAmount = DAILY_REWARDS[(nextStreak - 1) % DAILY_REWARDS.length];

    updateSave((prev) => ({
      ...prev,
      coins: prev.coins + rewardAmount,
      dailyStreak: nextStreak,
      lastDailyRewardDate: today,
      lastDailyClaimAt: now,
    }));
    setNowMs(now);
    audio.playCoin();
    showToast(`Daily bonus: +${rewardAmount} coins!`);
  }, [
    canClaimDaily,
    save.dailyStreak,
    save.lastDailyClaimAt,
    showToast,
    unlockAudio,
    updateSave,
  ]);

  const handleSelectSkin = useCallback(
    (mode: ModeId, skinId: string) => {
      unlockAudio();
      audio.playTap();
      updateSave((prev) => ({
        ...prev,
        selectedSkin: { ...prev.selectedSkin, [mode]: skinId },
      }));
    },
    [unlockAudio, updateSave],
  );

  const handleBuySkin = useCallback(
    (skinId: string, mode: ModeId, price: number) => {
      unlockAudio();
      if (save.coins < price) {
        audio.playInvalid();
        showToast('Not enough coins');
        return;
      }
      audio.playCoin();
      updateSave((prev) => ({
        ...prev,
        coins: prev.coins - price,
        unlockedSkins: prev.unlockedSkins.includes(skinId)
          ? prev.unlockedSkins
          : [...prev.unlockedSkins, skinId],
        selectedSkin: { ...prev.selectedSkin, [mode]: skinId },
      }));
      showToast('Bottle style unlocked!');
    },
    [save.coins, showToast, unlockAudio, updateSave],
  );

  const handleBuySkill = useCallback(
    (skill: TubeSkillDef) => {
      unlockAudio();
      if (save.unlockedSkills.includes(skill.id)) return;
      if (save.coins < skill.price) {
        audio.playInvalid();
        showToast('Not enough coins');
        return;
      }
      audio.playCoin();
      updateSave((prev) => ({
        ...prev,
        coins: prev.coins - skill.price,
        unlockedSkills: [...prev.unlockedSkills, skill.id],
      }));
      showToast(`${skill.name} activated!`);
    },
    [save.coins, save.unlockedSkills, showToast, unlockAudio, updateSave],
  );

  const handleSelectTheme = useCallback(
    (theme: ThemeId) => {
      unlockAudio();
      audio.playTap();
      updateSave((prev) => ({ ...prev, theme }));
    },
    [unlockAudio, updateSave],
  );

  const handleToggleSetting = useCallback(
    (key: 'sound' | 'music' | 'haptics' | 'colorblind') => {
      unlockAudio();
      updateSave((prev) => ({
        ...prev,
        settings: { ...prev.settings, [key]: !prev.settings[key] },
      }));
      audio.playTap();
    },
    [unlockAudio, updateSave],
  );

  const handleResetAll = useCallback(() => {
    unlockAudio();
    const fresh = getDefaultSave();
    writeSave(fresh);
    setSave(fresh);
    setActiveModal('none');
    setScreen('home');
    showToast('Progress reset');
  }, [showToast, unlockAudio]);

  const modeDef = getModeDef(activeMode);

  const handleSplashDone = useCallback(() => {
    unlockAudio();
    setShowSplash(false);
  }, [unlockAudio]);

  if (showSplash) {
    return <SplashScreen onDone={handleSplashDone} />;
  }

  return (
    <div
      className={`csm-shell ${screen === 'home' ? 'is-home' : ''}`}
      data-theme={save.theme}
      onPointerDown={unlockAudio}
    >
      {/* ===== HOME SCREEN ===== */}
      {screen === 'home' && (
        <main className="csm-pop-home">
          <div className="csm-home-bg-decor" aria-hidden="true">
            <span className="csm-cloud c1" />
            <span className="csm-cloud c2" />
            <span className="csm-cloud c3" />
          </div>
          <div className="csm-pop-hills" aria-hidden="true" />
          <div className="csm-pop-pedestal" aria-hidden="true" />

          {/* Top Bar: Daily! pill (left) + Coins & Tubes wallets (right) */}
          <header className="csm-pop-topbar">
            <button
              type="button"
              className={`csm-daily-pill ${canClaimDaily ? 'ready' : ''}`}
              onClick={() => {
                audio.playTap();
                setActiveModal('daily');
              }}
              aria-label={canClaimDaily ? 'Daily Bonus Ready to Claim' : 'Daily Bonus'}
            >
              <GiftBoxIcon size={20} />
              <span>Daily!</span>
              {canClaimDaily && <span className="csm-daily-pill-badge">1</span>}
            </button>

            <div className="csm-pop-wallets">
              <button
                type="button"
                className="csm-wallet-pill"
                onClick={() => {
                  audio.playTap();
                  setStoreTab('coins');
                  setScreen('store');
                }}
                aria-label={`Coins ${save.coins}. Open Coin Store`}
              >
                <CoinIcon size={22} />
                <span className="csm-wallet-val csm-tabular">{save.coins}</span>
                <span className="csm-wallet-plus">+</span>
              </button>

              <button
                type="button"
                className="csm-wallet-pill"
                onClick={() => {
                  audio.playTap();
                  setStoreTab('powers');
                  setScreen('store');
                }}
                aria-label={`Extra Tubes ${save.powerTubes}. Open Power Ups Store`}
              >
                <TubePowerIcon size={20} />
                <span className="csm-wallet-val csm-tabular">{save.powerTubes}</span>
                <span className="csm-wallet-plus">+</span>
              </button>
            </div>
          </header>

          {/* Secondary Quick Row: Theme Picker */}
          <div className="csm-pop-quick-row">
            <button
              type="button"
              className="csm-theme-quick-btn"
              onClick={() => {
                audio.playTap();
                setActiveModal('theme');
              }}
              aria-label="Change App Theme"
            >
              <PaletteIcon size={22} />
              <span>Theme</span>
            </button>
          </div>

          {/* Center Hero Title Emblem: Velvet Orb: Color Sort */}
          <section className="csm-pop-hero">
            <div className="csm-pop-hero-logo">
              <svg className="csm-pop-hero-vials" viewBox="0 0 320 100" fill="none" aria-hidden="true">
                {/* Left tilted glass cylinder with velvet orbs */}
                <g transform="translate(22 18) rotate(-16)">
                  <rect x="0" y="6" width="24" height="60" rx="12" fill="#170a24" stroke="#f472b6" strokeWidth="2.5" />
                  <circle cx="12" cy="52" r="8.2" fill="#ec4899" />
                  <circle cx="12" cy="34" r="8.2" fill="#8b5cf6" />
                  <circle cx="9.6" cy="31.5" r="2.6" fill="#ffffff" opacity="0.65" />
                  <rect x="-3" y="2" width="30" height="7" rx="3.5" fill="#fde047" />
                </g>

                {/* Right tilted glass cylinder with velvet orbs */}
                <g transform="translate(272 12) rotate(16)">
                  <rect x="0" y="6" width="24" height="60" rx="12" fill="#170a24" stroke="#a855f7" strokeWidth="2.5" />
                  <circle cx="12" cy="52" r="8.2" fill="#10b981" />
                  <circle cx="12" cy="34" r="8.2" fill="#38bdf8" />
                  <circle cx="9.6" cy="49.5" r="2.6" fill="#ffffff" opacity="0.65" />
                  <rect x="-3" y="2" width="30" height="7" rx="3.5" fill="#f472b6" />
                </g>

                {/* Floating velvet orbs */}
                <circle cx="68" cy="22" r="11" fill="#f43f5e" stroke="#fff1f2" strokeWidth="2" />
                <circle cx="64.5" cy="18.5" r="3" fill="#ffffff" opacity="0.7" />
                <circle cx="252" cy="22" r="10" fill="#fbbf24" stroke="#ffffff" strokeWidth="2" />
                <circle cx="249" cy="19" r="2.8" fill="#ffffff" opacity="0.75" />
              </svg>
              <div className="csm-pop-wordmark">
                <span className="csm-pop-word-top">Velvet Orb</span>
                <span className="csm-pop-word-ribbon">COLOR SORT</span>
              </div>
            </div>
          </section>

          {/* Mode Selector Tabs + Total Stars Badge + Big PLAY Button */}
          <section className="csm-pop-center-actions">
            <div className="csm-pop-score-card">
              <TrophyIcon size={24} />
              <div className="csm-pop-score-text">
                <span className="csm-pop-score-label">TOTAL STARS</span>
                <span className="csm-pop-score-val csm-tabular">{totalStars}</span>
              </div>
            </div>

            <div className="csm-pop-mode-strip" role="tablist" aria-label="Game Modes">
              {MODE_DEFS.map((m) => {
                const active = activeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`csm-pop-mode-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      audio.playTap();
                      setActiveMode(m.id);
                    }}
                  >
                    <span>{m.shortName}</span>
                    <span className="csm-pop-mode-lv csm-tabular">
                      Lv{save.currentLevel[m.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="csm-pop-play-btn"
              onClick={() => {
                audio.playTap();
                startLevel(activeMode, save.currentLevel[activeMode]);
              }}
            >
              <PlayCircleIcon size={30} />
              <span>PLAY · LV {save.currentLevel[activeMode]}</span>
            </button>
          </section>

          {/* 2x2 Glossy Menu Grid (SHOP | STORE / LEVELS | SETTINGS) */}
          <nav className="csm-pop-menu-grid" aria-label="Main Menu">
            <button
              type="button"
              className="csm-pop-tile purple"
              onClick={() => {
                audio.playTap();
                setScreen('shop');
              }}
            >
              <ShopBoutiqueIcon size={30} />
              <span>SHOP</span>
            </button>

            <button
              type="button"
              className="csm-pop-tile pink"
              onClick={() => {
                audio.playTap();
                setStoreTab('coins');
                setScreen('store');
              }}
            >
              <StoreCoinsIcon size={30} />
              <span>STORE</span>
            </button>

            <button
              type="button"
              className="csm-pop-tile sky"
              onClick={() => {
                audio.playTap();
                setLevelsTab(activeMode);
                setLevelsPage(Math.floor((save.currentLevel[activeMode] - 1) / LEVELS_PAGE_SIZE));
                setScreen('levels');
              }}
            >
              <GridIcon size={26} />
              <span>LEVELS</span>
            </button>

            <button
              type="button"
              className="csm-pop-tile teal"
              onClick={() => {
                audio.playTap();
                setActiveModal('settings');
              }}
            >
              <GearIcon size={26} />
              <span>SETTINGS</span>
            </button>
          </nav>
        </main>
      )}

      {/* ===== STORE SCREEN (OFF-WHITE CARDS + PINK PRICE BUTTONS + TUBE-ONLY POWER UPS) ===== */}
      {screen === 'store' && (
        <StoreScreen
          save={save}
          initialTab={storeTab}
          onBack={() => {
            audio.playTap();
            setScreen('home');
          }}
          onBuyCoinPack={handleBuyCoinPack}
          onBuyPowerPack={handleBuyPowerPack}
        />
      )}

      {/* ===== SHOP SCREEN (TUBE BOTTLE STYLES & TUBE SKILLS) ===== */}
      {screen === 'shop' && (
        <ShopScreen
          save={save}
          initialMode={activeMode}
          onBack={() => {
            audio.playTap();
            setScreen('home');
          }}
          onSelectSkin={handleSelectSkin}
          onBuySkin={handleBuySkin}
          onBuySkill={handleBuySkill}
          onOpenCoinStore={() => {
            audio.playTap();
            setStoreTab('coins');
            setScreen('store');
          }}
        />
      )}

      {/* ===== LEVEL SELECT SCREEN ===== */}
      {screen === 'levels' && (
        <main className="csm-screen">
          <header className="csm-subscreen-header">
            <button
              type="button"
              className="csm-icon-btn"
              onClick={() => {
                audio.playTap();
                setScreen('home');
              }}
              aria-label="Back to Home"
            >
              <BackIcon />
            </button>
            <h2 className="csm-subscreen-title">Select Level</h2>
            <div style={{ width: 48 }} />
          </header>

          <div className="csm-levels-wrap">
            <div className="csm-seg-tabs" role="tablist">
              {MODE_DEFS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={levelsTab === m.id}
                  className={`csm-seg-tab ${levelsTab === m.id ? 'active' : ''}`}
                  onClick={() => {
                    audio.playTap();
                    setLevelsTab(m.id);
                    setLevelsPage(Math.floor((save.currentLevel[m.id] - 1) / LEVELS_PAGE_SIZE));
                  }}
                >
                  {m.shortName}
                </button>
              ))}
            </div>

            <div className="csm-levels-pager">
              <button
                type="button"
                className="csm-pager-btn"
                disabled={levelsPage === 0}
                onClick={() => {
                  audio.playTap();
                  setLevelsPage((p) => Math.max(0, p - 1));
                }}
              >
                Prev {LEVELS_PAGE_SIZE}
              </button>
              <span className="csm-pager-label csm-tabular">
                Levels {levelsPage * LEVELS_PAGE_SIZE + 1}–{(levelsPage + 1) * LEVELS_PAGE_SIZE} · ∞
              </span>
              <button
                type="button"
                className="csm-pager-btn"
                onClick={() => {
                  audio.playTap();
                  setLevelsPage((p) => p + 1);
                }}
              >
                Next {LEVELS_PAGE_SIZE}
              </button>
            </div>

            <div className="csm-level-grid">
              {Array.from({ length: LEVELS_PAGE_SIZE }, (_, idx) => {
                const lvl = levelsPage * LEVELS_PAGE_SIZE + idx + 1;
                const unlocked = lvl <= save.currentLevel[levelsTab];
                const isCurrent = lvl === save.currentLevel[levelsTab];
                const stars = save.stars[levelsTab][lvl] ?? 0;
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={`csm-level-tile ${unlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}`}
                    disabled={!unlocked}
                    onClick={() => {
                      audio.playTap();
                      startLevel(levelsTab, lvl);
                    }}
                  >
                    {unlocked ? (
                      <>
                        <span>{lvl}</span>
                        <div className="csm-level-stars">
                          {[1, 2, 3].map((s) => (
                            <StarIcon key={s} size={11} filled={s <= stars} />
                          ))}
                        </div>
                      </>
                    ) : (
                      <LockIcon size={16} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* ===== GAMEPLAY SCREEN ===== */}
      {screen === 'play' && (
        <main className="csm-screen csm-screen-game">
          <header className="csm-game-hud">
            <button
              type="button"
              className="csm-icon-btn"
              onClick={() => {
                audio.playTap();
                setScreen('home');
              }}
              aria-label="Back to Home"
            >
              <BackIcon />
            </button>

            <div className="csm-hud-center">
              <div className="csm-hud-level">
                {modeDef.name} · {playLevel}
              </div>
              <div className="csm-hud-meta">
                Moves {moves} · 2★ ≤ {getMaxMovesForTwoStars(parMoves)} · <CoinIcon size={14} /> {save.coins}
              </div>
            </div>

            <div className="csm-hud-right">
              <button
                type="button"
                className="csm-icon-btn"
                onClick={handleRestartLevel}
                aria-label="Restart level"
              >
                <RestartIcon />
              </button>
              <button
                type="button"
                className="csm-icon-btn"
                onClick={() => {
                  audio.playTap();
                  setActiveModal('settings');
                }}
                aria-label="Settings"
              >
                <GearIcon />
              </button>
            </div>
          </header>

          <section className="csm-board-stage">
            <GameBoard
              mode={activeMode}
              skinId={save.selectedSkin[activeMode]}
              tubes={tubes}
              colorblind={save.settings.colorblind}
              sparkleAura={hasAuraSkill}
              turboPour={hasTurboSkill}
              hint={hint}
              levelKey={`${activeMode}_${playLevel}_${levelInstance}`}
              isWon={Boolean(winState)}
              onMoveCommit={handleMoveCommit}
              onClearHint={() => setHint(null)}
              onFirstInteract={unlockAudio}
            />

            {isDeadlocked && !winState && (
              <div className="csm-deadlock-bar" role="status">
                <span className="csm-deadlock-text">No moves left</span>
                <div className="csm-deadlock-actions">
                  <button
                    type="button"
                    className="csm-btn csm-btn-surface"
                    onClick={handleUndo}
                  >
                    Undo
                  </button>
                  {extraTubesAdded < MAX_EXTRA_TUBES_PER_LEVEL && (
                    <button
                      type="button"
                      className="csm-btn csm-btn-gold"
                      onClick={handleAddTubePress}
                    >
                      <AddTubeIcon size={15} />
                      <span>+Tube</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="csm-btn csm-btn-pink"
                    onClick={handleRestartLevel}
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </section>

          <nav className="csm-booster-dock" aria-label="Boosters">
            <button
              type="button"
              className={`csm-booster-btn ${undosLeft === 0 ? 'is-coin-or-ad' : ''}`}
              onClick={handleUndo}
              disabled={history.length === 0 && undosLeft > 0}
              aria-label={
                undosLeft > 0
                  ? `Undo (${undosLeft} left)`
                  : `Buy +5 Undos for ${COIN_PRICES.undoPackCoins} Coins`
              }
            >
              <span className={`csm-booster-badge ${undosLeft === 0 ? 'gold' : ''}`}>
                {undosLeft > 0 ? undosLeft : `${COIN_PRICES.undoPackCoins}c`}
              </span>
              <UndoIcon size={20} />
              <span className="csm-booster-label">
                {undosLeft > 0 ? 'Undo' : '+5 Undo'}
              </span>
            </button>

            <button
              type="button"
              className="csm-booster-btn is-coin-or-ad"
              onClick={handleHint}
              aria-label={`Get Hint for ${COIN_PRICES.hintCoins} Coins`}
            >
              <span className="csm-booster-badge gold">{COIN_PRICES.hintCoins}c</span>
              <HintIcon size={20} />
              <span className="csm-booster-label">Hint</span>
            </button>

            <button
              type="button"
              className="csm-booster-btn is-coin-or-ad"
              onClick={handleAddTubePress}
              disabled={extraTubesAdded >= MAX_EXTRA_TUBES_PER_LEVEL}
              aria-label="Add +1 extra tube using Coins or Power-Up"
            >
              <span className="csm-booster-badge gold">
                {save.powerTubes > 0 ? save.powerTubes : `${COIN_PRICES.extraTubeCoins}c`}
              </span>
              <AddTubeIcon size={20} />
              <span className="csm-booster-label">+1 Tube</span>
            </button>

            <button
              type="button"
              className="csm-booster-btn is-coin-or-ad"
              onClick={handleSkipLevel}
              aria-label={`Skip level for ${COIN_PRICES.skipLevelCoins} Coins`}
            >
              <span className="csm-booster-badge gold">{COIN_PRICES.skipLevelCoins}c</span>
              <SkipIcon size={20} />
              <span className="csm-booster-label">Skip</span>
            </button>
          </nav>
        </main>
      )}

      {/* ===== MODALS ===== */}
      {winState && (
        <WinModal
          level={playLevel}
          modeName={modeDef.name}
          moves={winState.moves}
          parMoves={winState.parMoves}
          twoStarMaxMoves={getMaxMovesForTwoStars(winState.parMoves)}
          starsEarned={winState.stars}
          coinsEarned={winState.coins}
          canAdvance={
            winState.stars >= MIN_STARS_TO_ADVANCE ||
            save.currentLevel[activeMode] > playLevel
          }
          onNext={handleNextAfterWin}
          onReplay={handleRestartLevel}
          onHome={() => {
            audio.playTap();
            setWinState(null);
            setScreen('home');
          }}
        />
      )}

      {purchaseConfirm && (
        <PurchaseSuccessModal
          packTitle={purchaseConfirm.packTitle}
          addedLabel={purchaseConfirm.addedLabel}
          onOk={() => {
            audio.playTap();
            setPurchaseConfirm(null);
          }}
        />
      )}

      {activeModal === 'tube_choice' && (
        <BoosterChoiceModal
          title="Add +1 Extra Tube"
          description="Unlock an extra empty vessel for this level using your Tube Power-Up or Coins."
          coinCost={COIN_PRICES.extraTubeCoins}
          userCoins={save.coins}
          ownedPowerCount={save.powerTubes}
          onUsePower={handleUseTubePower}
          onBuyWithCoins={handleBuyTubeWithCoins}
          onOpenStore={() => {
            setActiveModal('none');
            setStoreTab('coins');
            setScreen('store');
          }}
          onClose={() => {
            audio.playTap();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'daily' && (
        <DailyRewardModal
          streak={save.dailyStreak}
          canClaim={canClaimDaily}
          remainingMs={remainingDailyMs}
          onClaim={handleClaimDaily}
          onClose={() => {
            audio.playTap();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'theme' && (
        <ThemeModal
          currentTheme={save.theme}
          onSelectTheme={handleSelectTheme}
          onClose={() => {
            audio.playTap();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          save={save}
          onSelectTheme={handleSelectTheme}
          onToggle={handleToggleSetting}
          onResetAll={handleResetAll}
          onClose={() => {
            audio.playTap();
            setActiveModal('none');
          }}
        />
      )}

      {toast && (
        <div className="csm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
