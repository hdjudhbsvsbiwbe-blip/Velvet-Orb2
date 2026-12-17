import { getSkinById, ModeId } from '../config';

/**
 * Gleaming, multi-layered 3D gold coin icon with inner star glint and specular highlight
 */
export function CoinIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="csmCoinOuter" cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#fff8c9" />
          <stop offset="42%" stopColor="#f8c23a" />
          <stop offset="82%" stopColor="#d9830c" />
          <stop offset="100%" stopColor="#8c4c03" />
        </radialGradient>
        <linearGradient id="csmCoinInner" x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Outer milled rim */}
      <circle cx="16" cy="16.5" r="13.5" fill="#7c3f02" />
      <circle cx="16" cy="15.5" r="13.5" fill="url(#csmCoinOuter)" stroke="#fff2b2" strokeWidth="1.2" />
      {/* Inner recessed coin face */}
      <circle cx="16" cy="15.5" r="9.6" fill="url(#csmCoinInner)" stroke="#9a5605" strokeWidth="1.1" />
      {/* Inner crown / diamond jewel emblem */}
      <path
        d="M16 8.5L18.2 13.1L23 15.5L18.2 17.9L16 22.5L13.8 17.9L9 15.5L13.8 13.1L16 8.5Z"
        fill="#fff8d6"
        stroke="#924e04"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Top glossy crescent */}
      <path
        d="M8.5 10.2C10.5 7.2 14.5 6.2 18.2 7"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Pure Tube Power-Up icon (only Tube, no shield)
 */
export function TubePowerIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="csmTubeLiquid" x1="10" y1="14" x2="22" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff6ec7" />
          <stop offset="55%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
      </defs>
      <rect
        x="9.5"
        y="6"
        width="13"
        height="22"
        rx="6.5"
        fill="#1e1b38"
        stroke="#f9a8d4"
        strokeWidth="2"
      />
      <path d="M11.3 15.5H20.7V21.5A4.7 4.7 0 0 1 11.3 21.5V15.5Z" fill="url(#csmTubeLiquid)" />
      <rect x="7.5" y="4" width="17" height="4.2" rx="2.1" fill="#fde047" stroke="#92400e" strokeWidth="1" />
      <path d="M13 10V22" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      {/* Tiny sparkle */}
      <path d="M25.5 7L26.3 9.2L28.5 10L26.3 10.8L25.5 13L24.7 10.8L22.5 10L24.7 9.2L25.5 7Z" fill="#fde047" />
    </svg>
  );
}

/**
 * Maya Splash Screen Icon Card (matching Qyvanta screenshot style with Jewel "M")
 */
export function MayaSplashEmblem({ size = 112 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mayaCardBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffc2e2" />
          <stop offset="100%" stopColor="#ff9bd2" />
        </linearGradient>
        <linearGradient id="mayaGem" x1="28" y1="26" x2="92" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#6b21a8" />
        </linearGradient>
        <linearGradient id="mayaGemFace" x1="34" y1="30" x2="86" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="50%" stopColor="#db2777" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
      </defs>
      {/* Rounded square pastel badge with crisp white frame */}
      <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#mayaCardBg)" stroke="#ffffff" strokeWidth="4" />
      {/* Stylized Jewel M */}
      <path
        d="M31 86V36C31 32 34 29 38 29H44C47 29 49 30.8 50.5 33.4L60 51L69.5 33.4C71 30.8 73 29 76 29H82C86 29 89 32 89 36V86C89 89.5 86 92 82.5 92H77.5C74 92 71.5 89.5 71.5 86V56L64 69.5C62.2 72.5 57.8 72.5 56 69.5L48.5 56V86C48.5 89.5 46 92 42.5 92H37.5C34 92 31 89.5 31 86Z"
        fill="url(#mayaGem)"
        stroke="#4c1d95"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M36 84V37C36 35 37.5 33.5 39.5 33.5H43C44.8 33.5 46.2 34.5 47.2 36.2L60 59L72.8 36.2C73.8 34.5 75.2 33.5 77 33.5H80.5C82.5 33.5 84 35 84 37V84C84 85.8 82.5 87 80.5 87H78C76.2 87 75 85.8 75 84V48L62.5 70C61.3 72 58.7 72 57.5 70L45 48V84C45 85.8 43.8 87 42 87H39.5C37.5 87 36 85.8 36 84Z"
        fill="url(#mayaGemFace)"
      />
      {/* Corner 4-point golden sparkle */}
      <path
        d="M84 18L87.5 27.5L97 31L87.5 34.5L84 44L80.5 34.5L71 31L80.5 27.5L84 18Z"
        fill="#fef08a"
        stroke="#f59e0b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaletteIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C13.38 21 14.5 19.88 14.5 18.5C14.5 17.85 14.25 17.26 13.84 16.82C13.45 16.4 13.2 15.83 13.2 15.2C13.2 13.82 14.32 12.7 15.7 12.7H17.5C19.43 12.7 21 11.13 21 9.2C21 5.77 16.97 3 12 3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="11" r="1.4" fill="#f43f8e" />
      <circle cx="10.5" cy="7.5" r="1.4" fill="#facc15" />
      <circle cx="15" cy="7.8" r="1.4" fill="#38bdf8" />
    </svg>
  );
}

