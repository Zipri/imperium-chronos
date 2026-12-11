import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { EventArt } from './EventArt';
import { createPortal } from 'react-dom';
import type { Chronology } from '../../lib/data/repository';
import { dateTypeLabel, sourceUrl } from '../../lib/chronology/timeline';
import { Icon } from '../common/Icon';
import { trackGoal } from '../../lib/analytics/metrica';

import { AxisDate, DateLabel } from '../common/DateLabel';
import { displayDate, type DateFormat } from '../../lib/chronology/dates';

import { PanelResize } from '../common/PanelResize';

type Props = {
  sourcesOpen: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  format: DateFormat;
  collapsed: boolean;
  chronology: Chronology;
  selectedId: string | null;
  groupIds: string[];
  closeButton: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSelect: (id: string) => void;
};

export function EventPanel({ sourcesOpen, onPrevious, onNext, format, collapsed, chronology, selectedId, groupIds, closeButton, onClose, onSelect }: Props) {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  const dialog = useRef<HTMLDialogElement>(null);
  const event = selectedId === null ? undefined : chronology.eventById.get(selectedId);
  const era = event && chronology.data.eras.find(e => e.id === event.era);
  const eventNumber = event ? chronology.data.events.findIndex(e => e.id === event.id) + 1 : null;

  useLayoutEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const syncDialog = () => {
      setMobile(media.matches);
      const element = dialog.current;
      if (!element) return;
      if (media.matches && !collapsed) {
        if (!element.open) element.showModal();
      } else if (element.open) {
        element.close();
      }
    };
    syncDialog();
    media.addEventListener('change', syncDialog);
    return () => media.removeEventListener('change', syncDialog);
  }, [collapsed]);

  const heading = (mobile: boolean) => (
    <button type="button" className="panel-heading panel-collapse" ref={mobile ? undefined : closeButton} title="Скрыть карточку события"
      aria-label="Скрыть карточку события" aria-expanded="true" aria-controls={mobile ? 'event-dialog' : 'event-panel'} onClick={onClose}>
      <span><Icon name="book" size={17} /> Событие</span>
      {eventNumber !== null && <span className="panel-counter">{eventNumber} / {chronology.data.events.length}</span>}
      <Icon name="chevron-right" size={16} />
    </button>
  );
  const navigation = event && (<nav className="panel-event-nav" aria-label="Соседние события">
        <button type="button" disabled={!onPrevious} onClick={onPrevious} aria-label="Предыдущее в карточке"><Icon name="chevron-left" />Предыдущее</button>
        <button type="button" disabled={!onNext} onClick={onNext} aria-label="Следующее в карточке">Следующее<Icon name="chevron-right" /></button>
      </nav>);
  const content = event && era ? (
    <div className="panel-scroll" key={event.id}>
      {groupIds.length > 1 && <label className="group-picker">События в выбранном периоде
        <select value={event.id} onChange={e => onSelect(e.target.value)}>{groupIds.map(id => <option key={id} value={id}>{chronology.eventById.get(id)?.title.ru}</option>)}</select>
      </label>}
      <p className="eyebrow panel-era">{displayDate(era.title.ru, format)}</p>
      <h2>{event.title.ru}</h2><p className="english-title" lang="en">{event.title.en}</p>
      <div className={`event-date ${event.date.type === 'disputed' ? 'disputed' : ''}`}><Icon name="clock" size={19} /><div><span className="date-status">{dateTypeLabel(event)}</span>{event.date.axis && <p><AxisDate label={event.date.axis} format={format} /></p>}<p><DateLabel label={event.date.label} format={format} /></p></div></div>
      <EventArt eventId={event.id} />
      <p className="event-description">{event.description.ru}</p>
      {event.date.note && <div className="date-note"><span>О датировке</span><p><DateLabel label={event.date.note} format={format} /></p></div>}
      {event.date.claims.length > 0 && <details className="claims"><summary>Версии датировки</summary><ul>{event.date.claims.map((claim, i) => <li key={i}><DateLabel label={claim.label} format={format} /><span>{chronology.sourceById.get(claim.sourceId)?.title}</span></li>)}</ul></details>}
      <details className="sources" key={String(sourcesOpen)} open={sourcesOpen}><summary>Источники <span>{event.references.length}</span></summary>
        <ol>{event.references.map((reference, i) => {
          const source = chronology.sourceById.get(reference.sourceId)!;
          return <li key={`${reference.sourceId}-${i}`}>
            <a href={sourceUrl(source, reference)} target="_blank" rel="noopener noreferrer" onClick={() => trackGoal('source_open', { event_id: event.id, source_id: source.id })}>{source.title}</a>
            <p className="source-publisher">{source.publisher}{source.authority === 'secondary' ? ' · вторичный справочник' : ''}</p>
            <p className="source-locator">{reference.locator}</p>
            {reference.note && <p className="source-locator">{reference.note}</p>}
            {source.linkType === 'edition_listing' && <p className="source-caution">Ссылка на карточку издания, не на текст книги.</p>}
            {source.access.status === 'direct_fetch_blocked' && <p className="source-caution">Прямое чтение недоступно; проверена только индексированная аннотация.</p>}
          </li>;
        })}</ol>
      </details>
      <p className="checked-date">Проверка источников: {new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(event.verification.reviewedAt))}</p>
    </div>
  ) : (
    <div className="panel-scroll"><p className="panel-empty">Выберите событие на хронологии.</p></div>
  );

  return <>
    <aside id="event-panel" className="event-panel" aria-label="Карточка события" hidden={collapsed}>{heading(false)}{navigation}{!collapsed && !mobile && content}<PanelResize side="panel" /></aside>
    {createPortal(
      <dialog id="event-dialog" className="event-dialog" ref={dialog} aria-label="Карточка события"
        onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="dialog-inner">{heading(true)}{navigation}{!collapsed && mobile && content}</div>
      </dialog>, document.body)}
  </>;
}
