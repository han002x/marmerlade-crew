// Frames the Marmerlade editor, which the gateway serves on the app's own origin.
// Hand-written ESM: React and the SDK come from the dashboard's import map.
import { createElement as h, useEffect, useState } from 'react';
import { appWebOriginStatus } from '@kirocrew/app-sdk';

const fill = { width: '100%', height: '100%', border: 0 };
const note = { display: 'grid', placeItems: 'center', height: '100%', color: 'var(--text-muted, #888)' };

export default function Marmerlade() {
  const { origin } = appWebOriginStatus('marmerlade');
  const [up, setUp] = useState(null);
  useEffect(() => {
    if (!origin) return undefined;
    let alive = true;
    let timer;
    const probe = () => fetch(origin + '/', { mode: 'no-cors' }).then(
      () => { if (alive) setUp(true); },
      () => { if (alive) { setUp(false); timer = setTimeout(probe, 2000); } },
    );
    probe();
    return () => { alive = false; clearTimeout(timer); };
  }, [origin]);
  if (!origin) return h('div', { style: note }, 'Open Crew at localhost to use Marmerlade.');
  if (!up) return h('div', { style: note }, up === null ? '' : 'Marmerlade is starting.');
  return h('iframe', { src: origin + '/', title: 'Marmerlade', style: fill });
}
