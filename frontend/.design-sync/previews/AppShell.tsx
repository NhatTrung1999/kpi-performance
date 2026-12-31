import { AccountMenu, AppShell, AppSidebar, Card, MetricCard, PageBanner, PageShell, Pill, SidebarNavGroup, SidebarNavItem, SidebarToggle } from 'frontend';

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
const CLIPBOARD = 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4';
const SHIELD = 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z';

const Bar = ({ value }: { value: number }) => (
  <div className="bg-muted" style={{ height: 6, borderRadius: 999 }}>
    <div className="bg-brand-gradient" style={{ height: '100%', width: `${value}%`, borderRadius: 999 }} />
  </div>
);

/** The gradient band behind the header stretches down to the end of PageBanner by itself. */
export const OverviewPage = () => (
  <AppShell
    sidebar={
      <AppSidebar logo={<Logo />} name="KPI Performance" toggle={<SidebarToggle collapsed={false} onToggle={() => {}} />}>
        <SidebarNavGroup>
          <SidebarNavItem icon={<Icon d={HOME} />} label="Overview" active />
          <SidebarNavItem icon={<Icon d={TARGET} />} label="My KPI" />
          <SidebarNavItem icon={<Icon d={CLIPBOARD} />} label="Evaluations" />
        </SidebarNavGroup>
        <SidebarNavGroup label="Administration">
          <SidebarNavItem icon={<Icon d={SHIELD} />} label="Permissions" />
        </SidebarNavGroup>
      </AppSidebar>
    }
    header={
      <header style={{ position: 'relative', zIndex: 20, display: 'flex', alignItems: 'center', gap: 12, height: 64, marginTop: 12, padding: '0 28px 0 36px' }}>
        <h1 style={{ fontSize: 15, fontWeight: 600 }}>Overview</h1>
        <Pill tone="brand">Q4 2026</Pill>
        <div style={{ flex: 1 }} />
        <AccountMenu
          name="Linh Tran"
          initials="LT"
          title="Sales Manager"
          email="linh.tran@example.com"
          items={[{ key: 'logout', label: 'Log out', tone: 'danger', onSelect: () => {} }]}
        />
      </header>
    }
  >
    <PageShell>
      <PageBanner icon={<Icon d={HOME} />} title="Good morning, Linh" subtitle="Here is how Q4 is going" badges={[{ label: 'Days left', value: '47' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 20 }}>
        <MetricCard label="Completion" tag={<Pill>Q4</Pill>} value="78" unit="% of Q4 target" footer={<Bar value={78} />} />
        <MetricCard label="Goals achieved" tag={<Pill>Q4</Pill>} value="5" unit="/ 8 goals" footer={<Bar value={62} />} />
        <MetricCard label="Avg. score" tag={<Pill>6 reviews</Pill>} value="4.2" unit="/ 5" footer={<Bar value={84} />} />
      </div>
      <Card variant="raised" style={{ padding: 20, gap: 8 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>My KPIs</span>
        <span className="text-muted-foreground" style={{ fontSize: 14 }}>Only the area to the right of the sidebar scrolls.</span>
      </Card>
    </PageShell>
  </AppShell>
);
