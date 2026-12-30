'use client';

import Image from '@/components/ui/StudioImage';
import { type CSSProperties, useRef, useState } from 'react';
import s from './editorial.module.css';

export type Frame = { src: string; alt: string; focusY?: number };

export default function PhotoAlbum({ frames, label }: { frames: Frame[]; label: string }) {
  const [selected, setSelected] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const photo = frames[selected];

  return (
    <figure className={s.album} aria-label={label}
      onTouchStart={event => {
        const point = event.touches[0];
        start.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchEnd={event => {
        if (!start.current) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - start.current.x;
        const dy = point.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > Math.max(45, Math.abs(dy))) {
          setSelected((selected + (dx < 0 ? 1 : -1) + frames.length) % frames.length);
        }
      }}>
      <div className={s.prints}>
        {frames.map((frame, i) => (
          <Image key={frame.src} src={frame.src} alt={frame.alt} fill
            style={frame.focusY === undefined ? undefined : { '--focus-y': `${frame.focusY}%` } as CSSProperties}
            priority={i === 0}
            fetchPriority={i === 0 ? 'high' : 'low'}
            aria-hidden={i !== selected}
            sizes={i === 0 || i === selected
              ? '(max-width: 767px) 96vw, (max-width: 1400px) 48vw, 640px'
              : '52px'} />
        ))}
      </div>
      <figcaption className={s.strip}>
        <span className="sr-only" aria-live="polite">{photo.alt}, {selected + 1} of {frames.length}</span>
        {frames.map((frame, i) => (
          <button type="button" key={frame.src} aria-pressed={selected === i}
            aria-label={`Show photo ${i + 1} of ${frames.length}: ${frame.alt}`}
            onClick={() => setSelected(i)}>
            <Image src={frame.src} alt="" fill sizes="52px" />
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
