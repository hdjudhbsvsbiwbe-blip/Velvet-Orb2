export type ModeId = 'liquid' | 'ball' | 'hex' | 'nut';
export type ThemeId =
  | 'velvet'
  | 'ocean'
  | 'crimson'
  | 'aurora'
  | 'meadow'
  | 'obsidian'
  | 'emerald'
  | 'sugar';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  previewTop: string;
  previewBottom: string;
  accent: string;
}

export interface ItemColor {
  id: number;
  name: string;
  base: string;
  light: string;
  dark: string;
  glow: string;
  symbol:
    | 'diamond'
    | 'ring'
    | 'triangle'
    | 'cross'
    | 'star'
    | 'moon'
    | 'hex'
    | 'drop'
    | 'slash'
    | 'square'
    | 'bolt'
    | 'wave';
}

export interface ModeDef {
  id: ModeId;
  name: string;
  shortName: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  defaultSkin: string;
}

export interface SkinDef {
  id: string;
  mode: ModeId;
  name: string;
  price: number;
  isDefault: boolean;
  vesselPrimary: string;
  vesselRim: string;
  vesselAccent: string;
  bgTint: string;
  description: string;
}

export interface TubeSkillDef {
  id:
    | 'turbo_pour'
    | 'golden_bonus'
    | 'extra_undo_start'
    | 'sparkle_aura'
    | 'tube_mastery'
    | 'alchemist_crown'
    | 'diamond_vault';
  name: string;
  description: string;
  price: number;
}

export interface CoinPackDef {
  id: string;
  title: string;
  coins: number;
  priceLabel: string;
}

export interface PowerPackDef {
  id: string;
  title: string;
  tubes: number;
  priceLabel: string;
}

export interface DifficultyEntry {
  minLevel: number;
  maxLevel: number;
  colors: number;
  empties: number;
  scrambleSteps: number;
}

export const GAME_NAME = 'Velvet Orb: Color Sort';
export const STUDIO_NAME = 'MAYA';
export const DEVELOPER_CREDIT = 'Maya Akter Ritu Devs';
export const PRIVACY_URL = 'https://example.github.io/privacy.html';
export const SAVE_KEY = 'csm_save_v1';
export const LEVELS_PAGE_SIZE = 50;
export const MIN_STARS_TO_ADVANCE = 2;
export const TUBE_CAPACITY = 4;
export const FREE_UNDOS_PER_LEVEL = 5;
export const MAX_EXTRA_TUBES_PER_LEVEL = 2;

export const AD_DEFAULTS = {
  adsEnabled: false,
  interstitialEvery: 999,
  interstitialMinGapSec: 9999,
  firstInterstitialLevel: 999,
};

export const COIN_PRICES = {
  extraUndoPack: 5,
  extraTubeCoins: 80,
  hintCoins: 40,
  undoPackCoins: 50,
  skipLevelCoins: 120,
  winBaseCoins: 30,
  winStarBonus: 15,
};

export const DAILY_REWARDS = [50, 75, 100, 150, 200, 300, 500];
export const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const THEME_DEFS: ThemeDef[] = [
  {
    id: 'velvet',
    name: 'Velvet Royal',
    previewTop: '#6b21a8',
    previewBottom: '#9d174d',
    accent: '#fde047',
  },
  {
    id: 'ocean',
    name: 'Sapphire Breeze',
    previewTop: '#2563eb',
    previewBottom: '#0f172a',
    accent: '#38bdf8',
  },
  {
    id: 'crimson',
    name: 'Ruby Sunset',
    previewTop: '#f43f5e',
    previewBottom: '#7f1d1d',
    accent: '#fbbf24',
  },
  {
    id: 'aurora',
    name: 'Aurora Dusk',
    previewTop: '#7c3aed',
    previewBottom: '#065f46',
    accent: '#6ee7b7',
  },
  {
    id: 'meadow',
    name: 'Sky Meadow',
    previewTop: '#0ea5e9',
    previewBottom: '#2d8a22',
    accent: '#facc15',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Gold',
    previewTop: '#161b26',
    previewBottom: '#090b10',
    accent: '#f0b944',
  },
  {
    id: 'emerald',
    name: 'Emerald Mist',
    previewTop: '#0f766e',
    previewBottom: '#064e3b',
    accent: '#34d399',
  },
  {
    id: 'sugar',
    name: 'Sugar Blossom',
    previewTop: '#f9a8d4',
    previewBottom: '#e9d5ff',
    accent: '#ec4899',
  },
];

