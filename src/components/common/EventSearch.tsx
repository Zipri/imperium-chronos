import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { displayDate, shortDate, type DateFormat } from '../../lib/chronology/dates';
import type { ChronologyEvent, Era } from '../../lib/validation/schema';
import { Icon } from './Icon';

type Props = {
  events: ChronologyEvent[];
  eras: Era[];
  currentEra: string | null;
  format: DateFormat;
  onSelect: (event: ChronologyEvent) => void;
};

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, 'е').trim().replace(/\s+/g, ' ');

function relevance(title: string, query: string) {
  if (title === query) return 3;
  if (title.startsWith(query)) return 2;
  return title.includes(query) ? 1 : 0;
}

export function EventSearch({ events, eras, currentEra, format, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const term = normalize(query);
  const eraNames = useMemo(() => new Map(eras.map(era => [era.id, era.title.ru])), [eras]);
  const matches = useMemo(() => term ? events.map(event => ({
    event, rank: Math.max(relevance(normalize(event.title.ru), term), relevance(normalize(event.title.en), term)),
  })).filter(item => item.rank > 0).sort((a, b) => b.rank - a.rank ||
    Number(b.event.era === currentEra) - Number(a.event.era === currentEra) || a.event.order - b.event.order) : [],
  [term, events, currentEra]);
  const visible = open && term.length > 0;
  const active = matches[index]?.event;
  const optionId = (id: string) => listId + '-' + id;

  useEffect(() => {
    if (expanded) input.current?.focus();
  }, [expanded]);
  useEffect(() => {
    if (visible && active) document.getElementById(listId + '-' + active.id)?.scrollIntoView({ block: 'nearest' });
  }, [visible, active, listId]);
  useEffect(() => {
    if (!expanded && !open) return;
    const dismiss = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) { setOpen(false); setExpanded(false); }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded, open]);

  const choose = (event: ChronologyEvent) => {
    setOpen(false); setExpanded(false); setQuery(''); setIndex(0);
    if (expanded) trigger.current?.focus();
    onSelect(event);
  };

  return <div className="event-search" data-expanded={expanded} ref={root}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setExpanded(false); } }}>
    <button className="icon-button search-trigger" type="button" ref={trigger} aria-label="Найти событие"
      aria-expanded={expanded} onClick={() => { setExpanded(true); setOpen(true); }}><Icon name="search" /></button>
    <div className="search-field">
      <Icon name="search" size={17} />
      <input ref={input} role="combobox" aria-label="Поиск событий" placeholder="Найти событие…" autoComplete="off"
        aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? listId : undefined}
        aria-activedescendant={visible && active ? optionId(active.id) : undefined}
        value={query} onClick={() => setOpen(true)} onFocus={() => setOpen(true)} onChange={e => { setQuery(e.target.value); setIndex(0); setOpen(true); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            e.preventDefault(); setOpen(false); setExpanded(false);
            if (expanded) trigger.current?.focus();
          } else if (term && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault(); setOpen(true);
            setIndex(i => !visible ? 0 : Math.max(0, Math.min(matches.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))));
          } else if (e.key === 'Enter' && visible && active) {
            e.preventDefault(); choose(active);
          }
        }} />
      {query && <button className="search-clear" type="button" aria-label="Очистить поиск"
        onClick={() => { setQuery(''); setIndex(0); input.current?.focus(); }}><Icon name="close" size={15} /></button>}
    </div>
    {visible && <div className="search-results">
      <ul role="listbox" aria-label="Найденные события" id={listId}>
        {matches.map(({ event }, i) => <li key={event.id} role="option" aria-selected={index === i} id={optionId(event.id)}
          onMouseDown={e => e.preventDefault()} onClick={() => choose(event)}>
          <span>{event.title.ru}</span>
          <small>{displayDate(eraNames.get(event.era) ?? '', format)} · {displayDate(shortDate(event.date), format)}</small>
        </li>)}
      </ul>
      {!matches.length && <p role="status">Событий по этому запросу не найдено</p>}
    </div>}
  </div>;
}
