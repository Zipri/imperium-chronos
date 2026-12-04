import { useId, useRef } from 'react';
import { displayDate, type DateFormat } from '../../lib/chronology/dates';

export function CalendarHelp({ explanation }: { explanation: string }) {
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const show = (button: HTMLButtonElement) => {
    const el = tip.current;
    if (!el) return;
    el.showPopover();
    const box = button.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(box.right - el.offsetWidth, innerWidth - el.offsetWidth - 8)) + 'px';
    el.style.top = (box.bottom + el.offsetHeight + 8 < innerHeight ? box.bottom + 5 : Math.max(4, box.top - el.offsetHeight - 5)) + 'px';
  };
  return <><button type="button" className="calendar-help" aria-label="Как читать дату" aria-describedby={id}
    onPointerEnter={e => { if (e.pointerType === 'mouse') show(e.currentTarget); }}
    onPointerLeave={() => tip.current?.hidePopover()} onFocus={e => show(e.currentTarget)}
    onBlur={() => tip.current?.hidePopover()} onClick={e => show(e.currentTarget)}>?</button>
    <span ref={tip} popover="auto" role="tooltip" className="calendar-explanation" id={id}>{explanation}</span></>;
}
export const boundaryNote = 'По принятому здесь правилу 000 — последний год тысячелетия: 2999 = 999.M3, 3000 = 000.M3, 3001 = 001.M4.';
export function DateLabel({ label, format }: { label: string; format: DateFormat }) {
  const rendered = displayDate(label, format);
  return <>{rendered}{(/\b000\.M\d+/.test(label) || (format === 'earth' && /(?:\d[\s\u00a0]000|\b[1-9]000)\b/.test(rendered))) &&
    <CalendarHelp explanation={boundaryNote} />}</>;
}