export function TreasureChestIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="7" y="18" width="34" height="22" rx="4" fill="#8b4513" stroke="#3b1c07" strokeWidth="2" />
      <path d="M7 20C7 12.5 13 9 24 9C35 9 41 12.5 41 20H7Z" fill="#a8551a" stroke="#3b1c07" strokeWidth="2" />
      <rect x="12" y="9.5" width="5" height="30" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
      <rect x="31" y="9.5" width="5" height="30" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
      <rect x="6" y="18" width="36" height="5" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
      <rect x="20" y="17" width="8" height="10" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.4" />
      <circle cx="24" cy="22" r="1.7" fill="#78350f" />
    </svg>
  );
}

export function TrophyIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.4" />
      <path d="M7 6H4C4 9.2 5.4 10.8 7 11M17 6H20C20 9.2 18.6 10.8 17 11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 15V19M8.5 20H15.5" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function PlayCircleIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
      <path d="M9.8 8L16.4 12L9.8 16V8Z" fill="#ffffff" />
    </svg>
  );
}

export function ShopBoutiqueIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="6" y="13" width="20" height="14" rx="2.5" fill="#fef3c7" stroke="#4c1d95" strokeWidth="1.8" />
      <path d="M4 13L7 6H25L28 13H4Z" fill="#ef4444" stroke="#4c1d95" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="10" y="6" width="4" height="7" fill="#ffffff" />
      <rect x="18" y="6" width="4" height="7" fill="#ffffff" />
      <rect x="13" y="18" width="6" height="9" rx="1" fill="#38bdf8" stroke="#4c1d95" strokeWidth="1.4" />
    </svg>
  );
}

export function StoreCoinsIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="6" y="12" width="20" height="15" rx="3" fill="#fff1f5" stroke="#9d174d" strokeWidth="1.6" />
      <path d="M4 12L7 6H25L28 12H4Z" fill="#f43f8e" stroke="#9d174d" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="19.5" r="4.8" fill="#fde047" stroke="#92400e" strokeWidth="1.3" />
    </svg>
  );
}

export function PlayerAvatarIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#db2777" stroke="#fbcfe8" strokeWidth="2" />
      <rect x="10" y="9" width="5" height="14" rx="2.5" fill="#fde047" />
      <rect x="17" y="9" width="5" height="14" rx="2.5" fill="#34d399" />
      <rect x="10" y="15" width="5" height="8" rx="2.5" fill="#38bdf8" />
    </svg>
  );
}