/**
 * In-App Purchase Coin Store packs (50 to 5000)
 */
export const COIN_STORE_PACKS: CoinPackDef[] = [
  { id: 'csm_coins_50', title: 'Coin Pouch', coins: 50, priceLabel: '$0.49' },
  { id: 'csm_coins_100', title: 'Ratul Strategy', coins: 100, priceLabel: '$0.99' },
  { id: 'csm_coins_200', title: 'Ritur valobasha', coins: 200, priceLabel: '$1.79' },
  { id: 'csm_coins_300', title: 'Prism Bundle', coins: 300, priceLabel: '$2.49' },
  { id: 'csm_coins_400', title: 'Jade Chest', coins: 400, priceLabel: '$3.29' },
  { id: 'csm_coins_500', title: 'Silver Stash', coins: 500, priceLabel: '$3.99' },
  { id: 'csm_coins_600', title: 'Ruby Supply', coins: 600, priceLabel: '$4.49' },
  { id: 'csm_coins_700', title: 'Azure Reserve', coins: 700, priceLabel: '$4.99' },
  { id: 'csm_coins_800', title: 'Royal Satchel', coins: 800, priceLabel: '$5.49' },
  { id: 'csm_coins_900', title: 'Amber Crate', coins: 900, priceLabel: '$5.99' },
  { id: 'csm_coins_1000', title: 'Golden Vault', coins: 1000, priceLabel: '$6.99' },
  { id: 'csm_coins_1500', title: 'Emerald Hoard', coins: 1500, priceLabel: '$9.99' },
  { id: 'csm_coins_2000', title: 'Diamond Trove', coins: 2000, priceLabel: '$12.99' },
  { id: 'csm_coins_2500', title: 'Dragon Chest', coins: 2500, priceLabel: '$14.99' },
  { id: 'csm_coins_4000', title: 'Imperial Vault', coins: 4000, priceLabel: '$21.99' },
  { id: 'csm_coins_5000', title: 'Grand Treasury', coins: 5000, priceLabel: '$24.99' },
];

/**
 * In-App Purchase Power-Up packs (Extra Tubes only)
 */
export const POWER_STORE_PACKS: PowerPackDef[] = [
  { id: 'csm_pwr_1', title: 'Single Tube', tubes: 1, priceLabel: '$0.49' },
  { id: 'csm_pwr_5', title: 'Starter Tubes', tubes: 5, priceLabel: '$1.49' },
  { id: 'csm_pwr_10', title: 'Sorcerer Tubes', tubes: 10, priceLabel: '$2.49' },
  { id: 'csm_pwr_20', title: 'Master Tubes', tubes: 20, priceLabel: '$4.49' },
  { id: 'csm_pwr_30', title: 'Strike Tubes', tubes: 30, priceLabel: '$6.49' },
  { id: 'csm_pwr_40', title: 'Surge Tubes', tubes: 40, priceLabel: '$7.99' },
  { id: 'csm_pwr_50', title: 'Elite Tubes', tubes: 50, priceLabel: '$9.99' },
  { id: 'csm_pwr_60', title: 'Champion Tubes', tubes: 60, priceLabel: '$11.99' },
];

/**
 * Tube Skills purchasable with Coins in the Shop
 */
export const TUBE_SKILLS: TubeSkillDef[] = [
  {
    id: 'turbo_pour',
    name: 'Turbo Flow',
    description: '40% faster pouring & transfer animations',
    price: 250,
  },
  {
    id: 'extra_undo_start',
    name: 'Time Rewind',
    description: 'Start every level with +3 extra free Undos',
    price: 450,
  },
  {
    id: 'golden_bonus',
    name: 'Midas Touch',
    description: 'Earn +15 bonus coins on every level win',
    price: 700,
  },
  {
    id: 'sparkle_aura',
    name: 'Starlight Aura',
    description: 'Adds glowing aura & golden sheen to vessels',
    price: 950,
  },
  {
    id: 'tube_mastery',
    name: 'Master Reserve',
    description: '+2 extra free Undos & +20 coins per win',
    price: 1400,
  },
  {
    id: 'alchemist_crown',
    name: 'Alchemist Crown',
    description: 'Earn +35 extra bonus coins on every level win',
    price: 2200,
  },
  {
    id: 'diamond_vault',
    name: 'Diamond Fortune',
    description: 'Earn +65 bonus coins per win & radiant aura',
    price: 3500,
  },
];

