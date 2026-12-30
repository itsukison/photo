'use client';

import Image from '@/components/ui/StudioImage';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import s from '@/components/editorial/editorial.module.css';

const poses = [
  { src: '/crossingsinglemain2.JPG', title: 'Reach for the lens', tip: 'Bring both hands forward and leave a gap for your face.', alt: 'Traveler in sunglasses reaching toward the camera at Shibuya Crossing' },
  { src: '/crossingjeans1.JPG', title: 'Relax your shoulders', tip: 'Rest one hand behind your head and let the other arm hang loose.', alt: 'Streetwear portrait with one arm raised at the crossing' },
  { src: '/crossingfriendship2.jpg', title: 'Lean in together', tip: 'Turn toward each other and bring your shoulders close.', alt: 'Two friends leaning together in the lights of Shibuya' },
  { src: '/crossingpinkhair1.jpg', title: 'Look past the camera', tip: 'Pick a sign across the street and turn your chin toward it.', alt: 'Pink-haired traveler looking to the side under neon signs' },
  { src: '/crossingcouple1.JPG', title: 'Catch their eye', tip: 'Stand face to face and give each other a look that only you two know.', alt: 'Couple looking at each other at Shibuya Crossing' },
  { src: '/crossingsinglemain1.jpg', title: 'Change the angle', tip: 'Bend one knee and rest your hand on it. Bring one shoulder forward.', alt: 'Low-angle portrait with a hand on one knee at Shibuya Crossing' },
];

export default function Poses() {
  const rail = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [edges, setEdges] = useState({ first: true, last: false });
  const [photo, setPhoto] = useState<number | null>(null);
  const current = photo === null ? null : poses[photo];
  const move = (step: number) => setPhoto(i => ((i ?? 0) + step + poses.length) % poses.length);
  const scroll = (step: number) => {
    const list = rail.current!;
    const distance = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    list.scrollBy({ left: step * distance });
  };

  return (
    <section className={`${s.section} ${s.poses}`} id="poses">
      <h2 className="text-[clamp(28px,4vw,44px)] font-medium tracking-tight leading-[1.05]">How to pose in Shibuya</h2>
      <div className={s.carousel}>
        <ul className={s.rail} ref={rail} onScroll={({ currentTarget: el }) => {
          const first = el.scrollLeft < 2;
          const last = el.scrollWidth - el.clientWidth - el.scrollLeft < 2;
          if (edges.first !== first || edges.last !== last) setEdges({ first, last });
        }}>
          {poses.map((pose, i) => (
            <li key={pose.src}>
              <button aria-label={`Enlarge photo: ${pose.title}`} onClick={() => {
                setPhoto(i);
                dialog.current?.showModal();
              }}>
                <Image src={pose.src} alt={pose.alt} fill sizes="(max-width: 540px) 96vw, (max-width: 767px) 48vw, 340px" />
                <Plus size={20} aria-hidden />
              </button>
              <h3>{pose.title}</h3>
            </li>
          ))}
        </ul>
        <button aria-label="Previous pose" disabled={edges.first} onClick={() => scroll(-1)}><ChevronLeft /></button>
        <button aria-label="Next pose" disabled={edges.last} onClick={() => scroll(1)}><ChevronRight /></button>
      </div>
      <dialog ref={dialog} className={s.viewer} aria-label="Shibuya photo viewer"
        onClose={() => setPhoto(null)}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') move(1);
          if (e.key === 'ArrowLeft') move(-1);
        }}
        onTouchStart={e => { start.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1);
        }}>
        <button aria-label="Close viewer" onClick={() => dialog.current?.close()}><X /></button>
        {current && <figure aria-live="polite">
          <Image key={current.src} src={current.src} alt={current.alt} width={800} height={1200} sizes="(max-width: 620px) 100vw, 65vh" />
          <figcaption>{current.tip} <span>{(photo ?? 0) + 1} / {poses.length}</span></figcaption>
        </figure>}
        <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
        <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
      </dialog>
    </section>
  );
}