export function StarIcon({ size = 18, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.4L14.95 8.38L21.55 9.34L16.78 13.99L17.9 20.56L12 17.46L6.1 20.56L7.22 13.99L2.45 9.34L9.05 8.38L12 2.4Z"
        fill={filled ? '#f6c54c' : 'rgba(255,255,255,0.12)'}
        stroke={filled ? '#9a6405' : 'rgba(255,255,255,0.22)'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RestartIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 12A7.5 7.5 0 1 0 7.1 6.3L4.5 8.8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 4.2V8.8H9.1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UndoIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 14L4 9L9 4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9H14.5C17.54 9 20 11.46 20 14.5C20 17.54 17.54 20 14.5 20H11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function HintIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9.5 18H14.5M10.5 21H13.5M12 3A6.5 6.5 0 0 0 8 14.6C8.7 15.2 9.2 16 9.3 16.9H14.7C14.8 16 15.3 15.2 16 14.6A6.5 6.5 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AddTubeIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="4" width="8" height="16" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <path d="M18.5 8V14M15.5 11H21.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function SkipIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 6.5L13 12L5 17.5V6.5Z" fill="currentColor" />
      <path d="M13 6.5L21 12L13 17.5V6.5Z" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

export function GearIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M12 2.8L13.7 5.2L16.6 5.1L17.3 7.9L19.8 9.4L19 12.2L20.1 14.9L17.8 16.7L17.3 19.6L14.4 19.9L12 21.6L9.6 19.9L6.7 19.6L6.2 16.7L3.9 14.9L5 12.2L4.2 9.4L6.7 7.9L7.4 5.1L10.3 5.2L12 2.8Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GridIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function LockIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V7.5A4 4 0 0 1 16 7.5V10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function HomeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5L12 4L20 10.5V19A1.5 1.5 0 0 1 18.5 20.5H5.5A1.5 1.5 0 0 1 4 19V10.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M9.5 20.5V14.5H14.5V20.5" stroke="currentColor" strokeWidth="2.1" />
    </svg>
  );
}

export function SparkleSkillIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
        fill="#fbbf24"
        stroke="#fef08a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Crisp inline SVG preview illustration for each Mode & Skin
 */
export function GiftBoxIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 7C9.5 7 8 5.6 8 4.2C8 3.1 9 2.4 10 2.7C11.1 3 11.7 4.5 12 7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 7C14.5 7 16 5.6 16 4.2C16 3.1 15 2.4 14 2.7C12.9 3 12.3 4.5 12 7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="3.5" y="7" width="17" height="4.2" rx="1.4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 11.2V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V11.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 7V21" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function ModePreviewSvg({
  mode,
  skinId,
  width = 88,
  height = 58,
}: {
  mode: ModeId;
  skinId?: string;
  width?: number;
  height?: number;
}) {
  const skin = getSkinById(skinId ?? '');

  if (mode === 'liquid') {
    const rim = skin.vesselRim;
    const fill = skin.vesselPrimary;
    const accent = skin.vesselAccent;
    const isRoyal = skin.id === 'liquid_royal' || skin.id === 'liquid_phoenix';
    return (
      <svg width={width} height={height} viewBox="0 0 96 62" fill="none" aria-hidden="true">
        <rect x="14" y="10" width="18" height="44" rx="9" fill={fill} stroke={rim} strokeWidth="2.1" />
        <path d="M16 32H30V45A7 7 0 0 1 16 45V32Z" fill="#e63946" />
        <rect x="16" y="23" width="14" height="9" fill="#f5a623" />
        <rect x="12" y="8" width="22" height="5" rx="2.5" fill={accent} />
        {isRoyal && <circle cx="23" cy="10.5" r="2" fill="#e63946" />}

        <rect x="39" y="6" width="18" height="48" rx="9" fill={fill} stroke={rim} strokeWidth="2.1" />
        <path d="M41 26H55V45A7 7 0 0 1 41 45V26Z" fill="#2589ff" />
        <rect x="41" y="16" width="14" height="10" fill="#18b981" />
        <rect x="37" y="4" width="22" height="5" rx="2.5" fill={accent} />
        {isRoyal && <circle cx="48" cy="6.5" r="2" fill="#e63946" />}

        <rect x="64" y="12" width="18" height="42" rx="9" fill={fill} stroke={rim} strokeWidth="2.1" />
        <path d="M66 34H80V45A7 7 0 0 1 66 45V34Z" fill="#9b5de5" />
        <rect x="62" y="10" width="22" height="5" rx="2.5" fill={accent} />
      </svg>
    );
  }

  if (mode === 'ball') {
    const rim = skin.vesselRim;
    const fill = skin.vesselPrimary;
    const isShadow = skin.id === 'ball_shadow';
    return (
      <svg width={width} height={height} viewBox="0 0 96 62" fill="none" aria-hidden="true">
        <rect x="15" y="10" width="18" height="44" rx="9" fill={fill} stroke={rim} strokeWidth="2" />
        <circle cx="24" cy="44" r="6.5" fill={isShadow ? '#ff6f3c' : '#18b981'} />
        <circle cx="24" cy="30" r="6.5" fill={isShadow ? '#f5a623' : '#2589ff'} />
        <circle cx="21.8" cy="27.8" r="2" fill="#fff" opacity="0.6" />

        <rect x="39" y="10" width="18" height="44" rx="9" fill={fill} stroke={rim} strokeWidth="2" />
        <circle cx="48" cy="44" r="6.5" fill={isShadow ? '#e63946' : '#9b5de5'} />
        <circle cx="48" cy="30" r="6.5" fill={isShadow ? '#9b5de5' : '#f5a623'} />
        <circle cx="48" cy="14" r="6.5" fill={isShadow ? '#ff6f3c' : '#ec4899'} stroke={skin.vesselAccent} strokeWidth="1" />

        <rect x="63" y="10" width="18" height="44" rx="9" fill={fill} stroke={rim} strokeWidth="2" />
        <circle cx="72" cy="44" r="6.5" fill={isShadow ? '#2589ff' : '#00c6d7'} />
      </svg>
    );
  }

  if (mode === 'hex') {
    const rod = skin.vesselRim;
    const stroke = skin.vesselAccent;
    return (
      <svg width={width} height={height} viewBox="0 0 96 62" fill="none" aria-hidden="true">
        <rect x="21" y="10" width="6" height="40" rx="3" fill={rod} opacity="0.85" />
        <rect x="11" y="48" width="26" height="7" rx="3" fill={rod} />
        <polygon points="12,42 16,37 32,37 36,42 32,47 16,47" fill="#e63946" stroke={stroke} strokeWidth="1.2" />
        <polygon points="12,31 16,26 32,26 36,31 32,36 16,36" fill="#f5a623" stroke={stroke} strokeWidth="1.2" />

        <rect x="45" y="10" width="6" height="40" rx="3" fill={rod} opacity="0.85" />
        <rect x="35" y="48" width="26" height="7" rx="3" fill={rod} />
        <polygon points="36,42 40,37 56,37 60,42 56,47 40,47" fill="#18b981" stroke={stroke} strokeWidth="1.2" />
        <polygon points="36,31 40,26 56,26 60,31 56,36 40,36" fill="#2589ff" stroke={stroke} strokeWidth="1.2" />
        <polygon points="36,20 40,15 56,15 60,20 56,25 40,25" fill="#e63946" stroke={stroke} strokeWidth="1.2" />

        <rect x="69" y="10" width="6" height="40" rx="3" fill={rod} opacity="0.85" />
        <rect x="59" y="48" width="26" height="7" rx="3" fill={rod} />
        <polygon points="60,42 64,37 80,37 84,42 80,47 64,47" fill="#9b5de5" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }

  const shaft = skin.vesselRim;
  const baseAccent = skin.vesselAccent;
  return (
    <svg width={width} height={height} viewBox="0 0 96 62" fill="none" aria-hidden="true">
      <rect x="20" y="9" width="8" height="40" rx="2" fill={shaft} />
      <rect x="11" y="48" width="26" height="7" rx="2.5" fill={baseAccent} />
      <rect x="12" y="38" width="24" height="9" rx="2.5" fill="#2589ff" stroke="#ffffff44" />
      <rect x="12" y="28" width="24" height="9" rx="2.5" fill="#f5a623" stroke="#ffffff44" />

      <rect x="44" y="9" width="8" height="40" rx="2" fill={shaft} />
      <rect x="35" y="48" width="26" height="7" rx="2.5" fill={baseAccent} />
      <rect x="36" y="38" width="24" height="9" rx="2.5" fill="#18b981" stroke="#ffffff44" />
      <rect x="36" y="28" width="24" height="9" rx="2.5" fill="#e63946" stroke="#ffffff44" />
      <rect x="36" y="13" width="24" height="9" rx="2.5" fill="#2589ff" stroke="#ffffff77" />

      <rect x="68" y="9" width="8" height="40" rx="2" fill={shaft} />
      <rect x="59" y="48" width="26" height="7" rx="2.5" fill={baseAccent} />
      <rect x="60" y="38" width="24" height="9" rx="2.5" fill="#ec4899" stroke="#ffffff44" />
    </svg>
  );
}
