import { SidebarToggle } from 'frontend';

const Logo = () => (
  <div className="app-logo" style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center' }}>
    <svg viewBox="0 0 24 24" width={17} height={17} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v16a2 2 0 0 0 2 2h16M7 14l4-4 3 3 6-7" />
    </svg>
  </div>
);

// Pass it to AppSidebar as `toggle`. Shown here on the same surface as the sidebar: brand gradient + `on-band`.
export const Expanded = () => (
  <div className="on-band bg-brand-gradient" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 12px 12px 20px', width: 248 }}>
    <Logo />
    <span style={{ flex: 1, fontSize: 15, fontWeight: 700 }}>KPI Performance</span>
    <SidebarToggle collapsed={false} onToggle={() => {}} />
  </div>
);

export const Collapsed = () => (
  <div className="on-band bg-brand-gradient" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '12px 0', width: 72 }}>
    <Logo />
    <SidebarToggle collapsed onToggle={() => {}} />
  </div>
);
