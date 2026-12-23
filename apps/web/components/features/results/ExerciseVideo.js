'use client';

import { useEffect, useRef, useState } from 'react';

export default function ExerciseVideo({ video, name, labels, onError }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // preload="none" plus this keeps clips further down the page from downloading.
  useEffect(() => {
    const el = ref.current;
    if (!playing || !visible) {
      el.pause();
      return;
    }
    el.play().catch((e) => {
      // Autoplay can be refused (e.g. low power mode); the poster and play button remain.
      if (e.name === 'NotAllowedError') setPlaying(false);
    });
  }, [playing, visible]);

  const toggleLabel = playing ? labels.pauseAnimation : labels.playAnimation;

  return (
    <div className="absolute inset-0 bg-[#0B1424]">
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        preload="none"
        loop
        muted
        playsInline
        disablePictureInPicture
        onError={onError}
        aria-label={labels.animationLabel.replace('{name}', name)}
        className="w-full h-full object-cover"
      />
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="absolute bottom-0 left-0 w-11 h-11 flex items-center justify-center text-white/80 hover:text-white rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M3 1l10 6-10 6z" />}
        </svg>
      </button>
    </div>
  );
}
