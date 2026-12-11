import { useState } from 'react';
import entries from '../../data/event-art.json';

type Illustration = { src: string; smallSrc?: string; width?: number; caption: string; source: string; credit: string };
const illustrations: Readonly<Record<string, Illustration>> = entries;
const seen = new Set<string>();

export function EventArt({ eventId }: { eventId: string }) {
  const illustration = illustrations[eventId];
  return illustration ? <Figure key={eventId} illustration={illustration} /> : null;
}

function Figure({ illustration }: { illustration: Illustration }) {
  const { src, smallSrc, source, caption, credit } = illustration;
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [animate] = useState(() => !seen.has(src));
  function imageUrl(path: string) {
    const url = import.meta.env.BASE_URL + path;
    return attempt ? url + '?retry=' + attempt : url;
  }

  return <figure className="event-art">
    <div className="event-art-frame" data-ready={status === 'ready'} data-animate={animate} aria-busy={status === 'loading'}>
      {status === 'error' ? <div className="event-art-error">
        <span role="status">Не удалось загрузить иллюстрацию</span>
        <button type="button" onClick={() => {
          setAttempt(Date.now());
          setStatus('loading');
        }}>Повторить</button>
      </div> : <img key={attempt} src={imageUrl(src)} alt={caption} decoding="async" loading="lazy"
        srcSet={smallSrc ? imageUrl(smallSrc) + ' 480w, ' + imageUrl(src) + ' ' + (illustration.width ?? 960) + 'w' : undefined}
        sizes={smallSrc ? 'auto, (max-width: 760px) 100vw, 40vw' : undefined}
        referrerPolicy="no-referrer"
        onLoad={async e => {
          const image = e.currentTarget;
          const candidate = image.currentSrc;
          try {
            await image.decode();
            if (image.isConnected && image.currentSrc === candidate) {
              seen.add(src);
              setStatus('ready');
            }
          } catch {
            if (image.isConnected && image.currentSrc === candidate && image.complete) setStatus('error');
          }
        }}
        onError={() => setStatus('error')} />}
    </div>
    <figcaption>{caption} <a href={source} target="_blank" rel="noopener noreferrer">{credit}</a></figcaption>
  </figure>;
}
