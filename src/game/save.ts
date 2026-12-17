import { MODE_DEFS, ModeId, SAVE_KEY, THEME_DEFS, ThemeId } from '../config';

export interface GameSettings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  colorblind: boolean;
}

export interface SaveData {
  playerName: string;
  theme: ThemeId;
  themeV2?: boolean;
  coins: number;
  powerTubes: number;
  currentLevel: Record<ModeId, number>;
  stars: Record<ModeId, Record<number, number>>;
  unlockedSkins: string[];
  unlockedSkills: string[];
  selectedSkin: Record<ModeId, string>;
  settings: GameSettings;
  lastDailyRewardDate: string;
  lastDailyClaimAt: number;
  dailyStreak: number;
  totalWins: number;
}

const DEFAULT_UNLOCKED = MODE_DEFS.map((m) => m.defaultSkin);
const VALID_THEMES = new Set<string>(THEME_DEFS.map((t) => t.id));

export function getDefaultSave(): SaveData {
  return {
    playerName: 'Maya',
    theme: 'velvet',
    themeV2: true,
    coins: 200,
    powerTubes: 2,
    currentLevel: {
      liquid: 1,
      ball: 1,
      hex: 1,
      nut: 1,
    },
    stars: {
      liquid: {},
      ball: {},
      hex: {},
      nut: {},
    },
    unlockedSkins: [...DEFAULT_UNLOCKED],
    unlockedSkills: [],
    selectedSkin: {
      liquid: 'liquid_crystal',
      ball: 'ball_jade',
      hex: 'hex_brass',
      nut: 'nut_steel',
    },
    settings: {
      sound: true,
      music: false,
      haptics: true,
      colorblind: false,
    },
    lastDailyRewardDate: '',
    lastDailyClaimAt: 0,
    dailyStreak: 0,
    totalWins: 0,
  };
}

function clampLevel(val: unknown): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

function sanitizeStars(raw: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const lvl = Math.floor(Number(k));
    const st = Math.floor(Number(v));
    if (Number.isFinite(lvl) && lvl >= 1 && Number.isFinite(st) && st >= 1) {
      out[lvl] = Math.min(3, st);
    }
  }
  return out;
}

export function loadSave(): SaveData {
  const def = getDefaultSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return def;

    const coins = Number(parsed.coins);
    const powerTubes = Number(parsed.powerTubes);

    const unlockedSet = new Set<string>(DEFAULT_UNLOCKED);
    if (Array.isArray(parsed.unlockedSkins)) {
      for (const s of parsed.unlockedSkins) {
        if (typeof s === 'string' && s.length > 0) unlockedSet.add(s);
      }
    }

    const skillsSet = new Set<string>();
    if (Array.isArray(parsed.unlockedSkills)) {
      for (const s of parsed.unlockedSkills) {
        if (typeof s === 'string' && s.length > 0) skillsSet.add(s);
      }
    }

    const curr = parsed.currentLevel ?? {};
    const st = parsed.stars ?? {};
    const sel = parsed.selectedSkin ?? {};
    const set = parsed.settings ?? {};

    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
          ? parsed.playerName.trim().slice(0, 16)
          : def.playerName,
      theme:
        typeof parsed.theme === 'string' && VALID_THEMES.has(parsed.theme)
          ? !parsed.themeV2 && parsed.theme === 'sugar'
            ? 'velvet'
            : (parsed.theme as ThemeId)
          : def.theme,
      themeV2: true,
      coins: Number.isFinite(coins) && coins >= 0 ? Math.floor(coins) : def.coins,
      powerTubes:
        Number.isFinite(powerTubes) && powerTubes >= 0
          ? Math.floor(powerTubes)
          : def.powerTubes,
      currentLevel: {
        liquid: clampLevel(curr.liquid),
        ball: clampLevel(curr.ball),
        hex: clampLevel(curr.hex),
        nut: clampLevel(curr.nut),
      },
      stars: {
        liquid: sanitizeStars(st.liquid),
        ball: sanitizeStars(st.ball),
        hex: sanitizeStars(st.hex),
        nut: sanitizeStars(st.nut),
      },
      unlockedSkins: Array.from(unlockedSet),
      unlockedSkills: Array.from(skillsSet),
      selectedSkin: {
        liquid:
          typeof sel.liquid === 'string' && unlockedSet.has(sel.liquid)
            ? sel.liquid
            : def.selectedSkin.liquid,
        ball:
          typeof sel.ball === 'string' && unlockedSet.has(sel.ball)
            ? sel.ball
            : def.selectedSkin.ball,
        hex:
          typeof sel.hex === 'string' && unlockedSet.has(sel.hex)
            ? sel.hex
            : def.selectedSkin.hex,
        nut:
          typeof sel.nut === 'string' && unlockedSet.has(sel.nut)
            ? sel.nut
            : def.selectedSkin.nut,
      },
      settings: {
        sound: typeof set.sound === 'boolean' ? set.sound : def.settings.sound,
        music: typeof set.music === 'boolean' ? set.music : def.settings.music,
        haptics: typeof set.haptics === 'boolean' ? set.haptics : def.settings.haptics,
        colorblind:
          typeof set.colorblind === 'boolean' ? set.colorblind : def.settings.colorblind,
      },
      lastDailyRewardDate:
        typeof parsed.lastDailyRewardDate === 'string' ? parsed.lastDailyRewardDate : '',
      lastDailyClaimAt:
        Number.isFinite(Number(parsed.lastDailyClaimAt)) && Number(parsed.lastDailyClaimAt) >= 0
          ? Number(parsed.lastDailyClaimAt)
          : parsed.lastDailyRewardDate === getTodayKey()
            ? Date.now()
            : 0,
      dailyStreak:
        Number.isFinite(Number(parsed.dailyStreak)) && Number(parsed.dailyStreak) >= 0
          ? Math.floor(Number(parsed.dailyStreak))
          : 0,
      totalWins:
        Number.isFinite(Number(parsed.totalWins)) && Number(parsed.totalWins) >= 0
          ? Math.floor(Number(parsed.totalWins))
          : 0,
    };
  } catch {
    return def;
  }
}

export function writeSave(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTotalStars(save: SaveData, mode: ModeId): number {
  return Object.values(save.stars[mode] || {}).reduce((acc, v) => acc + v, 0);
}

export function getAllModesTotalStars(save: SaveData): number {
  return (['liquid', 'ball', 'hex', 'nut'] as ModeId[]).reduce(
    (sum, m) => sum + getTotalStars(save, m),
    0,
  );
}
