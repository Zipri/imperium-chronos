import { useId, useRef } from 'react';
import { displayDate, type DateFormat } from '../../lib/chronology/dates';

export function CalendarHelp({ explanation, label }: { explanation: string; label?: string }) {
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
  return <><button type="button" className={label ? "text-hint" : "calendar-help"} aria-label={label || "Как читать дату"} aria-describedby={id}
    onPointerEnter={e => { if (e.pointerType === 'mouse') show(e.currentTarget); }}
    onPointerLeave={() => tip.current?.hidePopover()} onFocus={e => show(e.currentTarget)}
    onBlur={() => tip.current?.hidePopover()} onClick={e => show(e.currentTarget)}>{label ?? "?"}</button>
    <span ref={tip} popover="auto" role="tooltip" className="calendar-explanation" id={id}>{explanation}</span></>;
}
export const boundaryNote = 'По принятому здесь правилу 000 — последний год тысячелетия: 2999 = 999.M3, 3000 = 000.M3, 3001 = 001.M4.';
export function DateLabel({ label, format }: { label: string; format: DateFormat }) {
  const rendered = displayDate(label, format);
  return <>{rendered}{(/\b000\.M\d+/.test(label) || (format === 'earth' && /(?:\d[\s\u00a0]000|\b[1-9]000)\b/.test(rendered))) &&
    <CalendarHelp explanation={boundaryNote} />}</>;
}

export function AxisDate({ label, format }: { label: string; format: DateFormat }) {
  if (!label.endsWith('*')) return <DateLabel label={label} format={format} />;
  return <CalendarHelp label={displayDate(label, format)} explanation={'Приблизительный временной промежуток. Границы служат ориентиром.' + (label.includes('000.M') ? ' ' + boundaryNote : '')} />;
}
