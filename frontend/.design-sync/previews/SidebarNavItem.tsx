import { AppSidebar, SidebarNavItem } from 'frontend';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const Logo = () => (
  <div className="app-logo" style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center' }}>
    <svg viewBox="0 0 24 24" width={17} height={17} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v16a2 2 0 0 0 2 2h16M7 14l4-4 3 3 6-7" />
    </svg>
  </div>
);
const HOME = 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z';
const TARGET = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z';
const BELL = 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0';

export const States = () => (
  <div style={{ display: 'flex', height: 230 }}>
    <AppSidebar logo={<Logo />} name="KPI Performance">
      <SidebarNavItem icon={<Icon d={HOME} />} label="Overview" active />
      <SidebarNavItem icon={<Icon d={TARGET} />} label="My KPI" />
      <SidebarNavItem icon={<Icon d={BELL} />} label="Notifications" badge={12} />
    </AppSidebar>
  </div>
);

export const Collapsed = () => (
  <div style={{ display: 'flex', height: 230 }}>
    <AppSidebar collapsed logo={<Logo />} name="KPI Performance">
      <SidebarNavItem icon={<Icon d={HOME} />} label="Overview" active collapsed />
      <SidebarNavItem icon={<Icon d={TARGET} />} label="My KPI" collapsed />
      <SidebarNavItem icon={<Icon d={BELL} />} label="Notifications" badge={12} collapsed />
    </AppSidebar>
  </div>
);
