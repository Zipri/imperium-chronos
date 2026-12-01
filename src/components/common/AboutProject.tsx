import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AiBadge } from './AiBadge';
import { Icon } from './Icon';
import { AnalyticsConsent } from './AnalyticsConsent';
import type { Consent } from '../../lib/analytics/metrica';

export function AboutProject({ analyticsEnabled, consent, onConsent }: { analyticsEnabled: boolean; consent: Consent; onConsent: (choice: Exclude<Consent, null>) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();
  return <>
    <button className="about-button" aria-label="О проекте" aria-haspopup="dialog" aria-expanded={open}
      onClick={() => { dialog.current?.showModal(); setOpen(true); }}>?</button>
    {createPortal(<dialog className="about-dialog" ref={dialog} aria-labelledby="about-project-title"
      onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="about-content">
        <div className="about-heading"><h2 id="about-project-title">О проекте</h2>
          <button className="icon-button" aria-label="Закрыть информацию" onClick={close} autoFocus><Icon name="close" /></button>
        </div>
        <p>Неофициальный фанатский проект по вселенной Warhammer 40,000.</p>
        <AiBadge />
        {analyticsEnabled && <AnalyticsConsent settings consent={consent} onChoose={onConsent} />}
      </div>
    </dialog>, document.body)}
  </>;
}