export const ITEM_COLORS: ItemColor[] = [
  { id: 0, name: 'Crimson', base: '#e63946', light: '#ff7b86', dark: '#8d1320', glow: 'rgba(230,57,70,0.45)', symbol: 'diamond' },
  { id: 1, name: 'Azure', base: '#2589ff', light: '#7ec0ff', dark: '#0f4496', glow: 'rgba(37,137,255,0.45)', symbol: 'drop' },
  { id: 2, name: 'Jade', base: '#18b981', light: '#6cebb8', dark: '#086344', glow: 'rgba(24,185,129,0.45)', symbol: 'triangle' },
  { id: 3, name: 'Amber', base: '#f5a623', light: '#ffdb7d', dark: '#945704', glow: 'rgba(245,166,35,0.48)', symbol: 'star' },
  { id: 4, name: 'Amethyst', base: '#9b5de5', light: '#cfa6ff', dark: '#4f1e8f', glow: 'rgba(155,93,229,0.45)', symbol: 'hex' },
  { id: 5, name: 'Cyan', base: '#00c6d7', light: '#78eff7', dark: '#026270', glow: 'rgba(0,198,215,0.45)', symbol: 'wave' },
  { id: 6, name: 'Coral', base: '#ff6f3c', light: '#ffb191', dark: '#9e300b', glow: 'rgba(255,111,60,0.45)', symbol: 'cross' },
  { id: 7, name: 'Rose', base: '#ec4899', light: '#ff96ca', dark: '#8b1652', glow: 'rgba(236,72,153,0.45)', symbol: 'ring' },
  { id: 8, name: 'Lime', base: '#84cc16', light: '#ccf279', dark: '#446d04', glow: 'rgba(132,204,22,0.45)', symbol: 'bolt' },
  { id: 9, name: 'Ivory', base: '#e2dcd0', light: '#ffffff', dark: '#8d8576', glow: 'rgba(226,220,208,0.40)', symbol: 'moon' },
  { id: 10, name: 'Bronze', base: '#c67d47', light: '#f0b886', dark: '#6d3b15', glow: 'rgba(198,125,71,0.45)', symbol: 'square' },
  { id: 11, name: 'Indigo', base: '#5b6ef5', light: '#a3b0ff', dark: '#25318c', glow: 'rgba(91,110,245,0.45)', symbol: 'slash' },
];

export const MODE_DEFS: ModeDef[] = [
  {
    id: 'liquid',
    name: 'Liquid Sort',
    shortName: 'Liquid',
    tagline: 'Pour glowing elixirs into pure vials',
    accent: '#f0b94b',
    accentSoft: 'rgba(240, 185, 75, 0.16)',
    defaultSkin: 'liquid_crystal',
  },
  {
    id: 'ball',
    name: 'Velvet Orb',
    shortName: 'Velvet',
    tagline: 'Sort luminous velvet orbs with silky arcs',
    accent: '#f472b6',
    accentSoft: 'rgba(244, 114, 182, 0.18)',
    defaultSkin: 'ball_jade',
  },
  {
    id: 'hex',
    name: 'Hex Stack',
    shortName: 'Hex',
    tagline: 'Align forged hex discs on rods',
    accent: '#e87950',
    accentSoft: 'rgba(232, 121, 80, 0.16)',
    defaultSkin: 'hex_brass',
  },
  {
    id: 'nut',
    name: 'Nut & Bolt',
    shortName: 'Bolts',
    tagline: 'Thread steel nuts onto matching shafts',
    accent: '#639dff',
    accentSoft: 'rgba(99, 157, 255, 0.16)',
    defaultSkin: 'nut_steel',
  },
];

