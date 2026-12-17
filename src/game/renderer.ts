import { getSkinById, ITEM_COLORS, ModeId, SkinDef, TUBE_CAPACITY } from '../config';
import { isTubeComplete, TubesState } from './puzzle';

export interface TubeRect {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  bottomY: number;
  topY: number;
  row: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'spark' | 'ring';
}

export interface AmbientMote {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
}

export interface ActiveTransfer {
  from: number;
  to: number;
  color: number;
  count: number;
  progress: number;
  duration: number;
  fromBaseCount: number; // height of source tube BEFORE removing moving items
  toBaseCount: number;   // height of target tube BEFORE adding moving items
  committed: boolean;
}

export interface RendererState {
  mode: ModeId;
  skin: SkinDef;
  tubes: TubesState;
  selectedIndex: number;
  hint: { from: number; to: number } | null;
  colorblind: boolean;
  sparkleAura?: boolean;
  shakeIndex: number;
  shakeTime: number;
  completeFlash: Record<number, number>; // tubeIndex -> remaining timer
  transfer: ActiveTransfer | null;
  bounceIndex: number;
  bounceTime: number;
  sloshPhase: number;
  sloshAmp: Record<number, number>;
  elapsed: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function drawColorSymbol(
  ctx: CanvasRenderingContext2D,
  symbol: string,
  x: number,
  y: number,
  size: number,
  color = 'rgba(255,255,255,0.88)',
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.4, size * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.52;

  ctx.beginPath();
  switch (symbol) {
    case 'diamond':
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'ring':
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'triangle':
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(r * 0.95, r * 0.78);
      ctx.lineTo(-r * 0.95, r * 0.78);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'cross':
      ctx.moveTo(-r * 0.8, 0);
      ctx.lineTo(r * 0.8, 0);
      ctx.moveTo(0, -r * 0.8);
      ctx.lineTo(0, r * 0.8);
      ctx.stroke();
      break;
    case 'star':
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    case 'moon':
      ctx.arc(0, 0, r * 0.82, 0.35 * Math.PI, 1.65 * Math.PI);
      ctx.stroke();
      break;
    case 'hex':
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 - Math.PI / 6;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    case 'drop':
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r, r * 0.1, 0, r * 0.92);
      ctx.quadraticCurveTo(-r, r * 0.1, 0, -r);
      ctx.stroke();
      break;
    case 'slash':
      ctx.moveTo(-r * 0.72, r * 0.72);
      ctx.lineTo(r * 0.72, -r * 0.72);
      ctx.stroke();
      break;
    case 'square':
      ctx.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
      ctx.stroke();
      break;
    case 'bolt':
      ctx.moveTo(r * 0.2, -r);
      ctx.lineTo(-r * 0.45, 0.05 * r);
      ctx.lineTo(r * 0.1, 0.05 * r);
      ctx.lineTo(-r * 0.25, r);
      ctx.stroke();
      break;
    case 'wave':
      ctx.moveTo(-r * 0.9, 0);
      ctx.quadraticCurveTo(-r * 0.45, -r * 0.8, 0, 0);
      ctx.quadraticCurveTo(r * 0.45, r * 0.8, r * 0.9, 0);
      ctx.stroke();
      break;
    default:
      ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

export class GameCanvasRenderer {
  private rects: TubeRect[] = [];
  private particles: Particle[] = [];
  private motes: AmbientMote[] = [];
  private width = 360;
  private height = 560;

  constructor() {
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.2,
        speed: 0.012 + Math.random() * 0.025,
        drift: 0.4 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.3,
      });
    }
  }

  public setSize(width: number, height: number) {
    this.width = Math.max(240, width);
    this.height = Math.max(240, height);
  }

  public getRects(): TubeRect[] {
    return this.rects;
  }

  public hitTestTube(px: number, py: number): number {
    // Add generous padding for forgiving mobile thumb hits
    for (let i = 0; i < this.rects.length; i++) {
      const r = this.rects[i];
      const padX = Math.max(8, (54 - r.w) * 0.5);
      const padTop = 36;
      const padBottom = 18;
      if (
        px >= r.x - padX &&
        px <= r.x + r.w + padX &&
        py >= r.y - padTop &&
        py <= r.y + r.h + padBottom
      ) {
        return i;
      }
    }
    return -1;
  }

  public computeLayout(tubeCount: number): TubeRect[] {
    const W = this.width;
    const H = this.height;

    const sidePad = Math.max(12, Math.min(28, W * 0.045));
    const topPad = Math.max(46, Math.min(72, H * 0.11));
    const bottomPad = Math.max(20, Math.min(38, H * 0.055));
    const availW = W - sidePad * 2;
    const availH = H - topPad - bottomPad;

    const useOneRow = tubeCount <= 5 || (tubeCount <= 6 && W >= 400) || (tubeCount <= 7 && W >= 560);
    const rows = useOneRow ? 1 : 2;
    const row1Count = rows === 1 ? tubeCount : Math.ceil(tubeCount / 2);
    const row2Count = rows === 1 ? 0 : tubeCount - row1Count;
    const maxCols = Math.max(row1Count, row2Count);

    const rowGap = rows === 2 ? Math.max(44, Math.min(68, availH * 0.14)) : 0;
    const maxHPerRow = rows === 1 ? Math.min(availH, 270) : (availH - rowGap) / 2;

    const gapRatio = 0.28;
    const wByWidth = availW / (maxCols + (maxCols - 1) * gapRatio);
    const wByHeight = maxHPerRow / 3.15;
    const tubeW = Math.max(38, Math.min(74, Math.floor(Math.min(wByWidth, wByHeight))));
    const tubeH = Math.max(124, Math.min(Math.floor(maxHPerRow), Math.floor(tubeW * 3.18)));
    const gapX = Math.max(
      8,
      Math.min(
        34,
        maxCols > 1 ? Math.floor((availW - maxCols * tubeW) / (maxCols - 1)) : 0,
      ),
    );

    const totalStackH = rows * tubeH + (rows - 1) * rowGap;
    const startY = topPad + Math.max(0, (availH - totalStackH) / 2);

    const rects: TubeRect[] = [];
    for (let i = 0; i < tubeCount; i++) {
      const row = i < row1Count ? 0 : 1;
      const col = row === 0 ? i : i - row1Count;
      const countInRow = row === 0 ? row1Count : row2Count;
      const rowW = countInRow * tubeW + (countInRow - 1) * gapX;
      const rowStartX = (W - rowW) / 2;
      const x = rowStartX + col * (tubeW + gapX);
      const y = startY + row * (tubeH + rowGap);

      rects.push({
        x,
        y,
        w: tubeW,
        h: tubeH,
        cx: x + tubeW / 2,
        topY: y,
        bottomY: y + tubeH,
        row,
      });
    }

    this.rects = rects;
    return rects;
  }

  public spawnCompleteBurst(tubeIdx: number, colorId: number) {
    const r = this.rects[tubeIdx];
    if (!r) return;
    const col = ITEM_COLORS[colorId % ITEM_COLORS.length];

    // Expanding gold shockwave ring
    this.particles.push({
      x: r.cx,
      y: r.y + r.h * 0.25,
      vx: 0,
      vy: 0,
      size: r.w * 0.35,
      color: '#f7ce68',
      alpha: 0.95,
      life: 0,
      maxLife: 0.55,
      gravity: 0,
      shape: 'ring',
    });

    for (let i = 0; i < 24; i++) {
      const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
      const speed = 70 + Math.random() * 190;
      this.particles.push({
        x: r.cx + (Math.random() - 0.5) * r.w * 0.5,
        y: r.y + 6 + Math.random() * 16,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 60,
        size: 2.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#ffe28c' : i % 3 === 1 ? col.light : col.base,
        alpha: 1,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        gravity: 280,
        shape: i % 2 === 0 ? 'spark' : 'circle',
      });
    }
  }

  public spawnDropSplash(tubeIdx: number, colorId: number, levelIdx: number) {
    const r = this.rects[tubeIdx];
    if (!r) return;
    const col = ITEM_COLORS[colorId % ITEM_COLORS.length];
    const slotH = (r.h * 0.78) / TUBE_CAPACITY;
    const surfaceY = r.bottomY - 12 - Math.max(0.5, levelIdx) * slotH;

    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const speed = 28 + Math.random() * 75;
      this.particles.push({
        x: r.cx + (Math.random() - 0.5) * r.w * 0.28,
        y: surfaceY,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 25,
        size: 2 + Math.random() * 2.5,
        color: col.light,
        alpha: 0.9,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
        gravity: 240,
        shape: 'circle',
      });
    }
  }

  public spawnWinConfetti() {
    const colors = ['#f7ce68', '#ff6b6b', '#4ecdc4', '#ffe66d', '#c084fc', '#f59e0b'];
    for (let i = 0; i < 55; i++) {
      this.particles.push({
        x: this.width * (0.15 + Math.random() * 0.7),
        y: this.height * 0.28 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 280,
        vy: -140 - Math.random() * 200,
        size: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.9,
        gravity: 290,
        shape: i % 2 === 0 ? 'spark' : 'circle',
      });
    }
  }

  public updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const prog = p.life / p.maxLife;
      if (p.shape === 'ring') {
        p.size += dt * 135;
        p.alpha = Math.max(0, 1 - prog);
      } else {
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = Math.max(0, 1 - prog * prog);
      }
    }

    for (const m of this.motes) {
      m.y -= m.speed * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, state: RendererState) {
    const W = this.width;
    const H = this.height;
    const skin = state.skin || getSkinById('liquid_crystal');
    this.computeLayout(state.tubes.length);

    // 1. Atmospheric Obsidian-Gold Backdrop
    const bgGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.25,
      20,
      W * 0.5,
      H * 0.55,
      Math.max(W, H) * 0.85,
    );
    bgGrad.addColorStop(0, this.lightenHex(skin.bgTint, 16));
    bgGrad.addColorStop(0.55, skin.bgTint);
    bgGrad.addColorStop(1, '#07080c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle diagonal dojo light beam
    ctx.save();
    ctx.fillStyle = 'rgba(245, 200, 105, 0.032)';
    ctx.beginPath();
    ctx.moveTo(W * 0.05, 0);
    ctx.lineTo(W * 0.42, 0);
    ctx.lineTo(W * 0.85, H);
    ctx.lineTo(W * 0.48, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle floating embers/dust motes
    for (const m of this.motes) {
      const mx = m.x * W + Math.sin(state.elapsed * m.drift + m.phase) * 14;
      const my = m.y * H;
      ctx.fillStyle = `rgba(246, 204, 110, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft shelf / shadow floor line under each row
    const drawnRows = new Set<number>();
    for (const r of this.rects) {
      if (drawnRows.has(r.row)) continue;
      drawnRows.add(r.row);
      const shelfGrad = ctx.createLinearGradient(0, r.bottomY, 0, r.bottomY + 18);
      shelfGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
      shelfGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shelfGrad;
      ctx.fillRect(W * 0.06, r.bottomY + 1, W * 0.88, 16);

      // Faint gold hairline horizon
      const lineGrad = ctx.createLinearGradient(W * 0.08, 0, W * 0.92, 0);
      lineGrad.addColorStop(0, 'rgba(217,177,95,0)');
      lineGrad.addColorStop(0.5, 'rgba(217,177,95,0.22)');
      lineGrad.addColorStop(1, 'rgba(217,177,95,0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(W * 0.08, r.bottomY + 1, W * 0.84, 1);
    }

    // 2. Render Tubes (skip pouring source temporarily so it renders on top!)
    const pouringSource =
      state.mode === 'liquid' && state.transfer ? state.transfer.from : -1;

    for (let i = 0; i < state.tubes.length; i++) {
      if (i === pouringSource) continue;
      this.drawSingleContainer(ctx, state, i, false);
    }

    // 3. Render active flying/pouring transfer ON TOP
    if (state.transfer) {
      if (state.mode === 'liquid') {
        this.drawLiquidTransfer(ctx, state, state.transfer);
      } else {
        this.drawDiscreteTransfer(ctx, state, state.transfer);
      }
    }

    // 4. Hint Arrow
    if (state.hint && !state.transfer) {
      this.drawHintArrow(ctx, state.hint.from, state.hint.to, state.elapsed);
    }

    // 5. Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'spark') {
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawSingleContainer(
    ctx: CanvasRenderingContext2D,
    state: RendererState,
    idx: number,
    isPouringClone: boolean,
  ) {
    const r = this.rects[idx];
    if (!r) return;
    const tube = state.tubes[idx];
    const isSelected = state.selectedIndex === idx && !state.transfer;
    const isHintSrc = state.hint?.from === idx && !state.transfer;
    const isHintDst = state.hint?.to === idx && !state.transfer;
    const isComplete = isTubeComplete(tube);
    const flashT = state.completeFlash[idx] || 0;

    // Shake offset on invalid move
    let offsetX = 0;
    let offsetY = 0;
    if (state.shakeIndex === idx && state.shakeTime > 0) {
      offsetX = Math.sin(state.shakeTime * 52) * 7 * (state.shakeTime / 0.32);
    }

    // Lift selected tube (liquid mode lifts the vial; discrete modes lift top items)
    if (isSelected && state.mode === 'liquid') {
      offsetY = -16 + Math.sin(state.elapsed * 5) * 2.5;
    }

    // Subtle soft glow underneath completed, selected, or Starlight Aura tube
    if (isSelected || isHintSrc || isHintDst || flashT > 0 || state.sparkleAura) {
      ctx.save();
      const glowColor =
        flashT > 0
          ? `rgba(247, 206, 104, ${Math.min(0.65, flashT * 0.7)})`
          : isSelected
            ? 'rgba(244, 203, 106, 0.36)'
            : isHintSrc
              ? 'rgba(244, 203, 106, 0.28)'
              : isHintDst
                ? 'rgba(84, 224, 174, 0.28)'
                : 'rgba(244, 203, 106, 0.14)';
      const gx = r.cx + offsetX;
      const gy = r.y + r.h * 0.55 + offsetY;
      const grad = ctx.createRadialGradient(gx, gy, r.w * 0.15, gx, gy, r.h * 0.65);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - r.w * 1.4, gy - r.h * 0.8, r.w * 2.8, r.h * 1.6);
      ctx.restore();
    }

    // Ground contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(
      r.cx + offsetX,
      r.bottomY + 3,
      r.w * (isSelected ? 0.44 : 0.54),
      5.5,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(offsetX, offsetY);

    // Mask out top moving items if currently in transfer
    let visibleCount = tube.length;
    if (state.transfer && state.transfer.from === idx && !isPouringClone) {
      if (state.mode !== 'liquid') {
        visibleCount = Math.max(0, tube.length - state.transfer.count);
      }
    }
    if (state.transfer && state.transfer.to === idx && !state.transfer.committed) {
      // Wait for landing commit
      visibleCount = tube.length;
    }

    if (state.mode === 'liquid') {
      this.drawLiquidVial(ctx, r, tube, state, idx, isSelected, isComplete, visibleCount, flashT);
    } else if (state.mode === 'ball') {
      this.drawBallTube(ctx, r, tube, state, idx, isSelected, isComplete, visibleCount, flashT);
    } else if (state.mode === 'hex') {
      this.drawHexRod(ctx, r, tube, state, idx, isSelected, isComplete, visibleCount, flashT);
    } else {
      this.drawNutBolt(ctx, r, tube, state, idx, isSelected, isComplete, visibleCount, flashT);
    }

    // Invalid crimson rim highlight
    if (state.shakeIndex === idx && state.shakeTime > 0) {
      ctx.strokeStyle = `rgba(255, 76, 91, ${Math.min(0.95, state.shakeTime * 3)})`;
      ctx.lineWidth = 3;
      this.roundRectPath(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, r.w * 0.35);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawLiquidVial(
    ctx: CanvasRenderingContext2D,
    r: TubeRect,
    tube: number[],
    state: RendererState,
    idx: number,
    isSelected: boolean,
    isComplete: boolean,
    visibleCount: number,
    flashT: number,
  ) {
    const skin = state.skin;
    const isJade = skin.id === 'liquid_bamboo';
    const isRoyal = skin.id === 'liquid_royal';
    const radius = r.w * 0.44;
    const lipH = Math.max(10, r.w * 0.22);
    const bodyTop = r.y + lipH * 0.6;
    const bodyH = r.h - lipH * 0.6;
    const wallPad = Math.max(3, r.w * 0.065);
    const innerX = r.x + wallPad;
    const innerW = r.w - wallPad * 2;
    const innerBottom = r.bottomY - wallPad;
    const innerTop = bodyTop + 10;
    const usableH = innerBottom - innerTop;
    const slotH = usableH / TUBE_CAPACITY;

    // Determine liquid levels (smooth partial drain/fill during liquid transfer)
    const levels: Array<{ color: number; h: number }> = [];
    for (let i = 0; i < visibleCount; i++) {
      const c = tube[i];
      if (levels.length > 0 && levels[levels.length - 1].color === c) {
        levels[levels.length - 1].h += 1;
      } else {
        levels.push({ color: c, h: 1 });
      }
    }

    // Smooth visual fill amount during pour
    if (state.transfer && state.transfer.from === idx && !state.transfer.committed) {
      const pourProg = Math.max(0, Math.min(1, (state.transfer.progress - 0.25) / 0.55));
      const reduce = state.transfer.count * easeInOutCubic(pourProg);
      if (levels.length > 0) {
        levels[levels.length - 1].h = Math.max(0, levels[levels.length - 1].h - reduce);
        if (levels[levels.length - 1].h <= 0.01) levels.pop();
      }
    }
    let extraPourColor = -1;
    let extraPourH = 0;
    if (state.transfer && state.transfer.to === idx && !state.transfer.committed) {
      const fillProg = Math.max(0, Math.min(1, (state.transfer.progress - 0.30) / 0.52));
      extraPourColor = state.transfer.color;
      extraPourH = state.transfer.count * easeInOutCubic(fillProg);
      if (extraPourH > 0.01) {
        if (levels.length > 0 && levels[levels.length - 1].color === extraPourColor) {
          levels[levels.length - 1].h += extraPourH;
        } else {
          levels.push({ color: extraPourColor, h: extraPourH });
        }
      }
    }

    // Vessel dark translucent background
    ctx.save();
    this.vialPath(ctx, r.x, bodyTop, r.w, bodyH, radius);
    const glassBg = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
    glassBg.addColorStop(0, 'rgba(10, 14, 22, 0.72)');
    glassBg.addColorStop(
      0.5,
      isJade
        ? 'rgba(18, 42, 34, 0.45)'
        : isRoyal
          ? 'rgba(42, 18, 56, 0.48)'
          : 'rgba(28, 38, 56, 0.45)',
    );
    glassBg.addColorStop(1, 'rgba(8, 10, 16, 0.78)');
    ctx.fillStyle = glassBg;
    ctx.fill();
    ctx.clip();

    // Draw liquid bands from bottom up
    let accSlots = 0;
    const sloshAmp = state.sloshAmp[idx] || 0;
    for (let b = 0; b < levels.length; b++) {
      const band = levels[b];
      const isTop = b === levels.length - 1;
      const col = ITEM_COLORS[band.color % ITEM_COLORS.length];
      const yBottom = innerBottom - accSlots * slotH;
      const bandH = band.h * slotH;
      const yTop = yBottom - bandH;

      const grad = ctx.createLinearGradient(innerX, yTop, innerX + innerW, yTop);
      grad.addColorStop(0, col.dark);
      grad.addColorStop(0.32, col.base);
      grad.addColorStop(0.55, col.light);
      grad.addColorStop(0.85, col.base);
      grad.addColorStop(1, col.dark);

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (isTop) {
        const wave = Math.sin(state.sloshPhase + idx * 1.4) * (1.8 + sloshAmp * 5.5);
        ctx.moveTo(innerX - 2, yBottom + 3);
        ctx.lineTo(innerX - 2, yTop + wave);
        ctx.quadraticCurveTo(
          r.cx,
          yTop - wave * 1.2 + 2,
          innerX + innerW + 2,
          yTop - wave * 0.5,
        );
        ctx.lineTo(innerX + innerW + 2, yBottom + 3);
      } else {
        ctx.rect(innerX - 2, yTop - 1, innerW + 4, bandH + 4);
      }
      ctx.closePath();
      ctx.fill();

      // Luminous top meniscus crest
      if (isTop && bandH > 4) {
        const wave = Math.sin(state.sloshPhase + idx * 1.4) * (1.8 + sloshAmp * 5.5);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(r.cx, yTop + wave * 0.15 + 2, innerW * 0.48, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Colorblind symbol inside liquid band
      if (state.colorblind && bandH >= slotH * 0.6) {
        const countInBand = Math.round(band.h);
        for (let s = 0; s < Math.max(1, countInBand); s++) {
          const sy = yBottom - (s + 0.5) * slotH;
          if (sy >= yTop + 4 && sy <= yBottom - 4) {
            drawColorSymbol(ctx, col.symbol, r.cx, sy, Math.min(innerW * 0.36, 15));
          }
        }
      }

      // Subtle rising highlight bubbles inside liquid
      const bx = r.cx + Math.sin(state.elapsed * 1.6 + b * 2.1 + idx) * innerW * 0.25;
      const by = yTop + ((state.elapsed * 18 + b * 19 + idx * 11) % Math.max(12, bandH));
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
      ctx.fill();

      accSlots += band.h;
    }

    // Internal left specular glass streak
    const shineGrad = ctx.createLinearGradient(r.x + 6, 0, r.x + r.w * 0.32, 0);
    shineGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
    shineGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shineGrad;
    ctx.fillRect(r.x + wallPad + 2, bodyTop + 6, Math.max(5, r.w * 0.16), bodyH - 18);

    // Subtle right rim bounce light
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(r.x + r.w - wallPad - 5, bodyTop + 14, 3, bodyH - 28);

    ctx.restore();

    // Decorative woven jade bands for Jade Flasks skin
    if (isJade) {
      ctx.strokeStyle = 'rgba(233,196,106,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + 2, bodyTop + bodyH * 0.26);
      ctx.lineTo(r.x + r.w - 2, bodyTop + bodyH * 0.26);
      ctx.moveTo(r.x + 2, bodyTop + bodyH * 0.68);
      ctx.lineTo(r.x + r.w - 2, bodyTop + bodyH * 0.68);
      ctx.stroke();
    }

    // Royal Chalice filigree diamond & ornate collar
    if (isRoyal) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.55)';
      ctx.lineWidth = 1.6;
      const midY = bodyTop + bodyH * 0.48;
      ctx.beginPath();
      ctx.moveTo(r.cx, midY - 10);
      ctx.lineTo(r.cx + 8, midY);
      ctx.lineTo(r.cx, midY + 10);
      ctx.lineTo(r.cx - 8, midY);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(r.cx, r.y + lipH * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Crisp outer glass border
    this.vialPath(ctx, r.x, bodyTop, r.w, bodyH, radius);
    ctx.strokeStyle =
      isSelected || flashT > 0 || isComplete
        ? '#f5cb6c'
        : isJade
          ? 'rgba(76,211,160,0.62)'
          : isRoyal
            ? 'rgba(255,190,61,0.72)'
            : 'rgba(217,177,95,0.48)';
    ctx.lineWidth = isSelected || isComplete || isRoyal ? 2.4 : 1.7;
    ctx.stroke();

    // Top metallic neck collar / rim
    ctx.save();
    const lipGrad = ctx.createLinearGradient(r.x - 4, 0, r.x + r.w + 4, 0);
    lipGrad.addColorStop(0, this.darkenHex(skin.vesselRim, 28));
    lipGrad.addColorStop(0.45, skin.vesselAccent);
    lipGrad.addColorStop(1, this.darkenHex(skin.vesselRim, 32));
    ctx.fillStyle = lipGrad;
    this.roundRectPath(ctx, r.x - 4, r.y, r.w + 8, lipH, lipH * 0.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Completion cork / golden seal cap
    if (isComplete) {
      ctx.save();
      const capH = 11;
      const capW = r.w * 0.68;
      const capGrad = ctx.createLinearGradient(r.cx - capW / 2, 0, r.cx + capW / 2, 0);
      capGrad.addColorStop(0, '#9e6b1d');
      capGrad.addColorStop(0.5, '#ffe290');
      capGrad.addColorStop(1, '#8c5c12');
      ctx.fillStyle = capGrad;
      this.roundRectPath(ctx, r.cx - capW / 2, r.y - capH + 3, capW, capH, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawLiquidTransfer(
    ctx: CanvasRenderingContext2D,
    state: RendererState,
    tr: ActiveTransfer,
  ) {
    const srcR = this.rects[tr.from];
    const dstR = this.rects[tr.to];
    if (!srcR || !dstR) return;

    const p = tr.progress;
    const col = ITEM_COLORS[tr.color % ITEM_COLORS.length];
    const goingRight = dstR.cx >= srcR.cx;

    // 0..0.28 move to pour position, 0.28..0.80 tilt & pour stream, 0.80..1.0 return
    let curX = srcR.cx;
    let curY = srcR.topY;
    let angle = 0;

    const pourX = dstR.cx + (goingRight ? -dstR.w * 0.68 : dstR.w * 0.68);
    const pourY = dstR.topY - Math.max(42, srcR.w * 0.82);
    const maxTilt = (goingRight ? 1 : -1) * (Math.PI * 0.42);

    if (p < 0.28) {
      const k = easeOutCubic(p / 0.28);
      curX = srcR.cx + (pourX - srcR.cx) * k;
      curY = srcR.topY + (pourY - srcR.topY) * k;
      angle = maxTilt * 0.35 * k;
    } else if (p < 0.8) {
      curX = pourX;
      curY = pourY;
      const tiltK = Math.min(1, (p - 0.28) / 0.14);
      angle = maxTilt * (0.35 + 0.65 * easeOutCubic(tiltK));
    } else {
      const k = easeInOutCubic((p - 0.8) / 0.2);
      curX = pourX + (srcR.cx - pourX) * k;
      curY = pourY + (srcR.topY - pourY) * k;
      angle = maxTilt * (1 - k);
    }

    // Draw pouring stream BEFORE vial lip for seamless attachment
    if (p >= 0.30 && p <= 0.78) {
      const streamAlpha = p < 0.36 ? (p - 0.30) / 0.06 : p > 0.72 ? (0.78 - p) / 0.06 : 1;
      const spoutX = curX + (goingRight ? srcR.w * 0.42 : -srcR.w * 0.42);
      const spoutY = curY + 8;
      const slotH = (dstR.h * 0.78) / TUBE_CAPACITY;
      const fillProg = Math.max(0, Math.min(1, (p - 0.30) / 0.52));
      const targetSurfaceY =
        dstR.bottomY - 10 - (tr.toBaseCount + tr.count * easeInOutCubic(fillProg)) * slotH;

      ctx.save();
      ctx.globalAlpha = streamAlpha;
      const sW = Math.max(5.5, dstR.w * 0.14);
      ctx.strokeStyle = col.base;
      ctx.lineWidth = sW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(dstR.cx, spoutY + 12, dstR.cx, Math.max(spoutY + 20, targetSurfaceY));
      ctx.stroke();

      ctx.strokeStyle = col.light;
      ctx.lineWidth = sW * 0.38;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(dstR.cx, spoutY + 12, dstR.cx, Math.max(spoutY + 20, targetSurfaceY));
      ctx.stroke();

      // Ripple ring at landing point
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      const ripR = 6 + ((p * 26) % 10);
      ctx.beginPath();
      ctx.ellipse(dstR.cx, targetSurfaceY, ripR, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw moving tilted source vial
    ctx.save();
    ctx.translate(curX, curY);
    ctx.rotate(angle);
    ctx.translate(-srcR.cx, -srcR.topY);
    this.drawLiquidVial(
      ctx,
      srcR,
      state.tubes[tr.from],
      state,
      tr.from,
      true,
      false,
      state.tubes[tr.from].length,
      0,
    );
    ctx.restore();
  }

  private drawBallTube(
    ctx: CanvasRenderingContext2D,
    r: TubeRect,
    tube: number[],
    state: RendererState,
    idx: number,
    isSelected: boolean,
    isComplete: boolean,
    visibleCount: number,
    flashT: number,
  ) {
    const skin = state.skin;
    const isShadow = skin.id === 'ball_shadow';
    const isPrism = skin.id === 'ball_prism';
    const wallPad = Math.max(4, r.w * 0.08);
    const ballR = Math.min((r.w - wallPad * 2) * 0.48, (r.h - 22) / (TUBE_CAPACITY * 2.08));
    const slotStep = ballR * 2.04;
    const tubeBottomInner = r.bottomY - 7;

    // Back dark cylinder body
    ctx.save();
    this.vialPath(ctx, r.x, r.y + 8, r.w, r.h - 8, r.w * 0.42);
    const bg = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
    bg.addColorStop(0, 'rgba(8,10,16,0.68)');
    bg.addColorStop(
      0.5,
      isShadow
        ? 'rgba(34,20,26,0.45)'
        : isPrism
          ? 'rgba(18, 44, 68, 0.48)'
          : 'rgba(28,38,52,0.40)',
    );
    bg.addColorStop(1, 'rgba(8,10,16,0.74)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    // Draw balls bottom-to-top
    for (let i = 0; i < visibleCount; i++) {
      const colId = tube[i];
      const isTopSelected = isSelected && i === visibleCount - 1;
      let by = tubeBottomInner - ballR - i * slotStep;
      let bx = r.cx;

      if (isTopSelected) {
        by = r.y - ballR - 4 + Math.sin(state.elapsed * 5.2) * 3.5;
      }

      // Drop bounce squash
      let sx = 1;
      let sy = 1;
      if (state.bounceIndex === idx && i === visibleCount - 1 && state.bounceTime > 0) {
        const b = Math.sin(state.bounceTime * 28) * (state.bounceTime / 0.28) * 0.14;
        sx = 1 + b;
        sy = 1 - b;
      }

      this.drawSingleOrb(ctx, bx, by, ballR, colId, state.colorblind, isShadow, sx, sy);
    }

    // Glass front specular streak
    ctx.save();
    this.vialPath(ctx, r.x, r.y + 8, r.w, r.h - 8, r.w * 0.42);
    ctx.clip();
    const sGrad = ctx.createLinearGradient(r.x + 5, 0, r.x + r.w * 0.35, 0);
    sGrad.addColorStop(0, isPrism ? 'rgba(181,247,255,0.28)' : 'rgba(255,255,255,0.18)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(r.x + 5, r.y + 12, r.w * 0.22, r.h - 22);
    ctx.restore();

    // Outer glass stroke
    this.vialPath(ctx, r.x, r.y + 8, r.w, r.h - 8, r.w * 0.42);
    ctx.strokeStyle =
      isSelected || flashT > 0 || isComplete
        ? '#f5cb6c'
        : isShadow
          ? 'rgba(224,154,67,0.58)'
          : isPrism
            ? 'rgba(75,225,255,0.68)'
            : 'rgba(197,205,219,0.45)';
    ctx.lineWidth = isSelected || isComplete || isPrism ? 2.4 : 1.7;
    ctx.stroke();

    // Metallic rim mouth
    const rimGrad = ctx.createLinearGradient(r.x - 4, 0, r.x + r.w + 4, 0);
    rimGrad.addColorStop(0, this.darkenHex(skin.vesselRim, 30));
    rimGrad.addColorStop(0.5, skin.vesselAccent);
    rimGrad.addColorStop(1, this.darkenHex(skin.vesselRim, 30));
    ctx.fillStyle = rimGrad;
    this.roundRectPath(ctx, r.x - 3, r.y + 3, r.w + 6, 9, 4.5);
    ctx.fill();

    // Complete crown seal
    if (isComplete) {
      ctx.fillStyle = '#f5cb6c';
      ctx.beginPath();
      ctx.arc(r.cx, r.y - 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSingleOrb(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    colorId: number,
    colorblind: boolean,
    isShadowPearl: boolean,
    scaleX = 1,
    scaleY = 1,
  ) {
    const col = ITEM_COLORS[colorId % ITEM_COLORS.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);

    // Shadow aura
    if (isShadowPearl) {
      ctx.fillStyle = col.glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
      ctx.fill();
    }

    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.12, 0, 0, r);
    if (isShadowPearl) {
      grad.addColorStop(0, '#fff4d6');
      grad.addColorStop(0.28, col.light);
      grad.addColorStop(0.68, col.base);
      grad.addColorStop(0.95, '#120d11');
      grad.addColorStop(1, '#09070a');
    } else {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.2, col.light);
      grad.addColorStop(0.68, col.base);
      grad.addColorStop(1, col.dark);
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlight arc
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.34, r * 0.32, r * 0.17, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Engraved sigil ring for Shadow Pearls
    if (isShadowPearl) {
      ctx.strokeStyle = 'rgba(255,215,130,0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.88, r * 0.28, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (colorblind) {
      drawColorSymbol(ctx, col.symbol, 0, 1, r * 0.72, 'rgba(255,255,255,0.92)');
    }
    ctx.restore();
  }

  private drawHexRod(
    ctx: CanvasRenderingContext2D,
    r: TubeRect,
    tube: number[],
    state: RendererState,
    idx: number,
    isSelected: boolean,
    isComplete: boolean,
    visibleCount: number,
    flashT: number,
  ) {
    const skin = state.skin;
    const isObsidian = skin.id === 'hex_obsidian';
    const baseH = 14;
    const rodW = Math.max(9, r.w * 0.18);
    const discW = r.w * 0.96;
    const discH = Math.min(28, (r.h - baseH - 22) / TUBE_CAPACITY);
    const stackBottom = r.bottomY - baseH;

    // Vertical steel/obsidian spindle rod
    const rodGrad = ctx.createLinearGradient(r.cx - rodW / 2, 0, r.cx + rodW / 2, 0);
    rodGrad.addColorStop(0, '#12151c');
    rodGrad.addColorStop(0.42, isObsidian ? '#6b4d91' : '#8d9bb0');
    rodGrad.addColorStop(0.65, isObsidian ? '#f2c86b' : '#dce3ef');
    rodGrad.addColorStop(1, '#181c24');
    ctx.fillStyle = rodGrad;
    this.roundRectPath(ctx, r.cx - rodW / 2, r.y + 8, rodW, r.h - baseH - 6, rodW * 0.5);
    ctx.fill();

    // Top finial cap
    ctx.fillStyle = isComplete || isSelected ? '#f7ce68' : skin.vesselRim;
    ctx.beginPath();
    ctx.arc(r.cx, r.y + 9, rodW * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Heavy pedestal base
    const baseGrad = ctx.createLinearGradient(r.x - 4, 0, r.x + r.w + 4, 0);
    baseGrad.addColorStop(0, '#12141a');
    baseGrad.addColorStop(0.5, isSelected || isComplete ? '#f5cb6c' : skin.vesselRim);
    baseGrad.addColorStop(1, '#12141a');
    ctx.fillStyle = baseGrad;
    this.roundRectPath(ctx, r.x - 4, stackBottom, r.w + 8, baseH, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw hex discs bottom-to-top
    for (let i = 0; i < visibleCount; i++) {
      const colId = tube[i];
      const isTopSelected = isSelected && i === visibleCount - 1;
      let dy = stackBottom - (i + 1) * (discH * 0.96) + discH * 0.05;
      if (isTopSelected) {
        dy = r.y - discH * 0.8 + Math.sin(state.elapsed * 5.2) * 3;
      }
      this.drawSingleHex(ctx, r.cx, dy + discH * 0.5, discW, discH, colId, state.colorblind, isObsidian);
    }

    // Complete/flash aura ring around rod finial
    if (isComplete || flashT > 0) {
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.cx, r.y + 9, rodW * 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawSingleHex(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    colorId: number,
    colorblind: boolean,
    isObsidian: boolean,
  ) {
    const col = ITEM_COLORS[colorId % ITEM_COLORS.length];
    const hw = w * 0.5;
    const hh = h * 0.44;
    const bevel = Math.min(10, w * 0.16);

    ctx.save();
    ctx.translate(cx, cy);

    // Side extruded skirt
    ctx.fillStyle = isObsidian ? this.darkenHex(col.dark, 18) : col.dark;
    ctx.beginPath();
    ctx.moveTo(-hw, 2);
    ctx.lineTo(-hw + bevel, hh + 3);
    ctx.lineTo(hw - bevel, hh + 3);
    ctx.lineTo(hw, 2);
    ctx.lineTo(hw, -2);
    ctx.lineTo(-hw, -2);
    ctx.closePath();
    ctx.fill();

    // Main beveled hex face
    const faceGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    faceGrad.addColorStop(0, col.light);
    faceGrad.addColorStop(0.42, col.base);
    faceGrad.addColorStop(1, col.dark);
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.moveTo(-hw, 0);
    ctx.lineTo(-hw + bevel, -hh);
    ctx.lineTo(hw - bevel, -hh);
    ctx.lineTo(hw, 0);
    ctx.lineTo(hw - bevel, hh);
    ctx.lineTo(-hw + bevel, hh);
    ctx.closePath();
    ctx.fill();

    // Gold inlay stroke for Obsidian Seals
    ctx.strokeStyle = isObsidian ? 'rgba(247,206,104,0.75)' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = isObsidian ? 1.8 : 1.1;
    ctx.stroke();

    // Top edge specular glint
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-hw + bevel, -hh + 1.2);
    ctx.lineTo(hw - bevel, -hh + 1.2);
    ctx.stroke();

    if (colorblind) {
      drawColorSymbol(ctx, col.symbol, 0, 0, Math.min(13, h * 0.56));
    }
    ctx.restore();
  }

  private drawNutBolt(
    ctx: CanvasRenderingContext2D,
    r: TubeRect,
    tube: number[],
    state: RendererState,
    idx: number,
    isSelected: boolean,
    isComplete: boolean,
    visibleCount: number,
    flashT: number,
  ) {
    const skin = state.skin;
    const isGilded = skin.id === 'nut_gilded';
    const baseH = 15;
    const boltW = Math.max(12, r.w * 0.28);
    const nutW = r.w * 0.96;
    const nutH = Math.min(28, (r.h - baseH - 22) / TUBE_CAPACITY);
    const stackBottom = r.bottomY - baseH;

    // Threaded bolt shaft
    const shaftGrad = ctx.createLinearGradient(r.cx - boltW / 2, 0, r.cx + boltW / 2, 0);
    shaftGrad.addColorStop(0, isGilded ? '#3a2410' : '#2c3440');
    shaftGrad.addColorStop(0.38, isGilded ? '#e8bc66' : '#c6d1df');
    shaftGrad.addColorStop(0.65, isGilded ? '#9b6b29' : '#647285');
    shaftGrad.addColorStop(1, '#14181f');
    ctx.fillStyle = shaftGrad;
    this.roundRectPath(ctx, r.cx - boltW / 2, r.y + 8, boltW, r.h - baseH - 6, 4);
    ctx.fill();

    // Diagonal thread ridges
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.cx - boltW / 2, r.y + 12, boltW, r.h - baseH - 12);
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    for (let ty = r.y + 14; ty < stackBottom; ty += 7) {
      ctx.beginPath();
      ctx.moveTo(r.cx - boltW * 0.6, ty + 3);
      ctx.lineTo(r.cx + boltW * 0.6, ty - 1);
      ctx.stroke();
    }
    ctx.restore();

    // Heavy hex bolt head base plate
    const plateGrad = ctx.createLinearGradient(r.x - 4, 0, r.x + r.w + 4, 0);
    plateGrad.addColorStop(0, '#181b22');
    plateGrad.addColorStop(0.5, isSelected || isComplete ? '#f7ce68' : skin.vesselRim);
    plateGrad.addColorStop(1, '#181b22');
    ctx.fillStyle = plateGrad;
    this.roundRectPath(ctx, r.x - 3, stackBottom, r.w + 6, baseH, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw nuts bottom-to-top
    for (let i = 0; i < visibleCount; i++) {
      const colId = tube[i];
      const isTopSelected = isSelected && i === visibleCount - 1;
      let ny = stackBottom - (i + 1) * nutH * 0.96 + 1;
      let spin = 0;
      if (isTopSelected) {
        ny = r.y - nutH * 0.72 + Math.sin(state.elapsed * 5.2) * 3;
        spin = state.elapsed * 2.8;
      }
      this.drawSingleNut(ctx, r.cx, ny + nutH * 0.5, nutW, nutH, colId, state.colorblind, isGilded, spin);
    }

    // Complete lock cap
    if (isComplete || flashT > 0) {
      ctx.fillStyle = '#f7ce68';
      this.roundRectPath(ctx, r.cx - boltW * 0.72, r.y + 1, boltW * 1.44, 10, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private drawSingleNut(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    colorId: number,
    colorblind: boolean,
    isGilded: boolean,
    spinPhase: number,
  ) {
    const col = ITEM_COLORS[colorId % ITEM_COLORS.length];
    const hw = w * 0.5;
    const hh = h * 0.44;
    const shift = Math.sin(spinPhase) * w * 0.14;

    ctx.save();
    ctx.translate(cx, cy);

    // Metallic rim base
    ctx.fillStyle = col.dark;
    this.roundRectPath(ctx, -hw, -hh + 3, w, hh * 2, 5);
    ctx.fill();

    // Main nut body
    const nGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    nGrad.addColorStop(0, col.light);
    nGrad.addColorStop(0.32, col.base);
    nGrad.addColorStop(0.75, col.base);
    nGrad.addColorStop(1, col.dark);
    ctx.fillStyle = nGrad;
    this.roundRectPath(ctx, -hw, -hh, w, hh * 1.92, 5);
    ctx.fill();

    // Facet dividers simulating rotating hex/gear teeth
    const drawFacet = (fx: number) => {
      if (fx < -hw + 3 || fx > hw - 3) return;
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx, -hh + 1);
      ctx.lineTo(fx, hh - 1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx + 1.5, -hh + 1);
      ctx.lineTo(fx + 1.5, hh - 1);
      ctx.stroke();
    };
    const fSpacing = isGilded ? w * 0.2 : w * 0.3;
    drawFacet(-fSpacing + shift);
    drawFacet(shift);
    drawFacet(fSpacing + shift);

    // Inner bolt notch gleam
    ctx.strokeStyle = isGilded ? 'rgba(255,222,140,0.72)' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.4;
    this.roundRectPath(ctx, -hw + 1, -hh + 1, w - 2, hh * 1.92 - 2, 4.5);
    ctx.stroke();

    if (colorblind) {
      drawColorSymbol(ctx, col.symbol, 0, -1, Math.min(13, h * 0.56));
    }
    ctx.restore();
  }

  private drawDiscreteTransfer(
    ctx: CanvasRenderingContext2D,
    state: RendererState,
    tr: ActiveTransfer,
  ) {
    const srcR = this.rects[tr.from];
    const dstR = this.rects[tr.to];
    if (!srcR || !dstR) return;

    const p = tr.progress;
    const midX = (srcR.cx + dstR.cx) / 2;
    const arcTopY = Math.min(srcR.topY, dstR.topY) - Math.max(48, srcR.w * 1.15);

    const isShadow = state.skin.id === 'ball_shadow';
    const isObsidian = state.skin.id === 'hex_obsidian';
    const isGilded = state.skin.id === 'nut_gilded';

    // Draw each item in the moved batch staggered slightly for buttery feel
    for (let k = 0; k < tr.count; k++) {
      const delay = k * 0.09;
      const kp = Math.max(0, Math.min(1, (p - delay) / (1 - delay * 0.6)));

      const wallPad = Math.max(4, srcR.w * 0.08);
      const ballR = Math.min((srcR.w - wallPad * 2) * 0.48, (srcR.h - 22) / (TUBE_CAPACITY * 2.08));
      const discH = Math.min(28, (srcR.h - 36) / TUBE_CAPACITY);
      const srcSlotIdx = Math.max(0, tr.fromBaseCount - 1 - k);
      const dstSlotIdx = tr.toBaseCount + k;

      const srcBottom = state.mode === 'ball' ? srcR.bottomY - 7 - ballR : srcR.bottomY - 14 - discH * 0.5;
      const dstBottom = state.mode === 'ball' ? dstR.bottomY - 7 - ballR : dstR.bottomY - 14 - discH * 0.5;
      const step = state.mode === 'ball' ? ballR * 2.04 : discH * 0.96;

      const startY = srcBottom - srcSlotIdx * step;
      const endY = dstBottom - dstSlotIdx * step;

      let x = srcR.cx;
      let y = startY;
      let spin = 0;

      if (kp < 0.25) {
        const t = easeOutCubic(kp / 0.25);
        y = startY + (arcTopY - startY) * t;
        spin = t * 5;
      } else if (kp < 0.72) {
        const t = easeInOutCubic((kp - 0.25) / 0.47);
        x = srcR.cx + (dstR.cx - srcR.cx) * t;
        y = arcTopY - Math.sin(t * Math.PI) * 26;
        spin = 5 + t * 8;
        // subtle arc peak visual cue using midX
        void midX;
      } else {
        const t = easeOutBack(Math.min(1, (kp - 0.72) / 0.28));
        x = dstR.cx;
        y = arcTopY + (endY - arcTopY) * t;
        spin = 13 + t * 6;
      }

      if (state.mode === 'ball') {
        this.drawSingleOrb(ctx, x, y, ballR, tr.color, state.colorblind, isShadow);
      } else if (state.mode === 'hex') {
        this.drawSingleHex(ctx, x, y, srcR.w * 0.96, discH, tr.color, state.colorblind, isObsidian);
      } else {
        this.drawSingleNut(ctx, x, y, srcR.w * 0.96, discH, tr.color, state.colorblind, isGilded, spin);
      }
    }
  }

  private drawHintArrow(
    ctx: CanvasRenderingContext2D,
    fromIdx: number,
    toIdx: number,
    elapsed: number,
  ) {
    const a = this.rects[fromIdx];
    const b = this.rects[toIdx];
    if (!a || !b) return;

    const pulse = 0.65 + 0.35 * Math.sin(elapsed * 5);
    const sx = a.cx;
    const sy = a.topY - 8;
    const ex = b.cx;
    const ey = b.topY - 12;
    const midX = (sx + ex) / 2;
    const midY = Math.min(sy, ey) - Math.max(36, Math.abs(ex - sx) * 0.22);

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#ffd56b';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -elapsed * 32;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(midX, midY, ex, ey);
    ctx.stroke();

    // Arrowhead
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd56b';
    const angle = Math.atan2(ey - midY, ex - midX);
    ctx.translate(ex, ey);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(-10, -7);
    ctx.lineTo(-10, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private vialPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.closePath();
  }

  private roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }

  private darkenHex(hex: string, amount: number): string {
    const c = hex.replace('#', '');
    if (c.length !== 6) return hex;
    const r = Math.max(0, parseInt(c.slice(0, 2), 16) - amount);
    const g = Math.max(0, parseInt(c.slice(2, 4), 16) - amount);
    const b = Math.max(0, parseInt(c.slice(4, 6), 16) - amount);
    return `rgb(${r},${g},${b})`;
  }

  private lightenHex(hex: string, amount: number): string {
    const c = hex.replace('#', '');
    if (c.length !== 6) return hex;
    const r = Math.min(255, parseInt(c.slice(0, 2), 16) + amount);
    const g = Math.min(255, parseInt(c.slice(2, 4), 16) + amount);
    const b = Math.min(255, parseInt(c.slice(4, 6), 16) + amount);
    return `rgb(${r},${g},${b})`;
  }
}
