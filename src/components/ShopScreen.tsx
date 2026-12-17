import { useState } from 'react';
import {
  getSkinsForMode,
  MODE_DEFS,
  ModeId,
  TUBE_SKILLS,
  TubeSkillDef,
} from '../config';
import { SaveData } from '../game/save';
import {
  BackIcon,
  CoinIcon,
  LockIcon,
  ModePreviewSvg,
  SparkleSkillIcon,
} from './Icons';

export interface ShopScreenProps {
  save: SaveData;
  initialMode: ModeId;
  onBack: () => void;
  onSelectSkin: (mode: ModeId, skinId: string) => void;
  onBuySkin: (skinId: string, mode: ModeId, price: number) => void;
  onBuySkill: (skill: TubeSkillDef) => void;
  onOpenCoinStore: () => void;
}

export function ShopScreen({
  save,
  initialMode,
  onBack,
  onSelectSkin,
  onBuySkin,
  onBuySkill,
  onOpenCoinStore,
}: ShopScreenProps) {
  const [section, setSection] = useState<'styles' | 'skills'>('styles');
  const [modeTab, setModeTab] = useState<ModeId>(initialMode);
  const skins = getSkinsForMode(modeTab);

  return (
    <main className="csm-shop-page">
      <header className="csm-store-header">
        <button
          type="button"
          className="csm-shop-back"
          onClick={onBack}
          aria-label="Back"
        >
          <BackIcon size={24} />
        </button>

        <h1 className="csm-shop-title">TUBE SHOP</h1>

        <button
          type="button"
          className="csm-shop-balance"
          onClick={onOpenCoinStore}
          aria-label="Open Coin Store"
        >
          <CoinIcon size={22} />
          <span className="csm-tabular">{save.coins}</span>
        </button>
      </header>

      <div className="csm-shop-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={section === 'styles'}
          className={`csm-shop-tab ${section === 'styles' ? 'active' : ''}`}
          onClick={() => setSection('styles')}
        >
          BOTTLE STYLES
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'skills'}
          className={`csm-shop-tab ${section === 'skills' ? 'active' : ''}`}
          onClick={() => setSection('skills')}
        >
          TUBE SKILLS
        </button>
      </div>

      {section === 'styles' && (
        <div className="csm-shop-mode-row" role="tablist">
          {MODE_DEFS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={modeTab === m.id}
              className={`csm-shop-mode-btn ${modeTab === m.id ? 'active' : ''}`}
              onClick={() => setModeTab(m.id)}
            >
              {m.shortName}
            </button>
          ))}
        </div>
      )}

      <div className="csm-store-scroll">
        {section === 'styles' ? (
          <div className="csm-shop-list">
            {skins.map((s) => {
              const unlocked = save.unlockedSkins.includes(s.id);
              const selected = save.selectedSkin[modeTab] === s.id;
              const canAfford = save.coins >= s.price;
              return (
                <div
                  key={s.id}
                  className={`csm-shop-item ${selected ? 'selected' : ''}`}
                >
                  <div className="csm-shop-preview">
                    <ModePreviewSvg mode={s.mode} skinId={s.id} width={92} height={60} />
                  </div>
                  <div className="csm-shop-info">
                    <div className="csm-shop-name">{s.name}</div>
                    <div className="csm-shop-desc">{s.description}</div>
                  </div>
                  <div>
                    {selected ? (
                      <button type="button" className="csm-btn csm-btn-equipped" disabled>
                        Equipped
                      </button>
                    ) : unlocked ? (
                      <button
                        type="button"
                        className="csm-btn csm-btn-surface"
                        onClick={() => onSelectSkin(modeTab, s.id)}
                      >
                        Equip
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={`csm-btn ${canAfford ? 'csm-btn-gold' : 'csm-btn-muted'}`}
                        onClick={() => onBuySkin(s.id, modeTab, s.price)}
                      >
                        {!canAfford && <LockIcon size={14} />}
                        <CoinIcon size={16} />
                        <span>{s.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="csm-shop-list">
            {TUBE_SKILLS.map((skill) => {
              const owned = save.unlockedSkills.includes(skill.id);
              const canAfford = save.coins >= skill.price;
              return (
                <div
                  key={skill.id}
                  className={`csm-shop-item ${owned ? 'selected' : ''}`}
                >
                  <div className="csm-shop-skill-badge">
                    <SparkleSkillIcon size={30} />
                  </div>
                  <div className="csm-shop-info">
                    <div className="csm-shop-name">{skill.name}</div>
                    <div className="csm-shop-desc">{skill.description}</div>
                  </div>
                  <div>
                    {owned ? (
                      <button type="button" className="csm-btn csm-btn-equipped" disabled>
                        Active
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={`csm-btn ${canAfford ? 'csm-btn-gold' : 'csm-btn-muted'}`}
                        onClick={() => onBuySkill(skill)}
                      >
                        {!canAfford && <LockIcon size={14} />}
                        <CoinIcon size={16} />
                        <span>{skill.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