export const SKINS: SkinDef[] = [
  {
    id: 'liquid_crystal',
    mode: 'liquid',
    name: 'Crystal Vials',
    price: 0,
    isDefault: true,
    vesselPrimary: '#1a2232',
    vesselRim: '#d9b15f',
    vesselAccent: '#f8d684',
    bgTint: '#111622',
    description: 'Clean tempered lab glass with gold collars',
  },
  {
    id: 'liquid_bamboo',
    mode: 'liquid',
    name: 'Jade Flasks',
    price: 180,
    isDefault: false,
    vesselPrimary: '#132822',
    vesselRim: '#4cd3a0',
    vesselAccent: '#e9c46a',
    bgTint: '#0d1a16',
    description: 'Carved emerald vessels with woven bands',
  },
  {
    id: 'liquid_royal',
    mode: 'liquid',
    name: 'Royal Chalice',
    price: 450,
    isDefault: false,
    vesselPrimary: '#24142d',
    vesselRim: '#ffbe3d',
    vesselAccent: '#fff0a8',
    bgTint: '#160c1f',
    description: 'Crown-rimmed luxury bottles with ruby inlay',
  },
  {
    id: 'liquid_sakura',
    mode: 'liquid',
    name: 'Sakura Rose Vials',
    price: 850,
    isDefault: false,
    vesselPrimary: '#2e1326',
    vesselRim: '#ff74b8',
    vesselAccent: '#ffd1eb',
    bgTint: '#1c0b17',
    description: 'Blush-pink crystal flasks with rose-gold collars',
  },
  {
    id: 'liquid_celestial',
    mode: 'liquid',
    name: 'Celestial Diamond',
    price: 1600,
    isDefault: false,
    vesselPrimary: '#131b36',
    vesselRim: '#7dd3fc',
    vesselAccent: '#fde68a',
    bgTint: '#0b1024',
    description: 'Starlight sapphire vessels forged in gold trim',
  },
  {
    id: 'liquid_phoenix',
    mode: 'liquid',
    name: 'Phoenix Sovereign',
    price: 2800,
    isDefault: false,
    vesselPrimary: '#2c1114',
    vesselRim: '#fb923c',
    vesselAccent: '#fef08a',
    bgTint: '#19080a',
    description: 'Imperial ember vials with molten golden crests',
  },
  {
    id: 'ball_jade',
    mode: 'ball',
    name: 'Crystal Tubes',
    price: 0,
    isDefault: true,
    vesselPrimary: '#17202b',
    vesselRim: '#c5cddb',
    vesselAccent: '#f4cb6a',
    bgTint: '#0e141c',
    description: 'Clear polished cylinders with jewel spheres',
  },
  {
    id: 'ball_shadow',
    mode: 'ball',
    name: 'Shadow Pearls',
    price: 380,
    isDefault: false,
    vesselPrimary: '#1c1518',
    vesselRim: '#e09a43',
    vesselAccent: '#ff6f3c',
    bgTint: '#140f12',
    description: 'Ember-ringed dark pearls with gold sigils',
  },
  {
    id: 'ball_prism',
    mode: 'ball',
    name: 'Prism Columns',
    price: 750,
    isDefault: false,
    vesselPrimary: '#122238',
    vesselRim: '#4be1ff',
    vesselAccent: '#b5f7ff',
    bgTint: '#0b1626',
    description: 'Diamond-cut cyan columns with glowing cores',
  },
  {
    id: 'ball_sakura',
    mode: 'ball',
    name: 'Rose Quartz Tubes',
    price: 1350,
    isDefault: false,
    vesselPrimary: '#2c1425',
    vesselRim: '#f472b6',
    vesselAccent: '#fbcfe8',
    bgTint: '#1b0b16',
    description: 'Polished rose-crystal cylinders with pearl sheen',
  },
  {
    id: 'ball_sovereign',
    mode: 'ball',
    name: 'Imperial Crown Orbs',
    price: 2500,
    isDefault: false,
    vesselPrimary: '#221b0f',
    vesselRim: '#facc15',
    vesselAccent: '#fef9c3',
    bgTint: '#141007',
    description: '24K gold-plated orb columns for masters',
  },
  {
    id: 'hex_brass',
    mode: 'hex',
    name: 'Brass Discs',
    price: 0,
    isDefault: true,
    vesselPrimary: '#222630',
    vesselRim: '#d8a84e',
    vesselAccent: '#ffe29e',
    bgTint: '#11131a',
    description: 'Beveled anodized hex plates on steel rods',
  },
  {
    id: 'hex_obsidian',
    mode: 'hex',
    name: 'Obsidian Seals',
    price: 420,
    isDefault: false,
    vesselPrimary: '#1a1520',
    vesselRim: '#c084fc',
    vesselAccent: '#f5b841',
    bgTint: '#110d17',
    description: 'Lacquered medallions with gold inlay edges',
  },
  {
    id: 'hex_sakura',
    mode: 'hex',
    name: 'Blossom Plates',
    price: 1100,
    isDefault: false,
    vesselPrimary: '#2a1523',
    vesselRim: '#f472b6',
    vesselAccent: '#fde047',
    bgTint: '#180c14',
    description: 'Rose-copper anodized plates on gilded rods',
  },
  {
    id: 'hex_platinum',
    mode: 'hex',
    name: 'Imperial Titanium',
    price: 2200,
    isDefault: false,
    vesselPrimary: '#142029',
    vesselRim: '#94a3b8',
    vesselAccent: '#facc15',
    bgTint: '#0b1218',
    description: 'Diamond-milled titanium pillars with gold crowns',
  },
  {
    id: 'nut_steel',
    mode: 'nut',
    name: 'Steel Bolts',
    price: 0,
    isDefault: true,
    vesselPrimary: '#2c3442',
    vesselRim: '#9fb0c8',
    vesselAccent: '#f4cb6a',
    bgTint: '#0f131b',
    description: 'Brushed chrome shafts with flanged hex nuts',
  },
  {
    id: 'nut_gilded',
    mode: 'nut',
    name: 'Gilded Gears',
    price: 480,
    isDefault: false,
    vesselPrimary: '#36271c',
    vesselRim: '#eab354',
    vesselAccent: '#ffe09b',
    bgTint: '#16100b',
    description: 'Antique bronze shafts with crown gear nuts',
  },
  {
    id: 'nut_copper',
    mode: 'nut',
    name: 'Rose Copper Bolts',
    price: 1250,
    isDefault: false,
    vesselPrimary: '#2f1923',
    vesselRim: '#fb7185',
    vesselAccent: '#fecdd3',
    bgTint: '#1b0d14',
    description: 'Precision rose-copper shafts with jewel washers',
  },
  {
    id: 'nut_titanium',
    mode: 'nut',
    name: 'Crown Platinum',
    price: 2400,
    isDefault: false,
    vesselPrimary: '#181e2c',
    vesselRim: '#e2e8f0',
    vesselAccent: '#fbbf24',
    bgTint: '#0d111a',
    description: 'Platinum-alloy shafts with gilded lock nuts',
  },
];

