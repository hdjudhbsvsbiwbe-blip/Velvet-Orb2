import { AD_DEFAULTS } from '../config';

export interface GameBridgeConfig {
  adsEnabled: boolean;
  interstitialEvery: number;
  interstitialMinGapSec: number;
  firstInterstitialLevel: number;
}

export interface GameBridge {
  isNative: boolean;
  showBanner(): void;
  hideBanner(): void;
  showInterstitial(): Promise<void>;
  showRewarded(): Promise<boolean>;
  purchaseProduct?(productId: string): Promise<boolean>;
  exitApp(): void;
  config: GameBridgeConfig;
}

declare global {
  interface Window {
    GameBridge?: GameBridge;
  }
}

export function createAdFreeBridge(): GameBridge {
  return {
    isNative: false,
    config: { ...AD_DEFAULTS, adsEnabled: false },
    showBanner() {},
    hideBanner() {},
    async showInterstitial() {},
    async showRewarded() {
      return false;
    },
    async purchaseProduct(_productId: string) {
      return true;
    },
    exitApp() {},
  };
}

export function initGameBridge(): () => void {
  if (!window.GameBridge) {
    window.GameBridge = createAdFreeBridge();
  }
  document.documentElement.style.setProperty('--ad-h', '0px');
  return () => {};
}

export async function requestStorePurchase(productId: string): Promise<boolean> {
  const bridge = window.GameBridge;
  if (!bridge) return true;
  try {
    if (typeof bridge.purchaseProduct === 'function') {
      return await bridge.purchaseProduct(productId);
    }
    return !bridge.isNative;
  } catch {
    return false;
  }
}
