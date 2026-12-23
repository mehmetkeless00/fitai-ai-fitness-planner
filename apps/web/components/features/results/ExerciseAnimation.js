'use client';

import { useEffect, useRef, useState } from 'react';
import { getAnimationFrame, ANIMATION_WIDTH, ANIMATION_HEIGHT } from '@fitflow/core';

const FRAME_MS = 1000 / 30;

const FILL = {
  skin: 'fill-[#E3A985]',
  skinShade: 'fill-[#C98A66]',
  hair: 'fill-[#3B2A22]',
  muscle: 'fill-accent opacity-[0.85]',
  sock: 'fill-[#F4F4F2]',
  sole: 'fill-[#FFFFFF]',
  outline: 'fill-[#4A2F25] dark:fill-[#111827] stroke-[#4A2F25] dark:stroke-[#111827]',
  shirt: 'fill-[#5F7396] dark:fill-[#7D92B8]',
  shirtShade: 'fill-[#4B5D7E] dark:fill-[#647899]',
  shorts: 'fill-[#2B3040] dark:fill-[#46536E]',
  shortsShade: 'fill-[#222634] dark:fill-[#3A465E]',
  shoe: 'fill-[#23262F] dark:fill-[#D8DEE9]',
  equipment: 'fill-[#3A3F4B] dark:fill-[#5B6880]',
  equipmentLight: 'fill-[#5A6070] dark:fill-[#7C8AA3]',
  metal: 'fill-[#8A909C] dark:fill-[#A9B4C6]',
  pad: 'fill-[#4A5060] dark:fill-[#46536B]',
  floor: 'fill-[#DEDCD3] dark:fill-[#243047]',
};

export default function ExerciseAnimation({ animation, name, labels }) {
  const rootRef = useRef(null);
  const timeRef = useRef(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  // A workout day lists several exercises, so only the ones on screen animate.
  useEffect(() => {
    if (!playing || !visible) return undefined;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      if (now - last >= FRAME_MS) {
        timeRef.current = (timeRef.current + (now - last) / animation.duration) % 1;
        last = now;
        setT(timeRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, animation.duration]);

  const toggleLabel = playing ? labels.pauseAnimation : labels.playAnimation;

  return (
    <div ref={rootRef} className="absolute inset-0 bg-[#F0EFEA] dark:bg-[#1B2536]">
      <svg
        viewBox={`0 0 ${ANIMATION_WIDTH} ${ANIMATION_HEIGHT}`}
        className="w-full h-full"
        role="img"
        aria-label={labels.animationLabel.replace('{name}', name)}
      >
        {getAnimationFrame(animation, t).map((shape, i) => (
          <path
            key={i}
            d={shape.d}
            className={FILL[shape.role]}
            strokeWidth={shape.role === 'outline' ? 1.5 : undefined}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="absolute bottom-0 left-0 w-11 h-11 flex items-center justify-center text-ink-500 dark:text-slate-300 hover:text-ink-900 dark:hover:text-white rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M3 1l10 6-10 6z" />}
        </svg>
      </button>
    </div>
  );
}