export const DIFFICULTY_TABLE: DifficultyEntry[] = [
  { minLevel: 1, maxLevel: 1, colors: 3, empties: 2, scrambleSteps: 14 },
  { minLevel: 2, maxLevel: 3, colors: 4, empties: 2, scrambleSteps: 22 },
  { minLevel: 4, maxLevel: 6, colors: 5, empties: 2, scrambleSteps: 30 },
  { minLevel: 7, maxLevel: 10, colors: 6, empties: 2, scrambleSteps: 38 },
  { minLevel: 11, maxLevel: 16, colors: 7, empties: 2, scrambleSteps: 46 },
  { minLevel: 17, maxLevel: 24, colors: 8, empties: 2, scrambleSteps: 54 },
  { minLevel: 25, maxLevel: 34, colors: 9, empties: 2, scrambleSteps: 62 },
  { minLevel: 35, maxLevel: 42, colors: 10, empties: 2, scrambleSteps: 72 },
  { minLevel: 43, maxLevel: Number.POSITIVE_INFINITY, colors: 11, empties: 2, scrambleSteps: 82 },
];

export function getDifficultyForLevel(level: number): DifficultyEntry {
  for (const row of DIFFICULTY_TABLE) {
    if (level >= row.minLevel && level <= row.maxLevel) {
      if (level > 43) {
        return {
          ...row,
          scrambleSteps: Math.min(115, row.scrambleSteps + Math.floor((level - 43) / 5)),
        };
      }
      return row;
    }
  }
  return DIFFICULTY_TABLE[DIFFICULTY_TABLE.length - 1];
}

export function getSkinById(id: string): SkinDef {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}

export function getSkinsForMode(mode: ModeId): SkinDef[] {
  return SKINS.filter((s) => s.mode === mode);
}

export function getModeDef(mode: ModeId): ModeDef {
  return MODE_DEFS.find((m) => m.id === mode) ?? MODE_DEFS[0];
}
