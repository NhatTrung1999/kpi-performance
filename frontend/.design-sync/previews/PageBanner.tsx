import * as React from 'react';
import { PageBanner } from 'frontend';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const USERS = 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75';
const SHIELD = 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4';
const FILE = 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6';

/** Outside AppShell: `standalone` brings its own gradient. Inside AppShell leave it off: the shell band is the background. */
export const Standalone = () => (
  <PageBanner
    standalone
    icon={<Icon d={USERS} />}
    title="My team"
    subtitle="Employees in the departments assigned to you"
    badges={[
      { label: 'Members', value: '128' },
      { label: 'Departments', value: '6' },
    ]}
  />
);

/** Badges with `onClick` are filter toggles; `active` fills the badge, `dot` flags something to act on. */
export const FilterBadges = () => {
  const [filter, setFilter] = React.useState('managers');
  const pick = (k: string) => () => setFilter((f) => (f === k ? '' : k));
  return (
    <PageBanner
      standalone
      icon={<Icon d={SHIELD} />}
      title="Permissions"
      subtitle="Choose which departments each manager can see"
      badges={[
        { label: 'Managers', value: '24', onClick: pick('managers'), active: filter === 'managers', title: 'Show all managers' },
        { label: 'Without a manager', value: '3', dot: true, onClick: pick('orphans'), active: filter === 'orphans', title: 'Show departments without a manager' },
      ]}
    />
  );
};

/** `compact` for full-window table pages: title and subtitle share one line. */
export const Compact = () => (
  <PageBanner
    standalone
    compact
    icon={<Icon d={FILE} />}
    title="KPI proposal, round 10/2026"
    subtitle="Applies to Q4 2026"
    badges={[
      { label: 'Open until', value: '2026/10/25', dot: true },
      { label: 'Filled in', value: '18/42' },
    ]}
  />
);

export const Loading = () => (
  <PageBanner
    standalone
    icon={<Icon d={USERS} />}
    title="My team"
    subtitle="Employees in the departments assigned to you"
    badges={[
      { label: 'Members', value: '', loading: true },
      { label: 'Departments', value: '', loading: true },
    ]}
  />
);
