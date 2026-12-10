import { useState, type CSSProperties } from 'react';

// Each key names a published panorama. Epochs also have a dedicated card crop.
const art: Record<string, { tint: string; focus: string }> = {
  overview: { tint: '#193040', focus: '69%' },
  'all-events': { tint: '#423722', focus: '84%' },
  ancient: { tint: '#173a34', focus: '76%' },
  humanity: { tint: '#433428', focus: '70%' },
  m30_m31: { tint: '#333944', focus: '62%' },
  m31: { tint: '#492820', focus: '82%' },
  imperium: { tint: '#263b3d', focus: '87%' },
  m41: { tint: '#403722', focus: '80%' },
  'era-indomitus': { tint: '#39283f', focus: '78%' },
};

const seen = new Set<string>();

export function ChronologyArt({ id, cover = false }: { id: string; cover?: boolean }) {
  const palette = art[id];
  const base = import.meta.env.BASE_URL + 'art/' + id;
  const src = base + (cover ? '-cover.webp' : '-720.webp');
  const [ready, setReady] = useState(false);
  const [animate] = useState(() => !seen.has(src));
  if (!palette) return null;

  return <span className={'chronology-art ' + (cover ? 'cover-art' : 'banner-art')}
    data-ready={ready} data-animate={animate}
    style={{ '--art-tint': palette.tint, '--art-focus': palette.focus } as CSSProperties}>
    <img alt="" src={src}
      srcSet={cover ? undefined : base + '-720.webp 720w, ' + base + '-1520.webp 1520w'}
      sizes={cover ? undefined : '100vw'} width={cover ? 600 : 720} height={cover ? 380 : 288}
      loading={cover ? 'lazy' : 'eager'} fetchPriority={cover ? 'auto' : 'high'} decoding="async"
      onLoad={async e => {
        const image = e.currentTarget;
        try { await image.decode(); } catch { return; }
        if (image.isConnected && image.naturalWidth) {
          seen.add(src);
          setReady(true);
        }
      }}
      onError={() => setReady(false)} />
    {ready && <span className="art-credit">ИИ-арт</span>}
  </span>;
}
