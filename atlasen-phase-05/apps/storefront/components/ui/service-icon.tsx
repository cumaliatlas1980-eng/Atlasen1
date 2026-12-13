import type { ReactNode } from 'react';

type IconName = 'ruler' | 'material' | 'refresh';

const paths: Record<IconName, ReactNode> = {
  ruler: <><path d="M3 7.5 7.5 3h13.0v13L16 20.5H3z" /><path d="M7 7l2 2m1-5 2 2m1-3 2 2m-3 5 2 2m-7-3 2 2" /></>,
  material: <><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" /><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21" /></>,
  refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.7 9a7 7 0 0 1 11.8-2L20 12M4 12l2.5 5a7 7 0 0 0 11.8-2" /></>,
};

export function ServiceIcon({ name }: { name: IconName }) {
  return <span className="confidence-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg></span>;
}
