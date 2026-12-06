import { useEffect, useRef, useState } from 'react';
import { Icon } from '../common/Icon';
import type { Orientation } from '../../lib/chronology/timeline';

export function Settings({ orientation, onChange, onAbout, sourcesOpen, onSources }: { sourcesOpen: boolean; onSources: (value: boolean) => void; orientation: Orientation; onChange: (o: Orientation) => void; onAbout: () => void }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    container.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
    const close = (e: PointerEvent) => { if (!container.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  return <div className="settings" ref={container} onKeyDown={e => {
    if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} className="icon-button" title="Настройки" aria-label="Настройки" aria-expanded={open} aria-controls="settings-panel" onClick={() => setOpen(!open)}><Icon name="settings" /></button>
    {open && <div id="settings-panel" className="settings-panel">
      <fieldset><legend>Ориентация таймлайна</legend>
        {(['horizontal', 'vertical'] as const).map(value => <label key={value} className={orientation === value ? 'chosen' : ''}>
          <Icon name={value} /><span>{value === 'horizontal' ? 'Горизонтальная' : 'Вертикальная'}</span>
          <input type="radio" name="orientation" value={value} checked={orientation === value} onChange={() => onChange(value)} />
          <span className="orientation-indicator" aria-hidden="true" />
        </label>)}
      </fieldset>
      <label className="source-setting"><input type="checkbox" checked={sourcesOpen} onChange={e => onSources(e.target.checked)} />Разворачивать источники</label>
      <button className="settings-about" type="button" aria-haspopup="dialog" aria-controls="about-project" onClick={() => {
        trigger.current?.focus();
        setOpen(false);
        onAbout();
      }}>О проекте</button>
    </div>}
  </div>;
}
