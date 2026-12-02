import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AiBadge } from './AiBadge';
import { Icon } from './Icon';
import { AnalyticsConsent } from './AnalyticsConsent';
import type { Consent } from '../../lib/analytics/metrica';

type Props = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  analyticsEnabled: boolean;
  consent: Consent;
  onConsent: (choice: Exclude<Consent, null>) => void;
};

export function AboutProject({ open, onOpen, onClose, analyticsEnabled, consent, onConsent }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  useLayoutEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);
  return <>
    <button className="about-button" aria-label="О проекте" aria-haspopup="dialog" aria-expanded={open}
      aria-controls="about-project" onClick={onOpen}>?</button>
    {createPortal(<dialog id="about-project" className="about-dialog" ref={dialog} aria-labelledby="about-project-title"
      onClose={onClose} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="about-content">
        <div className="about-heading"><h2 id="about-project-title">О проекте</h2>
          <button className="icon-button" aria-label="Закрыть информацию" onClick={close} autoFocus><Icon name="close" /></button>
        </div>
        <p>Неофициальный фанатский проект по вселенной Warhammer 40,000</p>
        <p className="about-repository"><a href="https://github.com/Zipri/imperium-chronos" target="_blank" rel="noopener noreferrer">Репозиторий на GitHub</a></p>
        <AiBadge />
        {analyticsEnabled && <AnalyticsConsent settings consent={consent} onChoose={onConsent} />}
      </div>
    </dialog>, document.body)}
  </>;
}
