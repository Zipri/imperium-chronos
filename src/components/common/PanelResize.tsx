import { useRef } from 'react';

export function PanelResize({ side }: { side: 'nav' | 'panel' }) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const resize = (button: HTMLButtonElement, width: number) => {
    const layout = button.closest<HTMLElement>('.explorer');
    if (!layout) return;
    const base = parseFloat(getComputedStyle(layout).getPropertyValue(`--${side}-base`));
    const max = side === 'nav' ? base * 1.5 : Math.max(base, innerWidth * .4);
    layout.style.setProperty(`--${side}-requested`, Math.round(Math.max(base, Math.min(max, width))) + 'px');
  };
  return <button type="button" className={`resize-edge resize-${side}`}
    aria-label={side === 'nav' ? 'Изменить ширину списка эпох' : 'Изменить ширину карточки события'}
    title="Перетащите границу или используйте стрелки"
    onPointerDown={e => {
      if (e.button !== 0) return;
      drag.current = { x: e.clientX, width: e.currentTarget.parentElement!.getBoundingClientRect().width };
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => { if (drag.current) resize(e.currentTarget, drag.current.width + (e.clientX - drag.current.x) * (side === 'nav' ? 1 : -1)); }}
    onLostPointerCapture={() => { drag.current = null; }}
    onKeyDown={e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      resize(e.currentTarget, e.currentTarget.parentElement!.getBoundingClientRect().width + direction * (side === 'nav' ? 24 : -24));
    }} />;
}
