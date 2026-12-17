import { useState } from 'react';
import {
  COIN_STORE_PACKS,
  CoinPackDef,
  POWER_STORE_PACKS,
  PowerPackDef,
} from '../config';
import { SaveData } from '../game/save';
import { BackIcon, CoinIcon, TubePowerIcon } from './Icons';

export interface StoreScreenProps {
  save: SaveData;
  initialTab: 'coins' | 'powers';
  onBack: () => void;
  onBuyCoinPack: (pack: CoinPackDef) => void;
  onBuyPowerPack: (pack: PowerPackDef) => void;
}

export function StoreScreen({
  save,
  initialTab,
  onBack,
  onBuyCoinPack,
  onBuyPowerPack,
}: StoreScreenProps) {
  const [tab, setTab] = useState<'coins' | 'powers'>(initialTab);

  return (
    <main className="csm-store-page">
      <header className="csm-store-header">
        <button
          type="button"
          className="csm-store-back"
          onClick={onBack}
          aria-label="Back"
        >
          <BackIcon size={24} />
        </button>

        <h1 className="csm-store-title">STORE</h1>

        <div className="csm-store-balance">
          {tab === 'coins' ? (
            <>
              <CoinIcon size={22} />
              <span className="csm-tabular">{save.coins}</span>
            </>
          ) : (
            <>
              <TubePowerIcon size={22} />
              <span className="csm-tabular">{save.powerTubes}</span>
            </>
          )}
        </div>
      </header>

      <div className="csm-store-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'coins'}
          className={`csm-store-tab ${tab === 'coins' ? 'active' : ''}`}
          onClick={() => setTab('coins')}
        >
          COINS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'powers'}
          className={`csm-store-tab ${tab === 'powers' ? 'active' : ''}`}
          onClick={() => setTab('powers')}
        >
          POWER UPS
        </button>
      </div>

      <div className="csm-store-scroll">
        {tab === 'coins' ? (
          <div className="csm-store-grid">
            {COIN_STORE_PACKS.map((pack) => (
              <div key={pack.id} className="csm-store-card">
                <div className="csm-store-card-icon">
                  <CoinIcon size={42} />
                </div>
                <div className="csm-store-card-name">{pack.title}</div>
                <div className="csm-store-card-amount csm-tabular">
                  {pack.coins} Coins
                </div>
                <button
                  type="button"
                  className="csm-store-price-btn"
                  onClick={() => onBuyCoinPack(pack)}
                >
                  {pack.priceLabel}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="csm-store-grid">
            {POWER_STORE_PACKS.map((pack) => (
              <div key={pack.id} className="csm-store-card">
                <div className="csm-store-card-icon">
                  <TubePowerIcon size={40} />
                </div>
                <div className="csm-store-card-name">{pack.title}</div>
                <div className="csm-store-card-power">
                  +{pack.tubes} Extra {pack.tubes === 1 ? 'Tube' : 'Tubes'}
                </div>
                <button
                  type="button"
                  className="csm-store-price-btn"
                  onClick={() => onBuyPowerPack(pack)}
                >
                  {pack.priceLabel}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
