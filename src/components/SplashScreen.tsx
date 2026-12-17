import { useEffect, useRef } from 'react';
import { DEVELOPER_CREDIT, GAME_NAME, STUDIO_NAME } from '../config';
import { MayaSplashEmblem } from './Icons';

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDoneRef.current();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="csm-splash"
      onClick={() => onDoneRef.current()}
      role="button"
      tabIndex={0}
      aria-label="Velvet Orb: Color Sort"
    >
      <div className="csm-splash-bokeh" aria-hidden="true">
        <span className="b1" />
        <span className="b2" />
        <span className="b3" />
        <span className="b4" />
        <span className="b5" />
      </div>

      <div className="csm-splash-center">
        <div className="csm-splash-emblem">
          <MayaSplashEmblem size={116} />
        </div>
        <h1 className="csm-splash-studio">{STUDIO_NAME}</h1>
        <div className="csm-splash-pill">
          PRESENTS {GAME_NAME.toUpperCase()}
        </div>
      </div>

      <div className="csm-splash-skip">{DEVELOPER_CREDIT}</div>
    </div>
  );
}
