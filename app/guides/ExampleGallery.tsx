'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import s from './guides.module.css';

// The same server-rendered list becomes a swipeable gallery on phones.
export default function ExampleGallery({ heading, children, count }: {
  heading: ReactNode;
  children: ReactNode;
  count: number;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  function move(step: number) {
    const el = list.current!;
    const index = Math.min(count - 1, Math.max(0, active + step));
    el.scrollTo({ left: (el.scrollWidth - el.clientWidth) * index / (count - 1) });
  }

  return (
    <>
      <div className={s.exampleHeading}>
        {heading}
        <div className={s.controls}>
          <button type="button" aria-label="Previous example" disabled={active === 0} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
          <button type="button" aria-label="Next example" disabled={active === count - 1} onClick={() => move(1)}><ChevronRight size={20} /></button>
          <span className="sr-only" aria-live="polite">{active + 1} of {count}</span>
        </div>
      </div>
      <ul className={`${s.examples} ${count === 2 ? s.pair : ''}`} ref={list}
        onScroll={({ currentTarget: el }) => {
          const range = el.scrollWidth - el.clientWidth;
          if (range > 0) setActive(Math.round((count - 1) * el.scrollLeft / range));
        }}>
        {children}
      </ul>
    </>
  );
}
