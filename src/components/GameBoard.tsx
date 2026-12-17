import { useEffect, useRef } from 'react';
import { getSkinById, ModeId } from '../config';
import {
  applyMove,
  canMove,
  getMoveCount,
  isLevelWon,
  isTubeComplete,
  TubesState,
} from '../game/puzzle';
import { audio } from '../game/audio';
import { ActiveTransfer, GameCanvasRenderer, RendererState } from '../game/renderer';

export interface GameBoardProps {
  mode: ModeId;
  skinId: string;
  tubes: TubesState;
  colorblind: boolean;
  sparkleAura?: boolean;
  turboPour?: boolean;
  hint: { from: number; to: number } | null;
  levelKey: string;
  isWon: boolean;
  onMoveCommit: (nextTubes: TubesState, prevTubes: TubesState, movedFrom: number, movedTo: number, completedTube: boolean, won: boolean) => void;
  onClearHint: () => void;
  onFirstInteract?: () => void;
}

export function GameBoard({
  mode,
  skinId,
  tubes,
  colorblind,
  sparkleAura = false,
  turboPour = false,
  hint,
  levelKey,
  isWon,
  onMoveCommit,
  onClearHint,
  onFirstInteract,
}: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GameCanvasRenderer>(new GameCanvasRenderer());
  const stateRef = useRef<RendererState>({
    mode,
    skin: getSkinById(skinId),
    tubes,
    selectedIndex: -1,
    hint,
    colorblind,
    sparkleAura,
    shakeIndex: -1,
    shakeTime: 0,
    completeFlash: {},
    transfer: null,
    bounceIndex: -1,
    bounceTime: 0,
    sloshPhase: 0,
    sloshAmp: {},
    elapsed: 0,
  });

  const callbacksRef = useRef({ onMoveCommit, onClearHint, onFirstInteract, turboPour });
  callbacksRef.current = { onMoveCommit, onClearHint, onFirstInteract, turboPour };

  // Sync external props smoothly into live canvas ref
  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.skin = getSkinById(skinId);
    stateRef.current.colorblind = colorblind;
    stateRef.current.sparkleAura = sparkleAura;
  }, [mode, skinId, colorblind, sparkleAura]);

  useEffect(() => {
    stateRef.current.hint = hint;
  }, [hint]);

  useEffect(() => {
    stateRef.current.tubes = tubes;
    // If undo/restart/add-tube happened externally, cancel mid-flight animation cleanly
    if (!stateRef.current.transfer) {
      stateRef.current.selectedIndex = -1;
    }
  }, [tubes]);

  useEffect(() => {
    // Full reset on new level
    stateRef.current.selectedIndex = -1;
    stateRef.current.transfer = null;
    stateRef.current.shakeIndex = -1;
    stateRef.current.shakeTime = 0;
    stateRef.current.completeFlash = {};
    stateRef.current.sloshAmp = {};
  }, [levelKey]);

  useEffect(() => {
    if (isWon) {
      rendererRef.current.spawnWinConfetti();
    }
  }, [isWon]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rendererRef.current.setSize(rect.width, rect.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const st = stateRef.current;
      st.elapsed += dt;
      st.sloshPhase += dt * 4.2;

      // Decay slosh waves
      for (const key of Object.keys(st.sloshAmp)) {
        const idx = Number(key);
        st.sloshAmp[idx] = Math.max(0, st.sloshAmp[idx] - dt * 1.45);
        if (st.sloshAmp[idx] <= 0.001) delete st.sloshAmp[idx];
      }

      if (st.shakeTime > 0) {
        st.shakeTime = Math.max(0, st.shakeTime - dt);
        if (st.shakeTime === 0) st.shakeIndex = -1;
      }

      if (st.bounceTime > 0) {
        st.bounceTime = Math.max(0, st.bounceTime - dt);
        if (st.bounceTime === 0) st.bounceIndex = -1;
      }

      for (const key of Object.keys(st.completeFlash)) {
        const idx = Number(key);
        st.completeFlash[idx] = Math.max(0, st.completeFlash[idx] - dt);
        if (st.completeFlash[idx] === 0) delete st.completeFlash[idx];
      }

      // Advance active move animation
      if (st.transfer) {
        const tr = st.transfer;
        tr.progress += dt / tr.duration;

        if (tr.progress >= 1 && !tr.committed) {
          tr.committed = true;
          const prev = st.tubes.map((t) => t.slice());
          const applied = applyMove(st.tubes, tr.from, tr.to);
          st.transfer = null;
          if (applied) {
            st.tubes = applied.next;
            st.bounceIndex = tr.to;
            st.bounceTime = 0.28;
            st.sloshAmp[tr.to] = 0.9;
            st.sloshAmp[tr.from] = 0.45;

            const completedTube = isTubeComplete(applied.next[tr.to]);
            const won = isLevelWon(applied.next);

            if (completedTube) {
              st.completeFlash[tr.to] = 1.0;
              rendererRef.current.spawnCompleteBurst(tr.to, tr.color);
              audio.playTubeComplete();
            } else {
              rendererRef.current.spawnDropSplash(tr.to, tr.color, applied.next[tr.to].length);
              audio.playDrop(applied.next[tr.to].length);
            }

            callbacksRef.current.onMoveCommit(
              applied.next,
              prev,
              tr.from,
              tr.to,
              completedTube,
              won,
            );
          }
        }
      }

      rendererRef.current.updateParticles(dt);
      rendererRef.current.render(ctx, st);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    callbacksRef.current.onFirstInteract?.();
    const st = stateRef.current;
    if (isWon || st.transfer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const hitIdx = rendererRef.current.hitTestTube(px, py);
    if (hitIdx < 0) {
      if (st.selectedIndex >= 0) {
        st.selectedIndex = -1;
        audio.playTap();
      }
      return;
    }

    const clickedTube = st.tubes[hitIdx];

    // Nothing selected yet
    if (st.selectedIndex < 0) {
      if (clickedTube.length === 0 || isTubeComplete(clickedTube)) {
        st.shakeIndex = hitIdx;
        st.shakeTime = 0.25;
        audio.playInvalid();
        return;
      }
      st.selectedIndex = hitIdx;
      st.sloshAmp[hitIdx] = 0.55;
      audio.playPick();
      return;
    }

    // Tapping same tube cancels selection
    if (st.selectedIndex === hitIdx) {
      st.selectedIndex = -1;
      st.sloshAmp[hitIdx] = 0.35;
      audio.playTap();
      return;
    }

    // Attempt move from selectedIndex -> hitIdx
    const fromIdx = st.selectedIndex;
    if (canMove(st.tubes, fromIdx, hitIdx)) {
      const count = getMoveCount(st.tubes, fromIdx, hitIdx);
      const color = st.tubes[fromIdx][st.tubes[fromIdx].length - 1];
      const baseDuration =
        st.mode === 'liquid'
          ? 0.48 + Math.min(2, count - 1) * 0.05
          : 0.32 + Math.min(3, count - 1) * 0.055;
      const duration = callbacksRef.current.turboPour
        ? baseDuration * 0.6
        : baseDuration;

      const transfer: ActiveTransfer = {
        from: fromIdx,
        to: hitIdx,
        color,
        count,
        progress: 0,
        duration,
        fromBaseCount: st.tubes[fromIdx].length,
        toBaseCount: st.tubes[hitIdx].length,
        committed: false,
      };
      st.transfer = transfer;
      st.selectedIndex = -1;
      callbacksRef.current.onClearHint();

      if (st.mode === 'liquid') {
        audio.playPour(duration * 0.72);
      } else {
        audio.playPick();
      }
      return;
    }

    // Invalid move: shake target and smoothly switch selection if clickable
    st.shakeIndex = hitIdx;
    st.shakeTime = 0.32;
    audio.playInvalid();

    if (clickedTube.length > 0 && !isTubeComplete(clickedTube)) {
      st.selectedIndex = hitIdx;
    } else {
      st.selectedIndex = -1;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="csm-board-canvas"
      onPointerDown={handlePointerDown}
      aria-label="Color Sort Mania game board"
    />
  );
}
