import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { Chronology } from '../../lib/data/repository';
import { dateTypeLabel, sourceUrl } from '../../lib/chronology/timeline';
import { Icon } from '../common/Icon';
import { trackGoal } from '../../lib/analytics/metrica';

type Props = { collapsed: boolean; chronology: Chronology; selectedId: string; groupIds: string[]; mobileOpen: boolean; onClose: () => void; onSelect: (id: string) => void };
export function EventPanel({ collapsed, chronology, selectedId, groupIds, mobileOpen, onClose, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const event = chronology.eventById.get(selectedId)!;
  const era = chronology.data.eras.find(e => e.id === event.era)!;
  useEffect(() => {
    if (mobileOpen && window.matchMedia('(max-width: 760px)').matches) dialog.current?.showModal();
    else dialog.current?.close();
  }, [mobileOpen]);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const resize = () => { if (!media.matches && dialog.current?.open) { dialog.current.close(); onClose(); } };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, [onClose]);
  const content = (mobile: boolean) => <>
    <div className="panel-heading"><span><Icon name="book" size={17} /> Событие</span>{mobile ? <button className="icon-button" aria-label="Закрыть событие" onClick={onClose}><Icon name="close" /></button> : <span className="panel-counter">{chronology.data.events.findIndex(e => e.id === event.id) + 1} / {chronology.data.events.length}</span>}</div>
    <div className="panel-scroll" key={event.id}>
      {groupIds.length > 1 && <label className="group-picker">События в выбранном периоде
        <select value={selectedId} onChange={e => onSelect(e.target.value)}>{groupIds.map(id => <option key={id} value={id}>{chronology.eventById.get(id)?.title.ru}</option>)}</select>
      </label>}
      <p className="eyebrow panel-era">{era.title.ru}</p>
      <h2>{event.title.ru}</h2><p className="english-title" lang="en">{event.title.en}</p>
      <div className={`event-date ${event.date.type === 'disputed' ? 'disputed' : ''}`}><Icon name="clock" size={19} /><div><span className="date-status">{dateTypeLabel(event)}</span><p>{event.date.label}</p></div></div>
      <p className="event-description">{event.description.ru}</p>
      {event.date.note && <div className="date-note"><span>О датировке</span><p>{event.date.note}</p></div>}
      {event.date.claims.length > 0 && <details className="claims"><summary>Версии датировки</summary><ul>{event.date.claims.map((claim, i) => <li key={i}>{claim.label}<span>{chronology.sourceById.get(claim.sourceId)?.title}</span></li>)}</ul></details>}
      <details className="sources" open><summary>Источники <span>{event.references.length}</span></summary>
        <ol>{event.references.map((reference, i) => {
          const source = chronology.sourceById.get(reference.sourceId)!;
          return <li key={`${reference.sourceId}-${i}`}>
            <a href={sourceUrl(source, reference)} target="_blank" rel="noopener noreferrer" onClick={() => trackGoal('source_open', { event_id: event.id, source_id: source.id })}>{source.title}</a>
            <p className="source-publisher">{source.publisher}</p>
            <p className="source-locator">{reference.locator}</p>
            {reference.note && <p className="source-locator">{reference.note}</p>}
            {source.linkType === 'edition_listing' && <p className="source-caution">Ссылка на карточку издания, не на текст книги.</p>}
            {source.access.status === 'direct_fetch_blocked' && <p className="source-caution">Прямое чтение недоступно; проверена только индексированная аннотация.</p>}
          </li>;
        })}</ol>
      </details>
      <p className="checked-date">Проверка источников: {new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(event.verification.reviewedAt))}</p>
    </div>
  </>;
  return <><aside id="event-panel" className="event-panel" aria-label="Карточка события" hidden={collapsed}>{content(false)}</aside>
    {createPortal(<dialog className="event-dialog" ref={dialog} aria-label="Карточка события" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}><div className="dialog-inner">{content(true)}</div></dialog>, document.body)}
  </>;
}
